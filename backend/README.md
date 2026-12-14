# Backend

Backendul folosește Node.js, Express, TypeScript, Prisma și PostgreSQL.

Pentru detalii despre Tracking SDK, integrarea într-un website, schema bazei de date, API, regulile de privacy și limitările tehnice, consultă [documentația tehnică](../docs/technical-documentation.md).

## Rute API disponibile

| Metodă | Rută                                            | Descriere                                                            |
| ------ | ----------------------------------------------- | -------------------------------------------------------------------- |
| GET    | `http://localhost:3000/api/health`              | Verifică dacă backendul răspunde                                     |
| GET    | `http://localhost:3000/api/docs`                | Deschide interfața Swagger                                           |
| POST   | `http://localhost:3000/api/events`              | Validează și salvează un eveniment de tracking                       |
| GET    | `http://localhost:3000/api/analytics/paths`     | Returnează cele mai frecvente trasee de navigare                     |
| GET    | `http://localhost:3000/api/analytics/funnel`    | Returnează etapele funnel-ului și ratele de conversie și abandon     |
| GET    | `http://localhost:3000/api/analytics/overview`  | Returnează statisticile generale de trafic pentru perioada selectată |
| GET    | `http://localhost:3000/api/analytics/pageviews` | Returnează numărul zilnic de page views pentru perioada selectată    |
| GET    | `http://localhost:3000/api/analytics/pages`     | Returnează paginile ordonate după numărul de page views              |
| GET    | `http://localhost:3000/api/analytics/referrers` | Returnează distribuția sesiunilor după sursa de trafic |
| GET    | `http://localhost:3000/api/privacy/status`      | Returnează configurația și regulile active de privacy |
| GET    | `http://localhost:3000/api/privacy/audit`       | Returnează contoarele agregate ale collector-ului |
| GET    | `http://localhost:3000/api/websites`             | Returnează website-urile înregistrate |
| POST   | `http://localhost:3000/api/websites`             | Înregistrează un website |
| GET    | `http://localhost:3000/api/funnels?websiteId=demo-store` | Listează funnel-urile configurate |
| POST   | `http://localhost:3000/api/funnels`              | Creează un funnel configurabil |
| PUT    | `http://localhost:3000/api/funnels/{funnelId}`   | Înlocuiește configurația unui funnel |
| DELETE | `http://localhost:3000/api/funnels/{funnelId}?websiteId=demo-store` | Șterge configurația unui funnel |
| GET    | `http://localhost:3000/api/analytics/funnels/{funnelId}?websiteId=demo-store` | Calculează rezultatele funnel-ului |

Specificația OpenAPI este în `backend/src/docs/openapi.ts`. Scriptul `/tracker.js` este servit separat de backend.

## Website management

`GET /api/websites` returns registered websites. `POST /api/websites` accepts a JSON object with `name` and `domain`; the domain must be a hostname (without scheme, port, or path) and is stored in lowercase. The server generates an ID using a sanitized domain slug and a random suffix. `localhost` is accepted for local development.

```powershell
Invoke-RestMethod 'http://localhost:3000/api/websites' | ConvertTo-Json -Depth 5
Invoke-RestMethod 'http://localhost:3000/api/websites' -Method Post -ContentType 'application/json' -Body '{"name":"Example Shop","domain":"shop.example.com"}' | ConvertTo-Json -Depth 5
```

## Custom funnels

Custom funnels are stored per website. Create a funnel with two to ten ordered event steps. The supported event types are `page_view`, `product_view`, `add_to_cart`, `remove_from_cart`, `checkout_started`, and `purchase`.

```powershell
$funnel = Invoke-RestMethod 'http://localhost:3000/api/funnels' -Method Post -ContentType 'application/json' -Body '{"websiteId":"demo-store","name":"Product purchase","steps":[{"eventType":"product_view"},{"eventType":"add_to_cart"},{"eventType":"purchase"}]}'
$funnel | ConvertTo-Json -Depth 5
```

Use the returned funnel ID to update or delete that configuration. Listing, deleting, and calculating results require the matching `websiteId`. Results include sessions reaching each ordered step, each step's drop-off rate, and the overall conversion rate. The period filters `from` and `to` use ISO date-time values and default to the last seven days.

```powershell
$funnelId = $funnel.data.id
Invoke-RestMethod "http://localhost:3000/api/analytics/funnels/$funnelId`?websiteId=demo-store" | ConvertTo-Json -Depth 5
```

## Privacy status și audit

`GET /api/privacy/status` returnează perioada efectivă de retenție și regulile active ale collector-ului: tipurile de evenimente permise, limita body-ului JSON și regulile de filtrare pentru path și referrer. Valoarea retenției provine din `DATA_RETENTION_DAYS` sau folosește valoarea implicită de 90 de zile.

`GET /api/privacy/audit` returnează contoarele agregate ale request-urilor `POST /api/events`: `acceptedEvents` numără răspunsurile HTTP `201`, iar `rejectedEvents` numără răspunsurile HTTP `4xx`. Erorile `5xx` nu intră în aceste contoare. Contoarele sunt păstrate doar în memoria procesului, se resetează la repornirea backend-ului și nu conțin payload-uri. Aceste endpointuri sunt disponibile local la `http://localhost:3000/api/privacy/status` și `http://localhost:3000/api/privacy/audit`.

## Retenția datelor

`DATA_RETENTION_DAYS` stabilește perioada de păstrare în zile și trebuie să fie un număr întreg pozitiv. Valoarea implicită este `90`. Evenimentele sunt șterse când `receivedAt` este mai vechi decât cutoff-ul calculat la momentul cleanup-ului. După ștergerea evenimentelor expirate, sunt șterse sesiunile mai vechi decât același cutoff care nu mai au evenimente. Evenimentele mai noi păstrează sesiunea asociată.

Backend-ul rulează cleanup-ul o dată la pornire și apoi o dată pe zi. Cleanup-ul manual se poate porni din `backend/`:

Se porneste Prisma Studio din backendnpm.cmd run db:studio

```powershell
npm.cmd run db:cleanup
```

Comanda folosește `DATA_RETENTION_DAYS` din `.env` sau valoarea implicită și raportează cutoff-ul, numărul de evenimente șterse și numărul de sesiuni șterse. În Docker Compose, variabila poate fi definită în fișierul `.env` din rădăcina repository-ului; în lipsa ei se folosesc 90 de zile.

Endpointul page views folosește filtrele `websiteId`, `from` și `to`, la fel ca ruta overview. Datele sunt grupate pe zile calendaristice UTC pentru intervalul `[from, to)`. Zilele fără evenimente sunt incluse cu `pageViews: 0`, iar rezultatele sunt ordonate cronologic.

```powershell
Invoke-RestMethod 'http://localhost:3000/api/analytics/pageviews?websiteId=demo-store&from=2026-12-08T10:00:00Z&to=2026-12-11T00:00:00Z' | ConvertTo-Json -Depth 6
```

Endpointul Top Pages grupează evenimentele `page_view` după rută și le returnează în ordinea numărului de accesări, descrescător. Folosește intervalul `[from, to)` și acceptă filtrele `websiteId`, `from`, `to` și `limit`.

```powershell
Invoke-RestMethod 'http://localhost:3000/api/analytics/pages?websiteId=demo-store&from=2026-12-08T10:00:00Z&to=2026-12-08T11:01:00Z&limit=5' | ConvertTo-Json -Depth 6
```

Implicit, endpointul folosește `demo-store`, ultimele șapte zile și limita de 10 pagini. `limit` acceptă valori întregi între 1 și 100.

Exemplu de interogare pentru datele sintetice:

```powershell
Invoke-RestMethod 'http://localhost:3000/api/analytics/paths?websiteId=demo-store&from=2026-12-08T10:00:00Z&to=2026-12-08T11:01:00Z&limit=3' | ConvertTo-Json -Depth 6
```

Implicit, ruta folosește site-ul `demo-store`, ultimele șapte zile și cel mult 10 trasee. Dacă trimiți doar `from` sau `to`, cealaltă dată este calculată la șapte zile distanță. `limit` acceptă valori întregi între 1 și 100. Rezultatele sunt ordonate după numărul de sesiuni, descrescător.

Funnel-ul folosește aceleași filtre `websiteId`, `from` și `to` ca ruta de navigare.

```powershell
Invoke-RestMethod 'http://localhost:3000/api/analytics/funnel?websiteId=demo-store&from=2026-12-08T10:00:00Z&to=2026-12-08T11:01:00Z' | ConvertTo-Json -Depth 6
```

`data.steps` conține cele cinci etape, numărul sesiunilor și procentul de abandon față de etapa precedentă. `data.conversionRate` este procentul sesiunilor care au finalizat funnel-ul dintre cele care l-au început. Ratele indisponibile sunt `null`.

Endpointul Referrers grupează sesiunile după domeniul inițial de referrer pentru intervalul `[from, to)`. Sesiunile fără domeniu sunt returnate ca `Direct / Unknown`. Fiecare sursă include numărul sesiunilor și ponderea procentuală din total, pe o scară de la 0 la 100. Filtrele sunt `websiteId`, `from` și `to`; implicit se folosesc `demo-store` și ultimele șapte zile.

```powershell
Invoke-RestMethod 'http://localhost:3000/api/analytics/referrers?websiteId=demo-store&from=2026-12-08T10:00:00Z&to=2026-12-08T11:01:00Z' | ConvertTo-Json -Depth 6
```

## Fluxul live de analytics

`GET /api/analytics/realtime?websiteId=demo-store` returnează activitatea primită de server în ultimele cinci minute. Răspunsul include `activeSessions` (sesiuni distincte), `totalEvents`, `eventsPerMinute` (minute UTC, inclusiv minute fără activitate) și `recentEvents` (cel mult zece evenimente, începând cu cel mai nou). Lista recentă include tipul, ruta și ora recepției, fără identificatori de sesiune sau de eveniment. Sesiunile active măsoară activitatea recent observată.

`GET /api/analytics/live` deschide un flux SSE pentru site-ul selectat prin `websiteId` (implicit `demo-store`). Din PowerShell, poți verifica deschiderea conexiunii:

```powershell
curl.exe -N "http://localhost:3000/api/analytics/live?websiteId=demo-store"
```

Serverul trimite `: connected` imediat și `: heartbeat` la fiecare 15 secunde. Navighează în magazinul demonstrativ pentru a genera un eveniment. După salvarea acestuia, abonații site-ului primesc `analytics_updated`, cu un payload care conține doar `websiteId`. Cererile respinse nu generează notificări. Apasă Ctrl+C pentru a închide fluxul.

## Integrarea Tracking SDK

În dezvoltarea locală, pornește backend-ul și verifică faptul că SDK-ul este servit deschizând `http://localhost:3000/tracker.js`. Browserul va afișa cod JavaScript. Această verificare confirmă disponibilitatea scriptului; pentru integrarea pe un website, adaugă tagul de mai jos în pagina HTML:

```html
<script
  defer
  src="http://localhost:3000/tracker.js"
  data-website-id="demo-store"
  data-api-url="http://localhost:3000/api/events"
></script>
```

Înlocuiește `demo-store` cu ID-ul website-ului monitorizat. SDK-ul trimite automat evenimente `page_view`. Pentru a trimite un eveniment personalizat din consola browserului sau din codul website-ului, folosește:

```javascript
window.analytics.track('add_to_cart')
```

Evenimentele sunt trimise către `POST /api/events`. Un răspuns HTTP `201` indică acceptarea evenimentului. Pentru magazinul demonstrativ, tagul SDK este configurat în `demo-website/index.html`. Backend-ul permite origin-ul local `http://localhost:5174` prin configurația CORS existentă.

Collector-ul acceptă numai câmpurile definite în schema evenimentului și respinge payload-uri JSON mai mari de 8 KB cu HTTP `413`. Rutele care conțin adrese de email sau numere de telefon, inclusiv în formă percent-encoded, sunt respinse; referrer-ul este limitat la hostname și normalizat la litere mici. Payload-urile respinse nu sunt incluse în răspunsurile API sau în logurile aplicației.

## Protecția endpointului de colectare

`POST /api/events` acceptă maximum 120 de request-uri pe minut pentru adresa IP observată de backend. Request-urile care depășesc limita primesc HTTP `429` și un răspuns JSON standard cu codul `RATE_LIMIT_EXCEEDED`; preflight-urile CORS nu sunt numărate. Limita este păstrată în memoria procesului backend și este potrivită pentru demonstrația locală cu o singură instanță.

CORS permite origin-urile locale `http://localhost:5173` și `http://localhost:5174`, necesare dashboard-ului și magazinului demonstrativ. Această configurare controlează accesul browserelor, dar nu autentifică request-uri trimise de alte tipuri de clienți. Validarea `websiteId` confirmă că website-ul există în baza de date; nici aceasta, nici CORS nu reprezintă autentificare completă a evenimentelor.

Body-urile JSON sunt limitate la 8 KB. Payload-urile prea mari primesc `413 PAYLOAD_TOO_LARGE`, iar JSON-ul malformat primește `400 INVALID_JSON`; răspunsurile nu includ conținutul request-ului.

## Cerințe

- Node.js 24.15 sau o versiune mai nouă din seria 24.x LTS, pentru dezvoltare locală
- npm
- Podman Desktop, cu o mașină Podman pornită și provider Compose configurat conform [README-ului principal](../README.md#12-getting-started)
- Alternativ, `docker-compose` disponibil în PowerShell, dacă `podman compose` nu poate porni providerul pe calculatorul tău

În PowerShell, folosește `npm.cmd` în loc de `npm`, dacă PowerShell blochează scriptul `npm.ps1`.

### Compose pe Windows

În setup-ul Windows testat pentru acest proiect, `podman compose` a eșuat cu `Access is denied` când a încercat să pornească providerul `docker-compose.exe` din `WindowsApps`. Comanda directă `docker-compose` a funcționat și a pornit containerele vizibile cu `podman ps`. Comanda `docker` nu era instalată; containerele au rulat în mașina Podman. Pe alte calculatoare, `podman compose` poate funcționa normal.

Folosește una dintre variantele de mai jos pentru comenzile Compose și păstrează aceeași variantă când pornești, verifici sau oprești serviciile.

Cu Podman Compose, din rădăcina repository-ului:

```powershell
podman machine start
podman compose config
podman compose up --build -d
podman compose ps
```

Dacă `podman compose` eșuează la pornirea providerului, folosește direct `docker-compose`, tot din rădăcina repository-ului:

```powershell
podman machine start
docker-compose config
docker-compose up --build -d
docker-compose ps
```

Dacă mașina Podman este deja pornită, `podman machine start` poate afișa `already running`; continuă cu comanda `config` pentru varianta aleasă. Pentru logurile backendului, folosește `podman compose logs backend` sau `docker-compose logs backend`, potrivit variantei folosite la pornire.

Pentru a opri serviciile, folosește `podman compose down` sau `docker-compose down`, potrivit variantei folosite la pornire.

## Pornire locală pentru dezvoltare

### 1. Pornește PostgreSQL

Din rădăcina repository-ului:

```powershell
podman compose up -d postgres
```

Alternativ, dacă folosești providerul direct:

```powershell
docker-compose up -d postgres
```

Verifică dacă containerul rulează:

```powershell
podman compose ps
```

Sau, dacă ai pornit cu `docker-compose`:

```powershell
docker-compose ps
```

### 2. Configurează backendul

Din folderul `backend`:

```powershell
Copy-Item .env.example .env
npm.cmd ci
```

Dacă ai deja fișierul `.env`, nu-l suprascrie. Variabila `DATABASE_URL` din `.env` trebuie să folosească `localhost`, deoarece backendul pornește direct pe calculator, iar PostgreSQL expune portul `5432`.

### 3. Aplică migrațiile și seed-ul

Tot din `backend`:

```powershell
npm.cmd run db:migrate
npm.cmd run db:generate
npm.cmd run db:seed
```

### 4. Pornește backendul

```powershell
npm.cmd run dev
```

Deschide în browser:

- Health: http://localhost:3000/api/health
- Swagger: http://localhost:3000/api/docs

Oprirea backendului: apasă `Ctrl+C` în terminalul unde rulează.

Oprirea bazei de date, din rădăcina repository-ului:

```powershell
podman compose down
```

Sau, dacă ai pornit cu `docker-compose`:

```powershell
docker-compose down
```

## Date sintetice comune (M0-C-04)

După aplicarea migrațiilor și generarea clientului Prisma, rulează din `backend/`, pe baza locală de dezvoltare:

```powershell
npm.cmd run db:seed:synthetic
```

Setul folosește website-ul `demo-store` și produsul `clay-vase`. Evenimentele au timestamp-uri fixe în intervalul `[2026-12-08T10:00:00Z, 2026-12-08T11:01:00Z)`.

| Sesiune | Pagini vizitate, în ordine                                                          | Ultima etapă din funnel |
| ------- | ----------------------------------------------------------------------------------- | ----------------------- |
| A       | `/` → `/products` → `/products/clay-vase` → `/cart` → `/checkout` → `/confirmation` | `purchase`              |
| B       | `/` → `/products` → `/products/clay-vase` → `/cart` → `/checkout`                   | `checkout_started`      |
| C       | `/` → `/products` → `/products/clay-vase` → `/cart`                                 | `add_to_cart`           |
| D       | `/` → `/products` → `/products/clay-vase`                                           | `product_view`          |
| E       | `/`                                                                                 | `page_view`             |

Setul conține **5 sesiuni, 29 evenimente și 19 page views**. Funnel-ul pe acest set are **5 → 4 → 3 → 2 → 1** sesiuni și o rată de conversie de **20%**.

La a doua rulare, comanda trebuie să raporteze 0 sesiuni și 0 evenimente inserate. Pentru verificare, rulează `npm.cmd run db:studio` și caută în tabelele `Session` și `Event` ID-urile care încep cu `c0400000`, respectiv `c0400001`. Sortează evenimentele unei sesiuni după `timestamp`.

Pentru a verifica interogările de trafic cu PostgreSQL, pornește baza de date, configurează `DATABASE_URL` în `backend/.env`, apoi rulează din `backend/`:

```powershell
npm.cmd run db:verify:traffic
```

Pentru trasee și funnel, rulează din `backend`, cu PostgreSQL pornit și migrările aplicate:

```powershell
npm.cmd run db:verify:behavior
```

Scriptul verifică cinci trasee, funnel-ul 5 → 4 → 3 → 2 → 1, conversia de 20%, ratele de abandon și intervalele goale sau cu evenimente la limita superioară. Folosește un site temporar și șterge datele de verificare la final.

Verificatorul inserează temporar același set sintetic pentru un website izolat, compară overview-ul, seriile zilnice, paginile populare și sursele de trafic cu valorile așteptate, verifică un interval fără date și șterge datele temporare la final.

Pentru verificarea în timp real, rulează `npm.cmd run db:verify:realtime` din `backend`, cu PostgreSQL pornit și migrările aplicate. Scriptul pornește un server HTTP temporar și verifică distribuirea notificărilor SSE către mai mulți clienți, reconectarea, filtrarea pe site și expirarea activității. Datele de test sunt șterse la final.

Pentru verificarea regulilor de privacy și securitate cu PostgreSQL pornit și migrările aplicate, rulează din `backend/`:

```powershell
npm.cmd run db:verify:privacy-security
```

Scriptul trimite payload-uri sintetice cu email, telefon, query parameters, referrer URL și câmpuri suplimentare, apoi confirmă că request-urile respinse nu au creat evenimente sau sesiuni și că datele personale nu apar în răspunsuri sau loguri. Verifică și câmpurile persistate pentru un eveniment valid. Creează un website temporar unic și îl șterge la final.

## Verificări

Din folderul `backend`:

```powershell
npm.cmd run lint
npm.cmd run format:check
npm.cmd test
npm.cmd run build
```

Pentru a formata fișierele înainte de `format:check`:

```powershell
npm.cmd run format
```

## Construirea și pornirea imaginii backendului cu Podman

Aceste comenzi pornesc backendul într-un container și îl conectează la PostgreSQL-ul pornit cu Podman Compose sau `docker-compose`.
Aplică migrațiile și seed-ul din pașii de mai sus dacă pornești cu o bază nouă.

### 1. Pornește PostgreSQL

Din rădăcina repository-ului:

```powershell
podman compose up -d postgres
```

Alternativ, dacă folosești providerul direct:

```powershell
docker-compose up -d postgres
```

### 2. Construiește imaginea

Tot din rădăcina repository-ului:

```powershell
podman build -t privacy-analytics-backend -f backend/Dockerfile .
```

### 3. Pornește backendul în container

Din rădăcina repository-ului, rulează comanda pe o singură linie:

```powershell
podman run --rm --name privacy-analytics-backend -p 3000:3000 -e PORT=3000 -e DATABASE_URL="postgresql://analytics:analytics_dev_password@host.containers.internal:5432/privacy_analytics?schema=public" privacy-analytics-backend
```

În container, conexiunea la PostgreSQL folosește `host.containers.internal`, nu `localhost`. `localhost` ar indica spre containerul backendului.

Deschide în browser:

- Health: http://localhost:3000/api/health
- Swagger: http://localhost:3000/api/docs

Oprirea backendului: apasă `Ctrl+C` în terminal sau rulează `podman stop privacy-analytics-backend` din alt terminal.
