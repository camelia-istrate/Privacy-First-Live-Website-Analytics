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

Filtrele de analytics folosesc `websiteId`, `from` și `to` unde sunt aplicabile. Intervalele sunt semi-deschise `[from, to)` și analytics-ul este calculat în UTC. Unele endpoint-uri folosesc implicit website-ul `demo-store` și ultimele șapte zile; limitele și comportamentul exact sunt descrise în Swagger.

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
- Rute și contract API: `backend/src/` și `backend/src/docs/openapi.ts`
- Ghid backend: `backend/README.md`
- Ecranele de integrare și privacy: `dashboard/src/features/privacy/`
