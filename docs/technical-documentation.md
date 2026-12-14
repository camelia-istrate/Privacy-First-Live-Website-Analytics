# Documentație tehnică

Acest document descrie implementarea curentă a platformei Privacy-First Live Website Analytics. Specificația OpenAPI disponibilă la `/api/docs` rămâne referința detaliată pentru contractele HTTP.

## Tracking SDK

SDK-ul este un script JavaScript fără dependențe, păstrat în `tracking-sdk/tracker.js` și servit de backend la `GET /tracker.js`.

### Configurare și integrare

Adaugă scriptul în HTML-ul website-ului monitorizat și înlocuiește identificatorul și adresa API cu valorile mediului tău:

```html
<script
  defer
  src="https://analytics.example.com/tracker.js"
  data-website-id="my-shop"
  data-api-url="https://analytics.example.com/api/events"
></script>
```

`data-website-id` trebuie să corespundă unui website înregistrat. `data-api-url` indică endpoint-ul de colectare. Backend-ul trebuie să fie accesibil din browser și CORS trebuie configurat pentru origin-ul website-ului. Configurația implicită permite doar `http://localhost:5173` și `http://localhost:5174`, deci pentru un website găzduit trebuie adăugat origin-ul acestuia.

SDK-ul expune `window.analytics.track(eventType)` pentru evenimente personalizate:

```javascript
window.analytics.track('add_to_cart')
```

Tipurile permise sunt `page_view`, `product_view`, `add_to_cart`, `remove_from_cart`, `checkout_started` și `purchase`. Alte tipuri sunt ignorate.

### Evenimente și sesiuni

La inițializare, SDK-ul trimite un `page_view`. Detectează navigarea SPA prin `history.pushState`, `history.replaceState` și evenimentul browserului `popstate`; nu retrimite un `page_view` pentru aceeași rută normalizată. Calea transmisă este `location.pathname`, fără query string sau fragment; slash-urile finale sunt eliminate, cu excepția rădăcinii `/`.

Fiecare eveniment primește un UUID `eventId`, un timestamp UTC ISO și un UUID de sesiune. Sesiunea este păstrată în `sessionStorage` pentru fila curentă și este reînnoită după 30 de minute de inactivitate. Dacă accesul la storage este blocat, sesiunea rămâne doar în memoria paginii curente. Sunt necesare Web Crypto API și `crypto.randomUUID()`.

Referrer-ul este redus la hostname-ul extern; referrer-ele de pe același hostname sau invalide devin `null`. SDK-ul trimite request-uri JSON cu `keepalive`. Eșecurile de tracking sunt ignorate pentru a nu întrerupe website-ul gazdă. Răspunsul HTTP `201` indică acceptarea evenimentului de către collector.

## Baza de date

Schema PostgreSQL este definită în `backend/prisma/schema.prisma`, iar accesul aplicației se face prin Prisma.

| Model | Rol și date păstrate |
| --- | --- |
| `Website` | Website: ID, nume, domeniu și data creării. |
| `Session` | Sesiune: UUID, website asociat, început, ultima activitate și referrer-ul inițial, dacă există. |
| `Event` | Eveniment: UUID, sesiune, tip, cale, timestamp-ul evenimentului și timestamp-ul recepției. |
| `Funnel` | Configurație de funnel asociată unui website: UUID, nume și data creării. |
| `FunnelStep` | Pașii ordonați ai unui funnel, identificați prin funnel și poziție. |

Un website are mai multe sesiuni și funnel-uri, iar o sesiune are mai multe evenimente. Evenimentele sunt șterse odată cu sesiunea; pașii sunt șterși odată cu funnel-ul. Ștergerea website-ului elimină funnel-urile, în timp ce relația website-sesiune folosește `Restrict`. Schema include indecși pentru website și dată, website și referrer, sesiune și timestamp, respectiv tip și timestamp.

`Event.receivedAt` este timpul recepției pe server și este folosit la retenție. `Event.timestamp` este timpul transmis de SDK. Nu există un model separat de vizitator persistent, iar schema evenimentului nu include IP, query string, fragment, date de formular sau date de plată.

## Endpoint-uri proprii

Backend-ul rulează implicit pe portul `3000`. Răspunsurile JSON de succes folosesc forma `{ "success": true, "data": ... }`; erorile folosesc `{ "success": false, "error": { "code": ..., "message": ... } }`. Pentru scheme, parametri și exemple consultă Swagger UI la `/api/docs`.

| Metodă | Rută | Scop |
| --- | --- | --- |
| `GET` | `/api/health` | Starea backendului. |
| `GET` | `/tracker.js` | Servește scriptul Tracking SDK. |
| `POST` | `/api/events` | Validează, asociază și salvează un eveniment; `201` la succes. |
| `GET` | `/api/analytics/overview` | Totaluri de page views și sesiuni pentru interval. |
| `GET` | `/api/analytics/pageviews` | Page views pe zile UTC, inclusiv zile fără activitate. |
| `GET` | `/api/analytics/pages` | Pagini ordonate după numărul de page views; permite `limit`. |
| `GET` | `/api/analytics/referrers` | Sesiuni grupate după domeniul referrer-ului inițial. |
| `GET` | `/api/analytics/paths` | Trasee de navigare grupate pentru sesiuni. |
| `GET` | `/api/analytics/funnel` | Rezultatele funnel-ului implicit. |
| `GET` | `/api/funnels?websiteId=...` | Listează funnel-urile unui website. |
| `POST` | `/api/funnels` | Creează o configurație de funnel. |
| `PUT` | `/api/funnels/{funnelId}` | Înlocuiește numele și pașii configurației. |
| `DELETE` | `/api/funnels/{funnelId}?websiteId=...` | Șterge configurația website-ului. |
| `GET` | `/api/analytics/funnels/{funnelId}?websiteId=...` | Calculează rezultatele funnel-ului configurat. |
| `GET` | `/api/analytics/realtime?websiteId=...` | Statistici pentru activitatea din ultimele cinci minute. |
| `GET` | `/api/analytics/live?websiteId=...` | Flux SSE de notificări după salvarea evenimentelor. |
| `GET` | `/api/privacy/status` | Configurația efectivă de retenție și colectare. |
| `GET` | `/api/privacy/audit` | Contoare agregate pentru request-urile collector-ului. |
| `GET` | `/api/websites` | Listează website-urile înregistrate. |
| `POST` | `/api/websites` | Înregistrează un website pe baza numelui și domeniului. |

Filtrele de analytics folosesc date ISO 8601 cu fus orar. Pentru rutele bazate pe `analyticsQuerySchema`, `websiteId` implicit este `demo-store`; fără date explicite se folosește ultima săptămână până la momentul cererii. Dacă trimiți o singură limită, cealaltă este calculată la șapte zile distanță. `from` trebuie să fie anterior lui `to`. Rutele de configurare și rezultate pentru funnel-uri personalizate cer explicit `websiteId`.

## Algoritmul Navigation Paths

`GET /api/analytics/paths` selectează sesiunile website-ului al căror `startedAt` se află în intervalul semi-deschis `[from, to)`. Pentru aceste sesiuni ia evenimentele `page_view` cu `timestamp < to`; limita inferioară se aplică datei de început a sesiunii, nu separat timestamp-ului fiecărui eveniment. Prin urmare, sunt incluse și page view-urile anterioare lui `from` ale unei sesiuni care a început în interval.

Evenimentele sunt ordonate după `timestamp`, apoi `receivedAt` și ID-ul evenimentului, pentru o ordine deterministă în caz de timestamp-uri egale. Căile evenimentelor formează secvența fiecărei sesiuni; vizitele repetate la aceeași cale rămân în secvență. Apoi, secvențele identice sunt grupate, iar `sessionCount` arată câte sesiuni au urmat exact acea secvență. `lastObservedPage` este ultima cale din secvență. Răspunsul este ordonat descrescător după `sessionCount` și limitat de `limit` (implicit 10, interval permis 1–100).

Un element din `data.paths` are forma:

```json
{
  "path": ["/", "/products", "/products/clay-vase", "/cart"],
  "sessionCount": 3,
  "lastObservedPage": "/cart"
}
```

## Algoritmul Conversion Funnels

Funnel-ul standard, returnat de `GET /api/analytics/funnel`, folosește secvența `page_view` → `product_view` → `add_to_cart` → `checkout_started` → `purchase`. Aplică aceleași reguli de interval pentru sesiuni și timestamp-uri descrise mai sus. Evenimentele relevante sunt ordonate după `timestamp`, `receivedAt` și ID.

Calculul ține pentru fiecare sesiune poziția următorului pas așteptat. Când apare tipul de eveniment așteptat, sesiunea avansează la pasul următor și este numărată o singură dată la acel pas. Evenimentele dintre pașii configurați sunt ignorate; pașii trebuie să apară în ordine, dar nu trebuie să fie consecutivi. O sesiune care abandonează funnel-ul rămâne numărată la ultimul pas atins.

Pentru fiecare etapă, `dropOffRate` este `(sesiuni la etapa anterioară − sesiuni la etapa curentă) / sesiuni la etapa anterioară × 100`. Pentru prima etapă sau când etapa anterioară are zero sesiuni, rata este `null`. `conversionRate` este `sesiuni care au ajuns la ultima etapă / sesiuni care au intrat în prima etapă × 100`; este `null` dacă nicio sesiune nu a intrat în funnel.

Funnel-urile configurate sunt salvate separat pentru fiecare website. API-ul acceptă nume de 1–100 de caractere și între 2 și 10 pași ordonați. Tipurile permise sunt `page_view`, `product_view`, `add_to_cart`, `remove_from_cart`, `checkout_started` și `purchase`.

De exemplu, o configurație de cumpărare poate fi creată astfel:

```json
{
  "websiteId": "demo-store",
  "name": "Product purchase",
  "steps": [
    { "eventType": "product_view" },
    { "eventType": "add_to_cart" },
    { "eventType": "purchase" }
  ]
}
```

| Metodă și rută                                                        | Utilizare                                                                                |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `GET /api/funnels?websiteId=...`                                      | Listează configurațiile website-ului, cele mai recent create primele.                    |
| `POST /api/funnels`                                                   | Creează o configurație; corpul conține `websiteId`, `name` și `steps`. Returnează `201`. |
| `PUT /api/funnels/{funnelId}`                                         | Înlocuiește numele și întreaga secvență de pași; corpul include website-ul.              |
| `DELETE /api/funnels/{funnelId}?websiteId=...`                        | Șterge configurația numai dacă aparține website-ului indicat.                            |
| `GET /api/analytics/funnels/{funnelId}?websiteId=...&from=...&to=...` | Calculează rezultatele funnel-ului configurat pentru intervalul selectat.                |

ID-urile funnel-urilor trebuie să fie UUID-uri. Rutele de listare, ștergere și rezultate cer `websiteId`; rutele de salvare verifică existența website-ului. Validările invalide întorc `400`. Crearea sau actualizarea întoarce `404` pentru un website inexistent; rezultatele întorc `404` dacă funnel-ul nu aparține website-ului indicat, iar ștergerea întoarce `404` dacă nu găsește o configurație pentru perechea funnel-website. Listarea unui ID de website valid sintactic, dar inexistent, întoarce o listă goală. Configurațiile returnate includ ID-ul, website-ul, numele, data creării și pașii ordonați. Rezultatele păstrează ordinea pașilor și includ `position`, `eventType`, `sessions` și `dropOffRate`; `conversionRate` este la nivelul funnel-ului. Schema HTTP completă este disponibilă în Swagger UI la `/api/docs`.

## SSE și activitatea în timp real

Fluxul live transmite notificări, nu statistici complete. Pentru un eveniment acceptat, `POST /api/events` îl validează și îl persistă, apoi întoarce `201` și publică o notificare pentru website-ul respectiv. Evenimentele respinse sau duplicate nu publică notificări. Mesajul SSE are numele `analytics_updated` și payload-ul minimal `{"websiteId":"demo-store"}`; nu conține sesiunea sau detaliile evenimentului.

`GET /api/analytics/live?websiteId=...` ține deschisă conexiunea pentru website-ul selectat (`demo-store` dacă parametrul lipsește). Serverul trimite comentariul `: connected` la conectare și un `: heartbeat` la fiecare 15 secunde. Abonații sunt păstrați într-o hartă în memoria procesului, separată pe website; la închiderea conexiunii abonamentul este eliminat. Dacă un client citește prea lent, conexiunea este închisă în loc să acumuleze mesaje în buffer.

Dashboard-ul folosește browserul `EventSource`, actualizează starea conexiunii și ignoră notificările pentru alt `websiteId`. La `analytics_updated` sau după reconectare, reîncarcă datele prin endpointurile REST relevante. Mesajul SSE este doar un semnal de refresh: nu există replay durabil al notificărilor pierdute. Pentru statisticile Live Activity, `GET /api/analytics/realtime?websiteId=...` calculează o fereastră mobilă de cinci minute folosind `receivedAt` de pe server. Răspunsul include sesiuni distincte active, numărul total de evenimente, evenimente pe minute UTC (inclusiv minute fără activitate) și cel mult zece evenimente recente, fără ID-uri de sesiune sau eveniment.

Fluxul și statisticile live sunt locale unei instanțe backend. La restart sau când există mai multe instanțe fără un broker comun, notificările din memoria procesului se pierd sau nu ajung la abonații altor instanțe.

## Magazinul demonstrativ

Magazinul Fieldnotes este o aplicație React Router cu produse fictive, definite local, și un coș gestionat de `CartProvider`. Rutele sunt `/`, `/products`, `/products/:id`, `/cart`, `/checkout` și `/confirmation`. Starea coșului și a comenzii simulate este păstrată doar în memoria aplicației: navigarea între rute o menține, dar reîncărcarea paginii o resetează. Comanda este simulată în aplicația frontend; nu există endpoint de comandă, procesare de plată sau colectare de date personale la checkout.

`demo-website/index.html` încarcă `/tracker.js` de la backend cu `data-website-id="demo-store"` și `data-api-url="http://localhost:3000/api/events"`. SDK-ul trimite automat `page_view` la încărcare și la schimbările de rută SPA. Magazinul declanșează următoarele evenimente suplimentare:

| Acțiune în magazin                        | Eveniment          |
| ----------------------------------------- | ------------------ |
| Deschiderea paginii unui produs           | `product_view`     |
| Adăugarea produsului în coș               | `add_to_cart`      |
| Eliminarea produsului din coș             | `remove_from_cart` |
| Deschiderea checkout-ului cu un coș nevid | `checkout_started` |
| Confirmarea comenzii simulate             | `purchase`         |

Aceste apeluri transmit numai tipul evenimentului către SDK; ID-ul produsului, cantitatea, valoarea coșului și datele de plată nu sunt incluse. SDK-ul adaugă câmpurile comune descrise în secțiunea Tracking SDK. Dacă scriptul sau backend-ul nu este disponibil, erorile de tracking nu blochează acțiunile din magazin.

Pentru pornirea serviciilor și verificarea manuală a request-urilor în Network, consultă [README-ul magazinului demonstrativ](../demo-website/README.md) și [README-ul backendului](../backend/README.md). O comandă acceptată de collector întoarce `201`; evenimentele persistate alimentează ulterior Navigation Paths, funnel-urile și actualizările live.

## Reguli de privacy și securitate a colectării

- Schema evenimentului este strictă și respinge câmpurile suplimentare. Acceptă UUID-uri, un `websiteId` cu format limitat, tipurile permise, timestamp ISO și o cale relativă fără query string sau fragment.
- Căile care conțin adrese de email sau numere de telefon sunt respinse, inclusiv caractere percent-encoded; codificarea malformată este respinsă.
- Referrer-ul acceptă doar un hostname, este normalizat la litere mici și nu poate conține date de contact.
- Body-ul JSON are limita de 8 KB. Request-urile prea mari primesc `413 PAYLOAD_TOO_LARGE`, iar JSON-ul invalid primește `400 INVALID_JSON`, fără conținutul cererii în răspuns.
- `POST /api/events` este limitat implicit la 120 de request-uri pe minut per IP observat de backend. Depășirea limitei returnează `429 RATE_LIMIT_EXCEEDED`.
- Evenimentele duplicate primesc `409`; website-urile necunoscute și conflictele sesiune-website sunt respinse. Erorile de validare nu persistă evenimentul.
- Audit-ul numără răspunsurile `201` și `4xx`; contoarele sunt agregate, ținute în memoria procesului și resetate la restart. Payload-urile nu sunt păstrate în contoare.
- Retenția implicită este de 90 de zile și se configurează cu `DATA_RETENTION_DAYS` (număr întreg pozitiv). Cleanup-ul rulează la pornire și apoi zilnic. Evenimentele expirate sunt șterse după `receivedAt`; sesiunile expirate se șterg doar dacă nu mai au evenimente.

Aceste controale reduc colectarea accidentală de date, dar nu oferă autentificare sau garanție de anonimizare. Identificatorii de sesiune sunt aleatorii și temporari, dar pot rămâne date pseudonime.

## Limitări tehnice cunoscute

- Rate limiter-ul și contoarele de audit sunt păstrate în memoria unei instanțe. Nu sunt partajate între instanțe și se resetează la restart; limitarea per IP depinde de configurarea proxy-ului dacă aplicația este găzduită în spatele unuia.
- CORS-ul implicit acceptă doar origin-urile locale ale dashboard-ului și website-ului demonstrativ. CORS este o regulă pentru browser și nu autentifică alți clienți.
- `websiteId` confirmă existența website-ului, dar nu este o cheie secretă. Înregistrarea website-urilor și API-urile nu au autentificare sau autorizare.
- Fără `sessionStorage`, sesiunea persistă doar în memorie și poate fi recreată la reîncărcarea paginii. Timeout-ul de 30 de minute se bazează pe activitatea observată de SDK.
- Tracking-ul SPA observă `pushState`, `replaceState` și `popstate`; routerele care schimbă URL-ul prin alte mecanisme pot necesita integrare explicită.
- SDK-ul nu are coadă persistentă sau retry pentru evenimentele netrimise. Erorile de rețea și SDK sunt silențioase pentru website-ul gazdă.
- SSE și statisticile live sunt menținute în memoria backendului; notificările nu reprezintă un jurnal durabil și pot fi pierdute la restart sau deconectare.
- Browserul poate restricționa referrer-ul. În acest caz, platforma primește `null` sau informația disponibilă de la browser.

## Referințe în repository

- SDK: `tracking-sdk/tracker.js`
- Schema bazei de date: `backend/prisma/schema.prisma`
- Navigation Paths: `backend/src/navigation/`
- Funnel-uri standard și configurate: `backend/src/funnels/`
- Colectare și realtime/SSE: `backend/src/events/` și `backend/src/realtime/`
- Clientul SSE din dashboard: `dashboard/src/shared/useAnalyticsStream.ts`
- Magazinul demonstrativ: `demo-website/src/` și `demo-website/index.html`
- Rute și contract API: `backend/src/` și `backend/src/docs/openapi.ts`
- Ghid backend: `backend/README.md`
- Ecranele de integrare și privacy: `dashboard/src/features/privacy/`
