# Privacy-First Live Website Analytics
## Project Master Plan & AI Development Context
**Dava.X Academy**


# 1. Descrierea proiectului

## 1.1. Problema identificată

Afacerile mici au nevoie să înțeleagă modul în care vizitatorii interacționează cu website-urile lor, pentru a îmbunătăți experiența utilizatorilor și a crește rata de conversie.

Platformele tradiționale de web analytics pot fi prea complexe în raport cu nevoile acestor afaceri, dificil de configurat și pot colecta mai multe informații despre vizitatori decât este necesar.

De exemplu, proprietarul unui magazin online poate avea mulți vizitatori, dar puține comenzi, fără să știe în ce etapă a procesului de cumpărare aceștia abandonează website-ul.

## 1.2. Soluția propusă

Vom dezvolta o platformă lightweight de web analytics, care permite monitorizarea traficului și analiza comportamentului vizitatorilor în timp real, fără colectarea identificatorilor personali direcți sau urmărirea persistentă a acestora.

Platforma va permite:

- Monitorizarea accesărilor paginilor.
- Analizarea sesiunilor de navigare.
- Identificarea surselor de trafic.
- Reconstruirea traseelor de navigare.
- Analizarea conversion funnels și a ratelor de abandon.
- Vizualizarea statisticilor în timp real.

Soluția va fi formată dintr-un Tracking SDK reutilizabil, un backend pentru colectarea și procesarea evenimentelor, o bază de date și un dashboard interactiv.

## 1.3. Publicul țintă

Proprietarii și administratorii website-urilor aparținând afacerilor mici, magazinelor online și startup-urilor.

## 1.4. Demonstrarea soluției

Vom dezvolta un magazin online fictiv pentru generarea unor scenarii realiste de navigare.

În cadrul demonstrației, vom accesa paginile magazinului, vom vizualiza produse, vom adăuga produse în coș și vom finaliza comenzi simulate. Statisticile din dashboard se vor actualiza automat.

Magazinul online reprezintă un instrument demonstrativ, nu produsul principal al proiectului.

## 1.5. Obiectivul principal

Să permitem proprietarilor de website-uri să înțeleagă ce fac vizitatorii, fără a fi necesar să știe cine sunt aceștia.

---

# 2. Scope-ul proiectului

## 2.1. Funcționalități obligatorii - MVP

- Tracking SDK reutilizabil.
- Colectarea și validarea evenimentelor.
- Gestionarea sesiunilor temporare.
- Page Views Analytics.
- Traffic Sources / Referrer Analytics.
- Navigation Paths.
- Conversion Funnels.
- Dashboard interactiv.
- Actualizarea statisticilor în timp real.
- Minimizarea și protecția datelor.
- Magazin online demonstrativ.
- Testarea și documentarea aplicației.

## 2.2. Funcționalități suplimentare planificate

Acestea vor fi implementate după funcționalitățile esențiale, dacă timpul permite:

- Privacy Center.
- Website Integration Page.
- Monitorizarea mai multor website-uri.
- Custom Conversion Funnels.
- Traffic Simulator.
- Export CSV.
- Compararea statisticilor între perioade.
- Autentificarea administratorilor.
- Configurarea politicilor de retenție.

## 2.3. Funcționalități care nu fac parte din proiect

- Procesarea plăților reale.
- Gestionarea comenzilor comerciale reale.
- Conturi pentru clienții magazinului demonstrativ.
- Gestiunea stocurilor.
- Colectarea datelor personale ale vizitatorilor.
- Urmărirea vizitatorilor între website-uri.
- Urmărirea persistentă a utilizatorilor între sesiuni.
- Machine Learning sau Artificial Intelligence.
- Arhitectură bazată pe microservicii.

Nu vom introduce Kafka, RabbitMQ, Redis sau alte componente de infrastructură fără o nevoie tehnică justificată.

---

# 3. Arhitectura aplicației

Vom utiliza o arhitectură de tip Modular Monolith, cu un singur backend organizat intern în module independente.

Aplicația va avea cinci componente principale:

## 3.1. Demo Website

Magazin online fictiv, implementat în React și TypeScript.

Pagini:

| Rută | Pagină |
|---|---|
| `/` | Home |
| `/products` | Products |
| `/products/:id` | Product Details |
| `/cart` | Shopping Cart |
| `/checkout` | Checkout |
| `/confirmation` | Order Confirmation |

Produsele vor fi definite local, prin date statice. Coșul va fi gestionat în frontend.

Checkout-ul va fi simulat și nu va solicita date personale reale.

## 3.2. Tracking SDK

Script JavaScript independent de React, care poate fi integrat într-un website printr-un element script.

Responsabilități:

- Inițializarea tracking-ului.
- Generarea identificatorului temporar de sesiune.
- Detectarea accesărilor paginilor.
- Detectarea navigării într-o aplicație SPA.
- Identificarea domeniului de proveniență.
- Trimiterea evenimentelor personalizate.
- Sanitizarea datelor înainte de transmitere.
- Gestionarea erorilor de comunicare fără afectarea website-ului monitorizat.

## 3.3. Backend

Aplicație Node.js, Express și TypeScript.

Module:

| Modul | Responsabilitate | Owner |
|---|---|---|
| Events | Colectarea evenimentelor | P1 |
| Sessions | Gestionarea sesiunilor | P1 |
| Traffic | Statisticile de trafic | P1 |
| Privacy | Validare, sanitizare și retenție | P1 |
| Navigation | Traseele de navigare | P2 |
| Funnels | Analiza conversiilor | P2 |
| Realtime | Comunicarea în timp real | P2 |
| Websites | Gestionarea website-urilor | P1, opțional |

Backend-ul va expune REST API-uri pentru colectarea și consultarea datelor, precum și un endpoint SSE pentru actualizări în timp real.

## 3.4. Analytics Dashboard

Aplicație React și TypeScript.

Pagini propuse:

| Rută | Pagină | Owner |
|---|---|---|
| `/` | Traffic Overview | P1 |
| `/pages` | Top Pages | P1 |
| `/sources` | Traffic Sources | P1 |
| `/navigation` | Navigation Paths | P2 |
| `/funnels` | Conversion Funnels | P2 |
| `/live` | Live Activity | P2 |
| `/privacy` | Privacy Center | P1 |
| `/integration` | Website Integration | P1 |
| `/websites` | Website Management | P1, opțional |

Toate paginile vor utiliza același layout, aceleași componente reutilizabile și aceleași convenții de design.

## 3.5. Database

Vom utiliza PostgreSQL pentru stocarea website-urilor, sesiunilor și evenimentelor.

Statisticile vor fi calculate pe baza datelor colectate. Pentru MVP nu vom introduce tabele suplimentare pentru statistici precalculate, decât dacă apare o nevoie justificată.

## 3.6. Fluxul general al datelor

```text
Demo Website
     |
     v
Tracking SDK
     |
     | HTTP POST /api/events
     v
Backend - Event Collector
     |
     v
Privacy Validation
     |
     v
PostgreSQL Database
     |
     +----------------------------+
     |             |              |
     v             v              v
Traffic       Navigation       Funnels
Analytics     Analytics        Analytics
     |             |              |
     +----------------------------+
                   |
                   v
                REST API
                   |
                   v
           Analytics Dashboard

Dupa salvarea unui eveniment:

Event Collector -> Realtime Module
                       |
                       | SSE
                       v
              Analytics Dashboard
                       |
                       v
              Refresh Statistics
```

---

# 4. Stack-ul tehnologic

## 4.1. Frontend

| Tehnologie | Utilizare |
|---|---|
| React | Dashboard și Demo Website |
| TypeScript | Tipizarea datelor |
| Vite | Development server și build |
| React Router | Navigarea între pagini |
| Recharts | Grafice și vizualizări |
| CSS | Stilizarea interfețelor |
| Fetch API | Comunicarea cu backend-ul |
| EventSource API | Recepționarea notificărilor SSE |

Vom utiliza componente React funcționale și hooks.

Pentru MVP nu vom utiliza Redux. Vom utiliza state local și React Context atunci când există date comune mai multor componente.

## 4.2. Backend

| Tehnologie | Utilizare |
|---|---|
| Node.js | Runtime JavaScript |
| Express.js | REST API |
| TypeScript | Tipizarea și organizarea codului |
| Prisma ORM | Acces la baza de date și migrări |
| PostgreSQL | Stocarea datelor |
| Zod | Validarea datelor primite |
| Swagger / OpenAPI | Documentarea API-urilor |
| SSE | Comunicarea în timp real |

Vom separa responsabilitățile în routes, controllers, services și repositories, acolo unde această separare este utilă.

## 4.3. Tracking SDK

| Tehnologie | Utilizare |
|---|---|
| Vanilla JavaScript | Script independent de framework |
| Session Storage | Identificatori temporari |
| Web Crypto API | Generarea identificatorilor aleatorii |
| Fetch API | Transmiterea evenimentelor |
| History API | Detectarea navigării SPA |
| Document API | Accesarea informațiilor permise despre pagină și referrer |

## 4.4. Testing

| Tehnologie | Utilizare |
|---|---|
| Vitest | Teste unitare |
| Supertest | Testarea API-urilor Express |
| React Testing Library | Testarea componentelor React |
| Playwright | Testare end-to-end |

## 4.5. Development Tools

- Git.
- GitHub.
- GitHub Issues.
- GitHub Milestones.
- GitHub Projects.
- Docker.
- Docker Compose.
- ESLint.
- Prettier.

Vom utiliza aceeași versiune Node.js LTS pe toate calculatoarele. Versiunile exacte ale tehnologiilor vor fi stabilite la inițializarea proiectului și păstrate prin fișierele de configurare și lockfiles.

---

# 5. Structura repository-ului

Vom utiliza un monorepo.

```text
privacy-first-analytics/
|
|-- backend/
|   |-- src/
|   |   |-- modules/
|   |   |   |-- events/
|   |   |   |-- sessions/
|   |   |   |-- traffic/
|   |   |   |-- privacy/
|   |   |   |-- navigation/
|   |   |   |-- funnels/
|   |   |   |-- realtime/
|   |   |   |-- websites/
|   |   |-- shared/
|   |   |-- config/
|   |   |-- app.ts
|   |   |-- server.ts
|   |-- prisma/
|   |-- tests/
|   |-- package.json
|   |-- .env.example
|
|-- dashboard/
|   |-- src/
|   |   |-- features/
|   |   |   |-- traffic/
|   |   |   |-- privacy/
|   |   |   |-- integration/
|   |   |   |-- navigation/
|   |   |   |-- funnels/
|   |   |   |-- realtime/
|   |   |   |-- websites/
|   |   |-- shared/
|   |   |   |-- components/
|   |   |   |-- hooks/
|   |   |   |-- api/
|   |   |   |-- types/
|   |   |-- layouts/
|   |   |-- App.tsx
|   |-- package.json
|
|-- demo-website/
|   |-- src/
|   |-- package.json
|
|-- tracking-sdk/
|   |-- src/
|   |-- tests/
|
|-- contracts/
|   |-- events.md
|   |-- openapi.yaml
|
|-- docs/
|   |-- PROJECT_MASTER_PLAN.md
|   |-- PROJECT_STATUS.md
|   |-- architecture.md
|   |-- decisions.md
|
|-- docker-compose.yml
|-- .gitignore
|-- .env.example
|-- README.md
```

Folderele vor fi create progresiv, în funcție de task-urile implementate.

## 5.1. Structura unui modul backend

Exemplu:

```text
traffic/
|-- traffic.routes.ts
|-- traffic.controller.ts
|-- traffic.service.ts
|-- traffic.repository.ts
|-- traffic.types.ts
|-- traffic.validation.ts
|-- traffic.test.ts
```

Responsabilități:

- Routes: definirea endpoint-urilor.
- Controller: gestionarea request-urilor și response-urilor.
- Service: logica de business și calculele.
- Repository: interogările bazei de date.
- Types: tipurile de date.
- Validation: regulile de validare.
- Tests: verificarea funcționalității.

Nu este obligatoriu ca fiecare modul simplu să conțină toate aceste fișiere.

## 5.2. Structura unui modul frontend

Exemplu:

```text
funnels/
|-- api/
|   |-- funnelApi.ts
|-- components/
|   |-- FunnelChart.tsx
|   |-- ConversionCard.tsx
|-- pages/
|   |-- FunnelsPage.tsx
|-- hooks/
|   |-- useFunnels.ts
|-- types/
|   |-- funnel.types.ts
|-- styles/
```

Fiecare persoană va fi responsabilă de structura internă a propriilor module, respectând convențiile comune.

---

# 6. Contractele tehnice comune

Aceste contracte reprezintă punctul de legătură dintre module. Ele trebuie stabilite și confirmate împreună înainte de dezvoltarea independentă.

## 6.1. Porturi locale

| Componentă | Port |
|---|---:|
| Backend | 3000 |
| Analytics Dashboard | 5173 |
| Demo Website | 5174 |
| PostgreSQL | 5432 |

Adrese locale:

- Backend: `http://localhost:3000`
- Dashboard: `http://localhost:5173`
- Demo Website: `http://localhost:5174`
- Swagger: `http://localhost:3000/api/docs`

Porturile pot fi configurate prin variabile de mediu.

## 6.2. Tipurile de evenimente

| Event Type | Semnificație |
|---|---|
| `page_view` | Accesarea unei pagini |
| `product_view` | Vizualizarea unui produs |
| `add_to_cart` | Adăugarea unui produs în coș |
| `remove_from_cart` | Eliminarea unui produs din coș |
| `checkout_started` | Începerea procesului de checkout |
| `purchase` | Finalizarea unei comenzi simulate |

Nu vor fi acceptate proprietăți arbitrare ale evenimentelor în MVP.

Adăugarea unui tip nou de eveniment trebuie documentată și comunicată ambelor persoane.

## 6.3. Structura unui eveniment

Exemplu de payload:

```json
{
  "eventId": "550e8400-e29b-41d4-a716-446655440000",
  "websiteId": "demo-store",
  "sessionId": "650e8400-e29b-41d4-a716-446655440000",
  "eventType": "page_view",
  "path": "/products",
  "referrerDomain": "google.com",
  "timestamp": "2026-11-26T10:00:00Z"
}
```

Semnificația câmpurilor:

| Câmp | Rol |
|---|---|
| eventId | Identificator unic al evenimentului, utilizat și pentru deduplicare |
| websiteId | Website-ul monitorizat |
| sessionId | Identificator temporar al sesiunii |
| eventType | Tipul evenimentului |
| path | Ruta sanitizată |
| referrerDomain | Domeniul extern de proveniență sau null |
| timestamp | Momentul producerii evenimentului, în UTC |

Backend-ul va înregistra separat momentul recepționării evenimentului.

Pentru rutele dinamice vom utiliza o reprezentare normalizată, de exemplu `/products/:id`, atunci când valorile din URL nu sunt necesare statisticilor.

## 6.4. Gestionarea sesiunilor

Reguli:

- O sesiune este identificată printr-un UUID aleatoriu.
- Identificatorul este păstrat în sessionStorage.
- Sesiunea expiră după 30 de minute de inactivitate.
- După expirare se generează un identificator nou.
- Nu vom utiliza identificatori permanenți ai vizitatorilor.
- Nu vom utiliza localStorage pentru identificarea persistentă a vizitatorilor.
- Nu vom urmări aceeași persoană între dispozitive sau website-uri.
- Referrer-ul inițial al sesiunii va fi păstrat pentru atribuirea sursei de trafic.
- Navigarea internă nu va fi considerată o nouă sursă externă.

Numărul de sesiuni nu reprezintă numărul de persoane unice.

SessionStorage este în general asociat contextului de navigare al unui tab, deci statisticile nu vor pretinde că identifică perfect vizitele aceleiași persoane între tab-uri.

## 6.5. Schema conceptuală a bazei de date

### Website

| Câmp | Tip conceptual |
|---|---|
| id | String, Primary Key |
| name | String |
| domain | String |
| createdAt | DateTime |

Pentru MVP va exista un website preconfigurat, cu ID-ul `demo-store`.

### Session

| Câmp | Tip conceptual |
|---|---|
| id | UUID, Primary Key |
| websiteId | Foreign Key |
| startedAt | DateTime |
| lastActivityAt | DateTime |
| referrerDomain | String, nullable |

### Event

| Câmp | Tip conceptual |
|---|---|
| id | UUID, Primary Key |
| sessionId | Foreign Key |
| eventType | Enum |
| path | String |
| timestamp | DateTime |
| receivedAt | DateTime |

Relații:

```text
Website 1 ---- N Session
Session 1 ---- N Event
```

Vor fi definite indexuri pentru câmpurile utilizate frecvent în filtrare, agregare și ordonare.

Schema Prisma finală va fi confirmată în Milestone 0.

Modificările ulterioare ale schemei și migrările vor fi coordonate între cele două persoane.

## 6.6. REST API

Toate endpoint-urile vor utiliza prefixul `/api`.

| Method | Endpoint | Owner |
|---|---|---|
| GET | `/api/health` | P1 |
| POST | `/api/events` | P1 |
| GET | `/api/analytics/overview` | P1 |
| GET | `/api/analytics/pageviews` | P1 |
| GET | `/api/analytics/pages` | P1 |
| GET | `/api/analytics/referrers` | P1 |
| GET | `/api/analytics/paths` | P2 |
| GET | `/api/analytics/funnel` | P2 |
| GET | `/api/analytics/live` | P2 |
| GET | `/api/analytics/realtime` | P2 |
| GET | `/api/privacy/status` | P1 |
| GET | `/api/privacy/audit` | P1, suplimentar |
| GET | `/api/websites` | P1, opțional |
| POST | `/api/websites` | P1, opțional |

Endpoint-ul `/api/analytics/live` va reprezenta conexiunea SSE, iar `/api/analytics/realtime` va returna statisticile live sub forma unui răspuns JSON.

## 6.7. Convenții pentru filtrarea statisticilor

Endpoint-urile istorice vor utiliza, unde este relevant:

```text
websiteId=demo-store
from=2026-11-01T00:00:00Z
to=2026-12-01T00:00:00Z
```

Reguli:

- Datele vor fi transmise în format ISO 8601.
- Intervalele vor fi tratate ca [from, to).
- Toate calculele backend vor utiliza UTC.
- Frontend-ul poate afișa datele în fusul orar local.
- Website-ul implicit este `demo-store`.
- Perioada implicită este reprezentată de ultimele 7 zile.
- Backend-ul va valida intervalele primite.

Pentru funnel și navigation paths, analiza va include sesiunile începute în perioada selectată și evenimentele lor până la limita superioară a perioadei.

Pentru page views, analiza va include evenimentele produse în perioada selectată.

## 6.8. Convenții pentru răspunsurile API

Răspunsurile JSON de succes:

```json
{
  "success": true,
  "data": {}
}
```

Răspunsurile de eroare:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid event payload"
  }
}
```

Coduri HTTP principale:

| Cod | Semnificație |
|---|---|
| 200 | Operațiune reușită |
| 201 | Resursă creată |
| 400 | Date invalide |
| 404 | Resursă inexistentă |
| 409 | Conflict |
| 429 | Prea multe request-uri |
| 500 | Eroare internă |

Un eveniment duplicat nu trebuie să fie numărat de două ori. Backend-ul va trata retrimiterea aceluiași eventId în mod idempotent.

SSE și eventualele fișiere exportate nu vor utiliza structura JSON standard pentru întregul răspuns HTTP.

## 6.9. Definirea statisticilor

### Page Views

Numărul evenimentelor de tip `page_view`.

### Sessions

Numărul sesiunilor începute în perioada selectată.

### Top Pages

Gruparea evenimentelor `page_view` după ruta normalizată, ordonate descrescător după numărul de accesări.

### Traffic Sources

Gruparea sesiunilor după domeniul inițial de proveniență.

Dacă domeniul lipsește, sursa va fi afișată ca `Direct / Unknown`.

### Navigation Paths

Pentru fiecare sesiune:

1. Se selectează evenimentele `page_view`.
2. Se ordonează cronologic.
3. Se reconstruiește traseul paginilor.
4. Se grupează traseele identice.
5. Se calculează frecvența acestora.

Pentru timestamp-uri identice se utilizează o regulă deterministă de ordonare, bazată pe receivedAt și eventId.

Nu vom pretinde că știm momentul exact al părăsirii website-ului. Ultima pagină observată reprezintă ultima activitate de navigare înregistrată.

### Conversion Funnel

Funnel-ul implicit:

```text
page_view
    -> product_view
    -> add_to_cart
    -> checkout_started
    -> purchase
```

Reguli:

- Unitatea de analiză este sesiunea.
- Fiecare sesiune este numărată cel mult o dată la fiecare etapă.
- Etapele trebuie parcurse în ordinea definită.
- Nu este necesar ca evenimentele să fie consecutive.
- O sesiune care nu a parcurs o etapă anterioară nu este numărată automat la etapa următoare.
- Sesiunile fără evenimente relevante nu sunt incluse în funnel.

Formula ratei generale de conversie:

```text
Conversion Rate =
Completed Funnel Sessions / Funnel Entry Sessions * 100
```

Formula ratei de abandon între două etape:

```text
Drop-off Rate =
(Previous Stage - Current Stage) / Previous Stage * 100
```

Dacă numitorul este zero, valoarea va fi reprezentată ca indisponibilă, nu ca o rată calculată artificial.

### Active Sessions

Numărul sesiunilor care au generat cel puțin un eveniment în ultimele 5 minute.

Această valoare reprezintă activitatea recent observată, nu numărul exact de persoane care au website-ul deschis.

## 6.10. Contractul SSE

Backend-ul va transmite notificări după salvarea cu succes a unui eveniment.

Exemplu:

```text
event: analytics_updated
data: {"websiteId":"demo-store"}
```

Dashboard-ul va recepționa notificarea și va actualiza statisticile prin REST API.

Nu vom retransmite întreaga bază de date și nu vom recalcula inutil toate statisticile pentru fiecare notificare.

Frontend-ul poate grupa actualizările succesive prin debounce sau throttling.

La reconectare, dashboard-ul va solicita din nou statisticile actuale.

---

# 7. Reguli de confidențialitate și securitate

Privacy-First reprezintă o cerință transversală, aplicabilă tuturor milestone-urilor.

## 7.1. Date permise

- Identificatorul website-ului.
- Identificatorul temporar al sesiunii.
- Identificatorul evenimentului.
- Tipul evenimentului.
- Ruta normalizată.
- Domeniul extern de proveniență.
- Timestamp-ul evenimentului.

## 7.2. Date interzise

- Nume și prenume.
- Adrese de email.
- Numere de telefon.
- Adrese fizice.
- Conținutul formularelor.
- Parole.
- Date de plată.
- Browser fingerprints.
- Identificatori permanenți ai vizitatorilor.
- URL-uri complete cu parametri sensibili.
- Adrese IP în baza de date sau în logurile aplicației.

## 7.3. Măsuri tehnice

- Validarea strictă a payload-urilor.
- Respingerea câmpurilor suplimentare nepermise.
- Eliminarea query parameters și URL fragments.
- Normalizarea rutelor dinamice.
- Extragerea exclusivă a domeniului din referrer.
- Limitarea dimensiunii request-urilor.
- Configurarea CORS.
- Rate limiting.
- Evitarea logării payload-urilor brute.
- Utilizarea variabilelor de mediu pentru configurări sensibile.
- Retenția limitată a evenimentelor și sesiunilor.
- Utilizarea exclusivă a datelor sintetice pentru testare.

Perioada de retenție propusă este de 30 de zile, configurabilă prin variabile de mediu.

Identificatorii temporari pot reprezenta date pseudonimizate. Aplicația nu va fi prezentată ca garantând anonimizarea completă sau conformitatea juridică automată.

MVP-ul este destinat demonstrației locale. Expunerea publică necesită evaluarea autentificării, autorizării, HTTPS, protecției infrastructurii și cerințelor legale aplicabile.

---

# 8. Împărțirea generală a responsabilităților

Ambele persoane vor lucra full-stack, utilizând o abordare Vertical Slice Development.

Fiecare persoană va implementa logica backend, accesul la baza de date, interfața frontend și testele pentru modulele proprii.

## 8.1. Persoana 1 - P1

Responsabilități principale:

- Event Collection.
- Tracking SDK.
- Session Management.
- Traffic Analytics.
- Referrer Analytics.
- Privacy Management.
- Website Integration.
- Website Management, opțional.

## 8.2. Persoana 2 - P2

Responsabilități principale:

- Demo Website.
- Custom Event Integration.
- Navigation Paths.
- Conversion Funnels.
- Real-Time Analytics.
- Custom Funnel Builder, opțional.
- Traffic Simulator, opțional.

## 8.3. Responsabilități comune

- Arhitectura.
- Contractele API.
- Schema bazei de date.
- Convențiile de programare.
- Designul comun.
- Docker Compose.
- Code review.
- Integrarea modulelor.
- Testarea end-to-end.
- Documentația finală.
- Prezentarea proiectului.

Owner-ul unui modul reprezintă persoana responsabilă de implementarea și întreținerea acestuia, nu singura persoană care are dreptul să modifice codul.

---

# 9. Milestone 0 - Foundation & Architecture

## Obiectiv

Pregătirea infrastructurii comune, astfel încât ambele persoane să poată dezvolta independent funcționalitățile proiectului.

## 9.1. Task-uri comune inițiale

### M0-C-01 - GitHub Repository Setup

**Responsabilitate:** comună.

Activități:

- Crearea repository-ului privat.
- Configurarea accesului colaboratorilor.
- Crearea branch-urilor main și develop.
- Stabilirea convențiilor pentru feature branches.
- Configurarea GitHub Issues și Milestones.
- Configurarea GitHub Project Board.
- Crearea fișierului .gitignore.
- Adăugarea documentației inițiale.

**Criteriu de acceptare:** ambele persoane pot clona repository-ul, crea branch-uri și publica modificări folosind conturile autorizate.

### M0-C-02 - Architecture & Contracts

**Responsabilitate:** comună.

Activități:

- Confirmarea stack-ului tehnologic.
- Confirmarea structurii repository-ului.
- Confirmarea schemei conceptuale a bazei de date.
- Confirmarea formatului evenimentelor.
- Confirmarea tipurilor de evenimente.
- Confirmarea endpoint-urilor.
- Confirmarea definițiilor statisticilor.
- Stabilirea regulilor de privacy.

Fișiere rezultate:

- `docs/architecture.md`
- `contracts/events.md`
- `contracts/openapi.yaml`
- `docs/decisions.md`

**Criteriu de acceptare:** contractele sunt documentate și aprobate de ambele persoane.

## 9.2. Persoana 1

### M0-P1-01 - Backend Initialization

**Branch:** `feature/backend-setup`

Activități:

- Inițializarea proiectului Node.js în backend/.
- Instalarea Express și TypeScript.
- Configurarea TypeScript.
- Configurarea scripturilor dev, build și start.
- Crearea fișierelor app.ts și server.ts.
- Configurarea middleware-urilor de bază.
- Configurarea gestionării erorilor.
- Implementarea GET /api/health.

**Rezultat:** backend-ul pornește local pe portul 3000, iar endpoint-ul health returnează HTTP 200.

### M0-P1-02 - Database Setup

**Branch:** `feature/database-setup`

**Dependențe:** M0-C-02, M0-P1-01.

Activități:

- Configurarea PostgreSQL.
- Instalarea și configurarea Prisma.
- Implementarea schemei Website, Session și Event.
- Crearea enum-ului pentru event types.
- Definirea relațiilor și indexurilor.
- Crearea migrării inițiale.
- Configurarea conexiunii la baza de date.
- Crearea website-ului demonstrativ prin seed.

**Rezultat:** backend-ul se poate conecta la PostgreSQL, iar tabelele și website-ul demo sunt create corect.

### M0-P1-03 - API Documentation Setup

**Branch:** `feature/api-documentation`

**Dependențe:** M0-P1-01.

Activități:

- Configurarea Swagger / OpenAPI.
- Documentarea endpoint-ului health.
- Definirea schemelor comune pentru răspunsuri.
- Pregătirea documentației pentru endpoint-urile viitoare.

**Rezultat:** Swagger este disponibil la /api/docs.

### M0-P1-04 - Backend Development Environment

**Branch:** `feature/backend-environment`

Activități:

- Configurarea ESLint și Prettier.
- Configurarea variabilelor de mediu.
- Crearea backend/.env.example.
- Configurarea Dockerfile pentru backend.
- Configurarea infrastructurii inițiale de testare.
- Documentarea comenzilor de pornire.

**Rezultat:** backend-ul poate fi pornit și testat pe calculatoarele ambelor persoane.

## 9.3. Persoana 2

### M0-P2-01 - Dashboard Initialization

**Branch:** `feature/dashboard-setup`

Activități:

- Inițializarea aplicației React, TypeScript și Vite.
- Instalarea React Router.
- Instalarea Recharts.
- Configurarea portului 5173.
- Crearea structurii features și shared.
- Configurarea variabilelor de mediu.
- Crearea unui client API comun.
- Configurarea ESLint și Prettier.

**Rezultat:** dashboard-ul pornește local și are structura necesară dezvoltării modulare.

### M0-P2-02 - Shared Dashboard Layout

**Branch:** `feature/dashboard-layout`

**Dependențe:** M0-P2-01.

Activități:

- Stabilirea designului comun împreună cu P1.
- Crearea sidebar-ului.
- Crearea header-ului.
- Configurarea rutelor.
- Crearea paginilor placeholder.
- Crearea componentelor reutilizabile pentru statistic cards, loading, error și empty states.
- Pregătirea unui filtru comun pentru perioadă.
- Stabilirea stilului graficelor și tabelelor.

**Rezultat:** toate paginile planificate sunt accesibile prin navigare și utilizează același layout.

### M0-P2-03 - Demo Website Initialization

**Branch:** `feature/demo-website-setup`

Activități:

- Inițializarea unei aplicații React separate.
- Configurarea portului 5174.
- Instalarea React Router.
- Crearea structurii de pagini.
- Crearea layout-ului magazinului.
- Pregătirea datelor statice pentru produse.

**Rezultat:** magazinul demonstrativ pornește independent de dashboard.

### M0-P2-04 - Frontend Development Environment

**Branch:** `feature/frontend-environment`

Activități:

- Configurarea Dockerfile-urilor pentru dashboard și demo website.
- Configurarea infrastructurii de testare frontend.
- Configurarea URL-ului backend prin variabile de mediu.
- Verificarea comunicării cu GET /api/health.
- Documentarea comenzilor de pornire.

**Rezultat:** ambele aplicații frontend pot fi pornite și dashboard-ul poate comunica cu backend-ul.

## 9.4. Task-uri comune de integrare

### M0-C-03 - Docker Compose Integration

Activități:

- Configurarea serviciilor PostgreSQL, backend, dashboard și demo website.
- Configurarea porturilor și volumelor.
- Configurarea variabilelor de mediu.
- Verificarea conectivității dintre servicii.
- Documentarea comenzilor Docker Compose.

### M0-C-04 - Shared Synthetic Data

Activități:

- Crearea unui set de sesiuni și evenimente fictive.
- Definirea traseelor de navigare.
- Definirea unor sesiuni care finalizează funnel-ul.
- Definirea unor sesiuni care abandonează la diferite etape.
- Documentarea rezultatelor statistice așteptate.

Aceste date vor permite dezvoltarea modulelor de analytics înainte de finalizarea Tracking SDK-ului.

### M0-C-05 - Foundation Integration Test

Ambele persoane vor verifica:

- Clonarea repository-ului.
- Pornirea componentelor.
- Conexiunea backend - database.
- Conexiunea dashboard - backend.
- Funcționarea Swagger.
- Disponibilitatea datelor sintetice.

**Deliverable:** v0.1 - Project Foundation.

**Milestone-ul este finalizat când:** ambele persoane pot porni aceeași infrastructură și pot începe dezvoltarea propriilor module.

---

# 10. Milestone 1 - Event Collection & Demo Website

## Obiectiv

Implementarea fluxului complet de generare, transmitere, validare și stocare a evenimentelor.

## 10.1. Persoana 1

### M1-P1-01 - Event Validation

**Branch:** `feature/event-validation`

**Dependențe:** M0-C-02, M0-P1-01.

Activități:

- Definirea tipurilor TypeScript pentru evenimente.
- Crearea schemei Zod.
- Validarea câmpurilor obligatorii.
- Validarea eventId și sessionId.
- Validarea eventType.
- Validarea timestamp-ului.
- Validarea lungimii și structurii rutelor.
- Respingerea câmpurilor suplimentare.
- Respingerea datelor sensibile.

**Rezultat:** backend-ul acceptă doar payload-uri conforme contractului.

### M1-P1-02 - Session Management Backend

**Branch:** `feature/session-management`

**Dependențe:** M0-P1-02, M1-P1-01.

Activități:

- Implementarea modulului sessions.
- Crearea sesiunilor la recepționarea primului eveniment.
- Asocierea sesiunilor cu website-ul.
- Salvarea referrer-ului inițial.
- Actualizarea lastActivityAt.
- Prevenirea asocierii aceleiași sesiuni cu alt website.
- Gestionarea evenimentelor primite pentru sesiuni existente.

**Rezultat:** evenimentele pot fi grupate corect în sesiuni temporare.

### M1-P1-03 - Event Collector API

**Branch:** `feature/event-collector`

**Dependențe:** M1-P1-01, M1-P1-02.

Activități:

- Implementarea modulului events.
- Implementarea POST /api/events.
- Integrarea validării Zod.
- Verificarea existenței website-ului.
- Crearea sau actualizarea sesiunii.
- Salvarea evenimentului prin Prisma.
- Prevenirea duplicatelor prin eventId.
- Utilizarea tranzacțiilor unde este necesar.
- Returnarea răspunsurilor standardizate.
- Documentarea endpoint-ului în Swagger.

**Rezultat:** un eveniment valid este salvat în baza de date și asociat sesiunii corecte.

**Testare:**

- Eveniment valid.
- Eveniment invalid.
- Website inexistent.
- Event type necunoscut.
- Eveniment duplicat.
- Payload cu date personale.

### M1-P1-04 - Tracking SDK Foundation

**Branch:** `feature/tracking-sdk`

**Dependențe:** M0-C-02, M1-P1-03 pentru integrarea finală.

Activități:

- Crearea scriptului tracker.js.
- Definirea mecanismului de inițializare.
- Citirea websiteId și API URL.
- Generarea UUID-urilor prin Web Crypto API.
- Salvarea identificatorului sesiunii în sessionStorage.
- Implementarea expirării după 30 de minute de inactivitate.
- Implementarea funcției de transmitere a evenimentelor.
- Gestionarea erorilor fără blocarea website-ului.

Interfață publică propusă:

```javascript
window.analytics.track("add_to_cart");
```

**Rezultat:** SDK-ul poate fi inițializat într-un website și poate trimite evenimente către backend.

### M1-P1-05 - Automatic Page View Tracking

**Branch:** `feature/page-view-tracking`

**Dependențe:** M1-P1-04.

Activități:

- Detectarea încărcării inițiale a paginii.
- Detectarea navigării SPA.
- Gestionarea schimbărilor prin History API.
- Detectarea navigării back/forward.
- Normalizarea rutelor.
- Prevenirea page views duplicate.
- Transmiterea automată a evenimentelor page_view.

**Rezultat:** navigarea prin magazin generează câte un page_view pentru fiecare navigare relevantă.

### M1-P1-06 - Referrer & Privacy Filtering

**Branch:** `feature/referrer-tracking`

**Dependențe:** M1-P1-04.

Activități:

- Citirea document.referrer.
- Extragerea hostname-ului.
- Eliminarea URL-ului complet.
- Ignorarea referrer-urilor interne.
- Păstrarea sursei inițiale a sesiunii.
- Eliminarea query parameters și fragments.
- Verificarea sanitizării și în backend.

**Rezultat:** sursa de trafic este disponibilă fără transmiterea URL-urilor complete.

### M1-P1-07 - SDK Distribution & Collection Tests

**Branch:** `feature/sdk-distribution`

Activități:

- Configurarea servirii tracker.js prin backend.
- Configurarea CORS pentru demo website.
- Testarea SDK-ului.
- Testarea sesiunilor.
- Testarea colectării evenimentelor.
- Documentarea modului de integrare.

Exemplu de integrare:

```html
<script
  defer
  src="http://localhost:3000/tracker.js"
  data-website-id="demo-store"
  data-api-url="http://localhost:3000/api/events">
</script>
```

**Rezultat:** P2 poate integra SDK-ul folosind scriptul documentat.

## 10.2. Persoana 2

### M1-P2-01 - Product Catalog

**Branch:** `feature/product-catalog`

**Dependențe:** M0-P2-03.

Activități:

- Definirea tipului Product.
- Crearea datelor statice pentru produse.
- Implementarea Home Page.
- Implementarea Products Page.
- Implementarea Product Details Page.
- Configurarea navigării între pagini.

**Rezultat:** vizitatorul poate accesa catalogul și paginile produselor.

### M1-P2-02 - Shopping Cart

**Branch:** `feature/shopping-cart`

**Dependențe:** M1-P2-01.

Activități:

- Definirea structurii CartItem.
- Implementarea gestionării coșului prin React Context.
- Adăugarea produselor.
- Eliminarea produselor.
- Modificarea cantităților.
- Calcularea totalului.
- Implementarea Cart Page.
- Tratarea coșului gol.

**Rezultat:** vizitatorul poate adăuga și elimina produse din coș.

### M1-P2-03 - Simulated Checkout

**Branch:** `feature/simulated-checkout`

**Dependențe:** M1-P2-02.

Activități:

- Implementarea Checkout Page.
- Afișarea sumarului comenzii.
- Implementarea unui buton de finalizare simulată.
- Implementarea Order Confirmation Page.
- Golirea coșului după finalizare.
- Prevenirea finalizării duplicate a aceleiași comenzi simulate.

Nu se vor solicita date personale sau informații de plată.

**Rezultat:** vizitatorul poate parcurge complet un proces de cumpărare simulat.

### M1-P2-04 - Mock Tracking Integration

**Branch:** `feature/mock-tracking`

**Dependențe:** M0-C-02.

Activități:

- Crearea unei funcții wrapper pentru tracking.
- Utilizarea temporară a unei implementări mock.
- Asocierea evenimentelor cu acțiunile utilizatorului.
- Verificarea tipurilor de evenimente generate.

Evenimentele vor fi declanșate astfel:

| Eveniment | Moment |
|---|---|
| product_view | După afișarea paginii unui produs |
| add_to_cart | După adăugarea reușită |
| remove_from_cart | După eliminarea reușită |
| checkout_started | La începerea checkout-ului |
| purchase | După finalizarea reușită a comenzii simulate |

Evenimentele page_view vor fi responsabilitatea SDK-ului, nu vor fi trimise separat din fiecare pagină.

**Rezultat:** magazinul generează evenimentele corecte chiar dacă SDK-ul nu este încă disponibil.

### M1-P2-05 - Real SDK Integration

**Branch:** `feature/tracker-integration`

**Dependențe:** M1-P2-04, M1-P1-07.

Activități:

- Integrarea scriptului tracker.js.
- Înlocuirea implementării mock.
- Conectarea funcției wrapper la SDK.
- Verificarea evenimentelor personalizate.
- Verificarea navigării SPA.
- Verificarea funcționării magazinului când backend-ul nu este disponibil.

**Rezultat:** acțiunile din magazin generează evenimente reale în baza de date.

### M1-P2-06 - Demo Website Testing

**Branch:** `test/demo-website`

Activități:

- Testarea navigării.
- Testarea catalogului.
- Testarea coșului.
- Testarea checkout-ului.
- Testarea evenimentelor personalizate.
- Verificarea evenimentelor duplicate.

**Rezultat:** magazinul oferă un flux demonstrativ stabil și predictibil.

## 10.3. Integrare comună

### M1-C-01 - Event Collection Integration

Scenarii de testare:

- Navigare Home -> Products -> Product Details.
- Adăugarea unui produs în coș.
- Eliminarea unui produs din coș.
- Finalizarea unei comenzi.
- Abandonarea checkout-ului.
- Deschiderea unei sesiuni noi.
- Trimiterea unui payload invalid.

Ambele persoane verifică evenimentele și sesiunile din PostgreSQL.

**Deliverable:** v0.2 - Working Event Collection.

**Milestone-ul este finalizat când:** toate acțiunile relevante generează evenimente corecte, validate și salvate în baza de date.

---

# 11. Milestone 2 - Traffic & Behavior Analytics

## Obiectiv

Transformarea evenimentelor colectate în statistici relevante și afișarea acestora în dashboard.

Ambele persoane pot utiliza datele sintetice create în M0-C-04, fără să aștepte finalizarea completă a Milestone-ului 1.

## 11.1. Persoana 1

### M2-P1-01 - Traffic Overview API

**Branch:** `feature/traffic-overview-api`

Activități:

- Implementarea modulului traffic.
- Validarea filtrelor websiteId, from și to.
- Calcularea numărului de page views.
- Calcularea numărului de sesiuni.
- Implementarea GET /api/analytics/overview.
- Documentarea endpoint-ului.
- Testarea calculelor.

Răspunsul va conține cel puțin:

```json
{
  "success": true,
  "data": {
    "pageViews": 1284,
    "sessions": 320
  }
}
```

**Rezultat:** API-ul returnează statisticile generale pentru perioada selectată.

### M2-P1-02 - Page Views Over Time API

**Branch:** `feature/pageviews-analytics`

Activități:

- Gruparea page views pe intervale temporale.
- Utilizarea agregării zilnice pentru intervalele obișnuite.
- Completarea intervalelor fără evenimente cu valoarea zero.
- Ordonarea cronologică a rezultatelor.
- Implementarea GET /api/analytics/pageviews.

**Rezultat:** API-ul returnează date potrivite pentru un grafic temporal.

### M2-P1-03 - Top Pages API

**Branch:** `feature/top-pages-analytics`

Activități:

- Gruparea evenimentelor page_view după path.
- Calcularea numărului de accesări.
- Ordonarea descrescătoare.
- Limitarea rezultatelor la cele mai accesate pagini.
- Implementarea GET /api/analytics/pages.

**Rezultat:** API-ul returnează paginile ordonate după popularitate.

### M2-P1-04 - Referrer Analytics API

**Branch:** `feature/referrer-analytics`

Activități:

- Gruparea sesiunilor după referrerDomain.
- Tratarea valorilor null.
- Calcularea numărului de sesiuni pentru fiecare sursă.
- Calcularea ponderilor.
- Implementarea GET /api/analytics/referrers.

**Rezultat:** API-ul returnează distribuția surselor de trafic.

### M2-P1-05 - Traffic Overview UI

**Branch:** `feature/traffic-dashboard`

**Dependențe:** M0-P2-02, M2-P1-01, M2-P1-02.

Activități:

- Implementarea clientului Traffic API.
- Crearea hook-urilor necesare.
- Afișarea statistic cards.
- Implementarea graficului temporal prin Recharts.
- Integrarea filtrului de perioadă.
- Gestionarea stărilor loading, error și empty.

**Rezultat:** pagina Traffic Overview afișează date reale din backend.

### M2-P1-06 - Top Pages & Traffic Sources UI

**Branch:** `feature/traffic-sources-ui`

**Dependențe:** M2-P1-03, M2-P1-04.

Activități:

- Implementarea paginii Top Pages.
- Crearea tabelului paginilor populare.
- Implementarea paginii Traffic Sources.
- Crearea graficului de distribuție a surselor.
- Integrarea filtrelor comune.
- Verificarea afișării datelor lipsă.

**Rezultat:** administratorul poate identifica paginile populare și sursele de trafic.

### M2-P1-07 - Traffic Analytics Testing

**Branch:** `test/traffic-analytics`

Activități:

- Testarea interogărilor.
- Testarea filtrelor temporale.
- Testarea intervalelor fără date.
- Testarea surselor de trafic.
- Compararea rezultatelor cu valorile așteptate din datele sintetice.
- Testarea componentelor frontend.

**Rezultat:** statisticile de trafic sunt corecte și verificate.

## 11.2. Persoana 2

### M2-P2-01 - Navigation Paths Algorithm

**Branch:** `feature/navigation-algorithm`

Activități:

- Implementarea modulului navigation.
- Selectarea sesiunilor relevante.
- Selectarea evenimentelor page_view.
- Ordonarea cronologică.
- Reconstruirea traseelor.
- Gruparea traseelor identice.
- Calcularea frecvențelor.
- Identificarea ultimei pagini observate.

Exemplu:

```text
Session A: / -> /products -> /cart
Session B: / -> /products -> /cart
Session C: / -> /products

Rezultat:

/ -> /products -> /cart : 2 sessions
/ -> /products          : 1 session
```

**Rezultat:** algoritmul reconstruiește și grupează corect traseele de navigare.

### M2-P2-02 - Navigation Paths API

**Branch:** `feature/navigation-paths-api`

**Dependențe:** M2-P2-01.

Activități:

- Implementarea GET /api/analytics/paths.
- Validarea filtrelor.
- Limitarea numărului de rezultate.
- Returnarea traseelor și frecvențelor.
- Documentarea endpoint-ului.

**Rezultat:** frontend-ul poate solicita traseele de navigare prin REST API.

### M2-P2-03 - Conversion Funnel Algorithm

**Branch:** `feature/funnel-algorithm`

Activități:

- Implementarea modulului funnels.
- Definirea funnel-ului implicit.
- Selectarea sesiunilor relevante.
- Ordonarea evenimentelor.
- Verificarea etapelor în ordinea stabilită.
- Numărarea sesiunilor care ating fiecare etapă.
- Calcularea ratelor de conversie.
- Calcularea ratelor de abandon.
- Tratarea evenimentelor repetate.
- Tratarea sesiunilor incomplete.

**Rezultat:** algoritmul calculează corect funnel-ul fără numărarea multiplă a aceleiași sesiuni.

### M2-P2-04 - Conversion Funnel API

**Branch:** `feature/conversion-funnel-api`

**Dependențe:** M2-P2-03.

Activități:

- Implementarea GET /api/analytics/funnel.
- Validarea filtrelor.
- Returnarea etapelor funnel-ului.
- Returnarea numărului de sesiuni pentru fiecare etapă.
- Returnarea ratelor de conversie și abandon.
- Documentarea endpoint-ului.

Exemplu de răspuns:

```json
{
  "success": true,
  "data": {
    "steps": [
      {"eventType": "page_view", "sessions": 100},
      {"eventType": "product_view", "sessions": 75},
      {"eventType": "add_to_cart", "sessions": 40},
      {"eventType": "checkout_started", "sessions": 20},
      {"eventType": "purchase", "sessions": 10}
    ],
    "conversionRate": 10
  }
}
```

**Rezultat:** frontend-ul poate solicita statisticile funnel-ului.

### M2-P2-05 - Navigation Paths UI

**Branch:** `feature/navigation-paths-ui`

**Dependențe:** M0-P2-02, M2-P2-02.

Activități:

- Implementarea clientului Navigation API.
- Crearea paginii Navigation Paths.
- Afișarea traseelor sub forma unor secvențe de pagini.
- Afișarea frecvențelor.
- Evidențierea ultimelor pagini observate.
- Integrarea filtrelor comune.
- Gestionarea stărilor loading, error și empty.

Pentru MVP nu este obligatorie implementarea unei diagrame Sankey complexe.

**Rezultat:** administratorul poate consulta traseele frecvente ale vizitatorilor.

### M2-P2-06 - Conversion Funnels UI

**Branch:** `feature/conversion-funnels-ui`

**Dependențe:** M2-P2-04.

Activități:

- Implementarea clientului Funnel API.
- Crearea paginii Conversion Funnels.
- Implementarea graficului funnel.
- Afișarea numărului de sesiuni pentru fiecare etapă.
- Afișarea ratelor de conversie.
- Afișarea ratelor de abandon.
- Integrarea filtrelor comune.

**Rezultat:** administratorul poate identifica etapele în care vizitatorii abandonează procesul.

### M2-P2-07 - Behavior Analytics Testing

**Branch:** `test/behavior-analytics`

Activități:

- Testarea reconstruirii traseelor.
- Testarea sesiunilor incomplete.
- Testarea evenimentelor repetate.
- Testarea etapelor parcurse în ordine greșită.
- Testarea sesiunilor care finalizează funnel-ul.
- Testarea perioadelor fără date.
- Testarea componentelor frontend.

**Rezultat:** algoritmii de analiză a comportamentului sunt verificați folosind scenarii cu rezultate cunoscute.

## 11.3. Integrare comună

### M2-C-01 - Analytics Integration

Activități:

- Integrarea paginilor în layout-ul comun.
- Verificarea filtrelor de perioadă.
- Verificarea consistenței definițiilor statisticilor.
- Compararea rezultatelor cu datele din PostgreSQL.
- Verificarea stilului comun.
- Testarea cu evenimente reale din magazin.

**Deliverable:** v0.3 - Functional Analytics Platform.

**Milestone-ul este finalizat când:** toate cele patru categorii obligatorii de analiză sunt disponibile în dashboard: page views, navigation paths, referrers și conversion funnels.

---

# 12. Milestone 3 - Privacy & Real-Time Analytics

## Obiectiv

Finalizarea mecanismelor de confidențialitate și actualizarea automată a statisticilor în timp real.

## 12.1. Persoana 1

### M3-P1-01 - Privacy Validation Review

**Branch:** `feature/privacy-hardening`

Activități:

- Revizuirea validării evenimentelor.
- Verificarea sanitizării rutelor.
- Verificarea referrer-urilor.
- Verificarea câmpurilor suplimentare.
- Verificarea limitelor de dimensiune.
- Verificarea comportamentului SDK-ului.
- Verificarea logurilor backend.
- Eliminarea eventualelor date sensibile.

**Rezultat:** sunt colectate și stocate exclusiv câmpurile permise.

### M3-P1-02 - Data Retention

**Branch:** `feature/data-retention`

Activități:

- Definirea variabilei DATA_RETENTION_DAYS.
- Implementarea mecanismului de ștergere a evenimentelor expirate.
- Eliminarea sesiunilor expirate care nu mai au evenimente relevante.
- Implementarea unei comenzi manuale de cleanup.
- Configurarea executării periodice a cleanup-ului.
- Testarea limitelor temporale.

**Rezultat:** datele nu sunt păstrate peste perioada de retenție configurată.

### M3-P1-03 - Collector Security

**Branch:** `feature/collector-security`

Activități:

- Configurarea rate limiting.
- Revizuirea CORS.
- Limitarea dimensiunii request-urilor.
- Verificarea websiteId.
- Standardizarea răspunsurilor de eroare.
- Prevenirea expunerii detaliilor interne.
- Verificarea configurărilor sensibile.

CORS și websiteId nu reprezintă mecanisme complete de autentificare a evenimentelor. Această limitare va fi documentată.

**Rezultat:** collector-ul dispune de protecții de bază adecvate demonstrației locale.

### M3-P1-04 - Privacy Status & Audit API

**Branch:** `feature/privacy-audit`

Activități:

- Implementarea GET /api/privacy/status.
- Returnarea configurației de retenție.
- Returnarea regulilor active de colectare.
- Implementarea unor contoare agregate pentru evenimente acceptate și respinse, dacă timpul permite.
- Implementarea GET /api/privacy/audit pentru contoarele disponibile.

Nu se vor salva payload-urile respinse.

**Rezultat:** configurația de privacy poate fi consultată prin API.

### M3-P1-05 - Privacy Center & Integration UI

**Branch:** `feature/privacy-center`

**Prioritate:** suplimentară, după finalizarea mecanismelor obligatorii.

Activități:

- Crearea paginii Privacy Center.
- Afișarea regulilor de colectare.
- Afișarea perioadei de retenție.
- Afișarea contoarelor disponibile.
- Crearea paginii Website Integration.
- Afișarea scriptului de integrare.
- Implementarea funcției de copiere a scriptului.
- Afișarea instrucțiunilor pentru integrarea SDK-ului.

**Rezultat:** administratorul poate înțelege regulile de privacy și poate consulta instrucțiunile de integrare.

### M3-P1-06 - Live Traffic Dashboard Integration

**Branch:** `feature/live-traffic-dashboard`

**Dependențe:** M3-P2-04.

Activități:

- Integrarea mecanismului SSE comun în paginile Traffic Overview, Top Pages și Traffic Sources.
- Actualizarea datelor la notificările relevante.
- Evitarea request-urilor excesive.
- Respectarea filtrelor selectate.
- Verificarea reconectării.

**Rezultat:** paginile dezvoltate de P1 se actualizează automat.

### M3-P1-07 - Privacy & Security Testing

**Branch:** `test/privacy-security`

Activități:

- Testarea payload-urilor cu date personale.
- Testarea câmpurilor suplimentare.
- Testarea rutelor cu query parameters.
- Testarea referrer-urilor complete.
- Testarea expirării sesiunilor.
- Testarea retenției.
- Verificarea bazei de date și a logurilor.
- Testarea limitării request-urilor.

**Rezultat:** regulile de confidențialitate sunt verificate prin teste concrete.

## 12.2. Persoana 2

### M3-P2-01 - SSE Backend

**Branch:** `feature/sse-backend`

Activități:

- Implementarea modulului realtime.
- Implementarea GET /api/analytics/live.
- Configurarea header-elor SSE.
- Gestionarea conexiunilor active.
- Implementarea notificărilor analytics_updated.
- Implementarea heartbeat-urilor.
- Eliminarea conexiunilor închise.
- Filtrarea notificărilor după websiteId.

**Rezultat:** dashboard-ul poate menține o conexiune SSE cu backend-ul.

### M3-P2-02 - Event Collector Integration

**Branch:** `feature/event-realtime-integration`

**Dependențe:** M1-P1-03, M3-P2-01.

Activități:

- Definirea unei interfețe comune pentru notificarea evenimentelor salvate.
- Integrarea acesteia cu modulul events, în colaborare cu P1.
- Emiterea notificării doar după salvarea reușită.
- Prevenirea notificărilor pentru evenimente invalide sau duplicate.
- Verificarea separării responsabilităților.

P2 nu va modifica independent logica internă a collector-ului fără coordonarea cu P1.

**Rezultat:** fiecare eveniment nou salvat generează o notificare SSE.

### M3-P2-03 - Real-Time Statistics API

**Branch:** `feature/realtime-statistics`

Activități:

- Calcularea sesiunilor active în ultimele 5 minute.
- Calcularea evenimentelor recente.
- Gruparea evenimentelor pe minute.
- Selectarea unui număr limitat de evenimente recente.
- Eliminarea identificatorilor de sesiune din datele afișate în Live Activity.
- Implementarea GET /api/analytics/realtime.

**Rezultat:** backend-ul furnizează statisticile necesare paginii Live Activity.

### M3-P2-04 - Shared SSE Frontend Client

**Branch:** `feature/sse-client`

**Dependențe:** M3-P2-01.

Activități:

- Implementarea conexiunii prin EventSource.
- Crearea unui hook sau context reutilizabil.
- Gestionarea stărilor connecting, connected și disconnected.
- Gestionarea reconectării.
- Închiderea conexiunii la demontarea componentei.
- Implementarea mecanismului comun de notificare.
- Documentarea modului de utilizare pentru P1.

Fișierele vor fi plasate în dashboard/src/shared.

**Rezultat:** ambele persoane pot utiliza același mecanism SSE pentru actualizarea paginilor proprii.

### M3-P2-05 - Live Activity UI

**Branch:** `feature/live-activity-ui`

**Dependențe:** M3-P2-03, M3-P2-04.

Activități:

- Implementarea paginii Live Activity.
- Afișarea sesiunilor active recent.
- Afișarea evenimentelor recente.
- Afișarea graficului temporal.
- Afișarea statusului conexiunii.
- Actualizarea automată a statisticilor.
- Actualizarea periodică a ferestrei temporale, inclusiv când nu sosesc evenimente noi.

**Rezultat:** administratorul poate observa activitatea website-ului în timp real.

### M3-P2-06 - Live Behavior Dashboard Integration

**Branch:** `feature/live-behavior-dashboard`

**Dependențe:** M3-P2-04.

Activități:

- Integrarea mecanismului SSE în Navigation Paths.
- Integrarea mecanismului SSE în Conversion Funnels.
- Actualizarea statisticilor după evenimente noi.
- Gruparea notificărilor succesive.
- Verificarea filtrelor.

**Rezultat:** statisticile de comportament se actualizează automat.

### M3-P2-07 - Real-Time Testing

**Branch:** `test/realtime-analytics`

Activități:

- Testarea conexiunilor SSE.
- Testarea mai multor dashboard-uri conectate.
- Testarea reconectării.
- Testarea închiderii conexiunilor.
- Testarea notificărilor după salvare.
- Testarea evenimentelor invalide.
- Verificarea actualizării statisticilor.
- Verificarea expirării ferestrei de activitate.

**Rezultat:** mecanismul de actualizare live funcționează stabil.

## 12.3. Integrare comună

### M3-C-01 - Complete MVP Integration

Activități:

- Pornirea magazinului și dashboard-ului.
- Generarea evenimentelor reale.
- Verificarea actualizării tuturor statisticilor.
- Verificarea mecanismelor de privacy.
- Verificarea sesiunilor.
- Verificarea comportamentului la întreruperea conexiunii.
- Corectarea erorilor de integrare.

**Deliverable:** v1.0 - Complete MVP.

**Milestone-ul este finalizat când:** toate cerințele obligatorii ale proiectului sunt funcționale, inclusiv colectarea minimală a datelor și actualizarea statisticilor în timp real.

---

# 13. Milestone 4 - Website Management & Extensions

Acest milestone este opțional. Nu va fi început înainte de stabilizarea MVP-ului.

## 13.1. Persoana 1

### M4-P1-01 - Website Management API

Activități:

- Implementarea modulului websites.
- Implementarea GET /api/websites.
- Implementarea POST /api/websites.
- Validarea domeniilor.
- Generarea identificatorilor website-urilor.
- Gestionarea erorilor.
- Verificarea separării statisticilor după website.

**Rezultat:** platforma poate înregistra mai multe website-uri într-un context local, cu un singur administrator.

### M4-P1-02 - Website Management UI

Activități:

- Crearea paginii Website Management.
- Afișarea website-urilor înregistrate.
- Implementarea formularului de adăugare.
- Generarea scriptului de integrare.
- Implementarea selectorului de website.
- Integrarea selectorului în paginile de analytics.

**Rezultat:** administratorul poate selecta website-ul pentru care dorește să consulte statisticile.

### M4-P1-03 - Statistics Export

Activități:

- Definirea formatului CSV.
- Exportarea statisticilor agregate.
- Respectarea filtrelor.
- Excluderea identificatorilor de sesiune și a evenimentelor brute.
- Implementarea butonului de export.

**Rezultat:** administratorul poate descărca statistici agregate.

## 13.2. Persoana 2

### M4-P2-01 - Custom Funnels Backend

Activități:

- Definirea entității Funnel.
- Definirea etapelor ordonate.
- Coordonarea migrării bazei de date cu P1.
- Implementarea API-urilor pentru configurarea funnel-urilor.
- Adaptarea algoritmului existent.

**Rezultat:** backend-ul poate calcula funnel-uri configurabile.

### M4-P2-02 - Custom Funnel Builder

Activități:

- Implementarea interfeței de configurare.
- Selectarea tipurilor de evenimente.
- Stabilirea ordinii etapelor.
- Salvarea configurațiilor.
- Afișarea rezultatelor.

**Rezultat:** administratorul poate defini propriile procese de conversie.

### M4-P2-03 - Traffic Simulator

Activități:

- Generarea unor sesiuni sintetice.
- Generarea unor trasee diferite.
- Simularea abandonului.
- Simularea conversiilor.
- Configurarea numărului de sesiuni și a frecvenței.
- Utilizarea unui website demonstrativ separat pentru datele simulate, dacă există suport multiwebsite.

**Rezultat:** platforma poate fi demonstrată și testată fără navigarea manuală repetitivă.

## 13.3. Responsabilități comune

### M4-C-01 - Authentication & Authorization Decision

Dacă platforma va permite mai multor proprietari independenți să utilizeze aplicația, autentificarea, autorizarea și izolarea datelor devin obligatorii pentru această extindere.

Acestea vor necesita o etapă de proiectare separată, înainte de implementare.

Nu vom prezenta suportul pentru mai multe website-uri ca suport multi-tenant securizat dacă aceste mecanisme lipsesc.

### M4-C-02 - Extensions Integration

- Testarea funcționalităților suplimentare.
- Verificarea compatibilității cu MVP-ul.
- Actualizarea documentației.
- Verificarea impactului asupra privacy.

**Deliverable:** v1.1 - Extended Analytics Platform.

---

# 14. Milestone 5 - Testing & Final Delivery

## Obiectiv

Stabilizarea aplicației și pregătirea proiectului pentru predare și prezentare.

## 14.1. Persoana 1

### M5-P1-01 - Backend & SDK Final Testing

- Testarea Event Collector.
- Testarea Session Management.
- Testarea Tracking SDK.
- Testarea Traffic Analytics.
- Testarea Privacy Management.
- Corectarea erorilor identificate.

### M5-P1-02 - Technical Documentation

- Documentarea Tracking SDK.
- Documentarea integrării într-un website.
- Documentarea bazei de date.
- Documentarea endpoint-urilor proprii.
- Documentarea regulilor de privacy.
- Documentarea limitărilor tehnice.

### M5-P1-03 - Traffic & Privacy UI Review

- Verificarea paginilor proprii.
- Verificarea afișării statisticilor.
- Verificarea filtrelor.
- Verificarea responsive design.
- Verificarea stărilor loading, error și empty.

## 14.2. Persoana 2

### M5-P2-01 - Behavior & Realtime Final Testing

- Testarea Demo Website.
- Testarea Navigation Paths.
- Testarea Conversion Funnels.
- Testarea SSE.
- Testarea Live Activity.
- Corectarea erorilor identificate.

### M5-P2-02 - Technical Documentation

- Documentarea algoritmului Navigation Paths.
- Documentarea algoritmului Conversion Funnels.
- Documentarea mecanismului SSE.
- Documentarea endpoint-urilor proprii.
- Documentarea magazinului demonstrativ.

### M5-P2-03 - Behavior & Realtime UI Review

- Verificarea paginilor proprii.
- Verificarea graficelor.
- Verificarea filtrelor.
- Verificarea responsive design.
- Verificarea statusului conexiunii live.

## 14.3. Responsabilități comune

### M5-C-01 - End-to-End Testing

Scenarii obligatorii:

1. Accesarea website-ului.
2. Navigarea între pagini.
3. Vizualizarea unui produs.
4. Adăugarea unui produs în coș.
5. Abandonarea checkout-ului.
6. Finalizarea unei comenzi simulate.
7. Verificarea page views.
8. Verificarea sesiunilor.
9. Verificarea traseelor.
10. Verificarea funnel-ului.
11. Verificarea surselor de trafic.
12. Verificarea actualizării live.
13. Verificarea protecției datelor.

### M5-C-02 - Installation & Reproducibility

- Clonarea proiectului într-un folder nou.
- Configurarea variabilelor de mediu.
- Pornirea aplicației conform README.
- Aplicarea migrărilor.
- Generarea datelor demonstrative.
- Verificarea funcționării tuturor componentelor.

### M5-C-03 - Final Documentation

- Finalizarea README.md.
- Actualizarea documentației arhitecturale.
- Actualizarea contractelor API.
- Actualizarea PROJECT_MASTER_PLAN.md.
- Actualizarea PROJECT_STATUS.md.
- Documentarea limitărilor și funcționalităților neimplementate.

### M5-C-04 - Presentation & Demo

Pregătirea prezentării:

- Problema identificată.
- Soluția propusă.
- Publicul țintă.
- Arhitectura.
- Tehnologiile.
- Tracking SDK.
- Colectarea datelor.
- Dashboard.
- Conversion Funnels.
- Real-Time Analytics.
- Privacy-First.
- Împărțirea contribuțiilor.

Scenariul demonstrativ:

- Se deschide magazinul online.
- Se deschide dashboard-ul.
- Se navighează prin magazin.
- Se adaugă produse în coș.
- Se finalizează o comandă simulată.
- Se observă modificarea statisticilor.
- Se prezintă funnel-ul și traseele.
- Se demonstrează respingerea unui eveniment invalid.

### M5-C-05 - Final Release

- Integrarea modificărilor în develop.
- Verificarea versiunii integrate.
- Crearea Pull Request-ului develop -> main.
- Crearea tag-ului final.
- Închiderea task-urilor finalizate.

**Deliverable:** versiunea finală a proiectului.

---

# 15. Roadmap și dependențe

## 15.1. Ordinea milestone-urilor

| Milestone | P1 | P2 |
|---|---|---|
| M0 | Backend, DB, API setup | Frontend, layout, demo setup |
| M1 | SDK, collector, sessions | Demo store, custom events |
| M2 | Traffic, referrers | Navigation, funnels |
| M3 | Privacy, retention | SSE, live analytics |
| M4 | Website management | Custom funnels, simulator |
| M5 | Testare și documentare | Testare și documentare |

## 15.2. Dependențe importante

| Task / Componentă | Depinde de |
|---|---|
| Event Collector | Database Setup și Event Validation |
| Session Management | Database Schema |
| Tracking SDK | Event Contract |
| Integrarea SDK | Tracking SDK și Demo Website |
| Traffic Analytics | Database Schema și date sintetice sau reale |
| Navigation Paths | Event Contract și Database Schema |
| Conversion Funnels | Event Types și Database Schema |
| Analytics UI | Contractele API și layout-ul comun |
| SSE Backend | Event Collector pentru integrarea finală |
| SSE Frontend | Contractul SSE |
| Live Traffic UI | Shared SSE Client |
| Live Behavior UI | Shared SSE Client |
| Custom Funnels | Funnel Algorithm |
| Website Management | MVP funcțional |

## 15.3. Evitarea blocajelor

P2 poate implementa magazinul utilizând un tracker mock înainte ca P1 să finalizeze SDK-ul.

Ambele persoane pot implementa algoritmii de analytics utilizând datele sintetice, fără să aștepte finalizarea colectării evenimentelor.

P1 poate implementa Traffic UI folosind răspunsuri API mock, dacă endpoint-urile nu sunt finalizate.

P2 poate implementa Navigation UI și Funnel UI folosind răspunsuri mock.

P2 poate implementa infrastructura SSE independent, utilizând notificări sintetice, înainte de conectarea la Event Collector.

Mock-urile trebuie înlocuite și testate înainte ca task-ul de integrare să fie considerat finalizat.

---

# 16. GitHub Workflow

## 16.1. Branch-uri permanente

- main - versiunea stabilă.
- develop - versiunea comună de dezvoltare.

## 16.2. Branch-uri temporare

Fiecare task sau grup de task-uri strâns legate va avea un feature branch.

Exemple:

```text
feature/backend-setup
feature/event-collector
feature/tracking-sdk
feature/demo-website
feature/traffic-overview-api
feature/navigation-paths-api
feature/conversion-funnel-api
feature/sse-backend
feature/privacy-center
```

Nu vom utiliza branch-uri permanente asociate persoanelor.

## 16.3. Workflow pentru fiecare task

Înainte de începerea task-ului:

```bash
git switch develop
git pull --ff-only origin develop
git switch -c feature/task-name
```

Pe parcursul implementării:

```bash
git status
git add .
git commit -m "feat: implement task functionality"
git push -u origin feature/task-name
```

Înainte de integrare:

```bash
git fetch origin
git merge origin/develop
```

Se rezolvă eventualele conflicte, se testează aplicația și se publică modificările.

Ulterior:

1. Se creează Pull Request către develop.
2. Se adaugă identificatorul task-ului.
3. Cealaltă persoană verifică modificările.
4. Se rezolvă observațiile.
5. Se realizează merge.
6. Se șterge branch-ul temporar.
7. Se actualizează statusul task-ului.

La finalul fiecărui milestone se testează develop și se integrează în main.

## 16.4. Convenții pentru commit-uri

- feat: funcționalitate nouă.
- fix: corectarea unei erori.
- docs: documentație.
- test: teste.
- refactor: restructurare.
- chore: configurări.
- style: formatare.

Exemplu:

```text
feat(events): implement event collection endpoint
test(funnels): verify ordered conversion stages
docs(sdk): add website integration instructions
```

## 16.5. Lucrul de pe mai multe conturi

Toate conturile GitHub autorizate vor utiliza același repository.

Branch-urile nu sunt asociate unui anumit cont.

Înainte de schimbarea calculatorului:

- Commit.
- Push.

La reluarea lucrului:

- Fetch.
- Switch pe branch-ul relevant.
- Pull.

Identitatea Git și autentificarea GitHub trebuie configurate corect pentru fiecare calculator.

Utilizarea conturilor și dispozitivelor personale este permisă doar dacă respectă politica academiei și a organizației.

---

# 17. Convenții de dezvoltare

## 17.1. Cod

- Codul, comentariile tehnice și numele fișierelor vor fi în limba engleză.
- Variabilele și funcțiile vor utiliza camelCase.
- Componentele React și tipurile vor utiliza PascalCase.
- Constantele de configurare vor utiliza UPPER_SNAKE_CASE.
- Endpoint-urile vor utiliza lowercase și kebab-case unde este necesar.
- Se va evita utilizarea nejustificată a tipului any.
- Nu se vor introduce valori de configurare sensibile direct în cod.
- Nu se vor instala biblioteci suplimentare fără o nevoie clară.

## 17.2. Backend

- Controller-ele nu vor conține algoritmi complecși.
- Logica de business va fi implementată în services.
- Accesul la baza de date va fi separat acolo unde este util.
- Datele primite din exterior vor fi validate.
- Erorile vor fi gestionate centralizat.
- Endpoint-urile vor fi documentate.

## 17.3. Frontend

- Componente React funcționale.
- Separarea apelurilor API de componentele vizuale.
- Reutilizarea componentelor comune.
- Gestionarea explicită a stărilor loading, error și empty.
- Evitarea duplicării logicii.
- Utilizarea unui design consistent.

## 17.4. Fișiere comune

Modificările următoarelor fișiere trebuie coordonate:

- schema.prisma.
- app.ts.
- App.tsx.
- docker-compose.yml.
- Contractele API.
- Tipurile comune.
- Layout-ul dashboard-ului.
- Configurările de mediu.
- Clientul API comun.
- Componentele reutilizabile.

Migrările bazei de date vor fi realizate coordonat, pentru a evita istorice incompatibile.

---

# 18. Definition of Done

Un task este considerat finalizat atunci când:

- Funcționalitatea descrisă este implementată.
- Codul respectă arhitectura stabilită.
- Contractele comune sunt respectate.
- Codul compilează fără erori.
- Funcționalitatea a fost testată.
- Testele relevante trec.
- Nu sunt introduse date sensibile.
- Nu sunt afectate funcționalitățile existente.
- Documentația relevantă este actualizată.
- Modificările sunt publicate pe GitHub.
- Pull Request-ul este verificat de cealaltă persoană.
- Modificările sunt integrate în develop.
- Statusul task-ului este actualizat.

Un task care funcționează doar local, dar nu este integrat, va fi considerat In Review sau Ready for Integration, nu Done.

---

# 19. Monitorizarea progresului

Vom utiliza GitHub Issues și GitHub Projects.

Statusuri:

- Backlog.
- To Do.
- In Progress.
- Blocked.
- In Review.
- Done.

Fiecare Issue va conține:

- Identificatorul task-ului.
- Titlul.
- Responsabilul.
- Milestone-ul.
- Descrierea.
- Dependențele.
- Criteriile de acceptare.
- Branch-ul asociat.

În plus, vom menține fișierul `docs/PROJECT_STATUS.md`.

Structura recomandată:

```markdown
# Project Status

## Current Milestone
M0 - Foundation & Architecture

## Completed Tasks
- ...

## In Progress
- ...

## Blocked Tasks
- ...

## Current Technical Decisions
- ...

## Changes to Initial Plan
- ...

## Next Tasks
- P1: ...
- P2: ...
```

Acest fișier trebuie actualizat pe parcursul dezvoltării.

PROJECT_MASTER_PLAN.md descrie ce intenționăm să implementăm.

PROJECT_STATUS.md descrie ce a fost implementat efectiv.

Dacă apar diferențe între planul inițial și implementare, acestea vor fi documentate și aprobate de ambele persoane.

---

# 20. Rezultatul final așteptat

O platformă funcțională de web analytics, independentă de website-ul demonstrativ, care permite:

- Integrarea unui Tracking SDK într-un website.
- Colectarea minimală a evenimentelor.
- Gestionarea sesiunilor temporare.
- Analiza traficului.
- Analiza surselor de trafic.
- Reconstruirea traseelor de navigare.
- Analiza conversion funnels.
- Identificarea etapelor de abandon.
- Actualizarea statisticilor în timp real.
- Aplicarea și verificarea regulilor de confidențialitate.

Ambele persoane vor dobândi experiență în dezvoltarea full-stack, proiectarea arhitecturii software, lucrul cu baze de date, dezvoltarea REST API-urilor, procesarea datelor, comunicarea în timp real, testarea aplicațiilor și colaborarea într-un repository comun.