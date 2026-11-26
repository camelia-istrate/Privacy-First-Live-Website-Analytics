# Privacy-First Live Website Analytics
### Dava.X Academy - Project Proposal & Implementation Plan

## 1. Descrierea proiectului

### 1.1. Problema identificată

Afacerile mici au nevoie să înțeleagă modul în care vizitatorii interacționează cu website-urile lor pentru a îmbunătăți experiența utilizatorilor și a crește rata de conversie. Cu toate acestea, platformele tradiționale de web analytics pot fi dificil de configurat, prea complexe în raport cu nevoile acestor afaceri și pot colecta mai multe date despre vizitatori decât este necesar.

De exemplu, proprietarul unui magazin online poate avea mulți vizitatori, dar puține comenzi, fără să știe în ce etapă a procesului de cumpărare aceștia abandonează website-ul.

### 1.2. Soluția propusă

Propunem dezvoltarea unei platforme **Privacy-First Live Website Analytics**, care oferă o alternativă simplificată la platformele tradiționale de analytics, concentrându-se pe trei aspecte principale: simplitate, confidențialitate și monitorizare în timp real.

Platforma va permite:

- Monitorizarea traficului și a accesărilor paginilor.
- Identificarea surselor de trafic (referrers).
- Analizarea traseelor de navigare (navigation paths).
- Identificarea etapelor de abandon și a ratelor de conversie (conversion funnels).
- Vizualizarea statisticilor în timp real.

Soluția va utiliza un script JavaScript reutilizabil, integrabil în website-uri existente, un backend pentru colectarea și procesarea evenimentelor, o bază de date și un dashboard interactiv.

Colectarea datelor se va realiza fără stocarea adreselor IP, a datelor personale de identificare sau utilizarea identificatorilor permanenți ai vizitatorilor.

### 1.3. Demonstrarea soluției

Pentru testarea și prezentarea platformei, vom dezvolta un magazin online fictiv. Pe măsură ce vizitatorii navighează, vizualizează produse, adaugă produse în coș sau finalizează comenzi simulate, statisticile din dashboard se vor actualiza automat.

**Obiectivul proiectului este de a permite proprietarilor de website-uri să înțeleagă ce fac vizitatorii, fără a fi necesar să știe cine sunt aceștia.**

## 2. Funcționalitățile principale

### 2.1. Page Views & Traffic Analytics

Monitorizarea traficului general al website-ului:

- Numărul total de accesări ale paginilor.
- Numărul de sesiuni de navigare.
- Cele mai accesate pagini.
- Evoluția traficului în funcție de timp.
- Filtrarea statisticilor după perioadă.

### 2.2. Navigation Paths

Analizarea traseelor parcurse de vizitatori în cadrul website-ului.

De exemplu:

- Home → Products → Product Details → Cart
- Home → Products → Exit
- Products → Cart → Checkout → Order Confirmation

Prin această funcționalitate, administratorul poate identifica traseele frecvente și paginile după care vizitatorii tind să părăsească website-ul.

### 2.3. Referrers

Identificarea surselor din care provin vizitatorii:

- Motoare de căutare.
- Rețele sociale.
- Alte website-uri.
- Trafic direct sau fără sursă disponibilă.

Din motive de confidențialitate, vom colecta doar domeniul de proveniență, nu URL-ul complet.

### 2.4. Conversion Funnels

Analizarea etapelor prin care trec vizitatorii până la realizarea unei acțiuni dorite, precum finalizarea unei comenzi.

Un exemplu de conversion funnel pentru un magazin online:

| Etapă | Număr de sesiuni |
|---|---:|
| Website Visit | 1000 |
| Product View | 750 |
| Add to Cart | 400 |
| Checkout | 200 |
| Purchase | 100 |

În acest exemplu, rata generală de conversie este de 10%.

Platforma va permite identificarea etapelor în care vizitatorii abandonează procesul, oferind informații utile pentru îmbunătățirea website-ului.

### 2.5. Real-Time Analytics

Statisticile vor fi actualizate automat, fără ca administratorul să fie nevoit să reîncarce pagina.

Dashboard-ul va afișa:

- Numărul de sesiuni active recent.
- Evenimentele generate recent.
- Evoluția traficului în timp real.
- Actualizarea automată a statisticilor și graficelor.

### 2.6. Privacy-First Data Collection

Platforma nu va urmări identificarea persoanelor care accesează website-ul.

Nu vom colecta sau stoca:

- Nume, adrese de email sau numere de telefon.
- Date introduse în formulare.
- Adrese IP în baza de date sau în logurile de analytics.
- Identificatori permanenți ai vizitatorilor.
- Browser fingerprints.
- Parametri sensibili din URL-uri.

Pentru reconstruirea traseelor de navigare vom utiliza identificatori aleatorii și temporari de sesiune, fără urmărirea persistentă a vizitatorilor între sesiuni.

Acești identificatori pot reprezenta date pseudonimizate, motiv pentru care vom limita durata lor de viață și perioada de retenție a evenimentelor.

## 3. Arhitectura aplicației

Proiectul va fi format din patru componente software principale și o bază de date comună.

### 3.1. Demo Website

Vom dezvolta un magazin online fictiv, utilizat pentru testarea și demonstrarea platformei de analytics.

Acesta va conține:

- Home Page
- Products Page
- Product Details Page
- Shopping Cart
- Checkout
- Order Confirmation

Magazinul nu va necesita plăți reale, conturi de clienți sau un sistem complex de gestiune a produselor. Scopul său este să genereze evenimente și scenarii realiste de navigare.

Website-ul demonstrativ nu reprezintă produsul principal, ci un exemplu de website care utilizează platforma noastră.

### 3.2. Tracking SDK

Vom dezvolta un script JavaScript reutilizabil, care poate fi integrat într-un website pentru a monitoriza activitatea vizitatorilor.

Scriptul va fi responsabil de:

- Detectarea accesării paginilor.
- Generarea și gestionarea sesiunilor temporare.
- Identificarea domeniului de proveniență.
- Colectarea evenimentelor personalizate.
- Filtrarea informațiilor sensibile.
- Trimiterea evenimentelor către backend.

Evenimentele principale vor fi:

- `page_view`
- `product_view`
- `add_to_cart`
- `remove_from_cart`
- `checkout_started`
- `purchase`

Tracking SDK-ul va fi independent de magazinul demonstrativ, astfel încât să poată fi integrat și în alte website-uri.

### 3.3. Backend & Analytics Engine

Backend-ul va reprezenta componenta responsabilă de colectarea, validarea, stocarea și procesarea datelor.

Acesta va include:

- REST API pentru colectarea evenimentelor.
- Validarea și sanitizarea datelor primite.
- Gestionarea sesiunilor.
- Comunicarea cu baza de date.
- Calcularea statisticilor de trafic.
- Reconstruirea traseelor de navigare.
- Calcularea conversion funnels.
- Comunicarea în timp real cu dashboard-ul.
- Gestionarea politicilor de retenție a datelor.

Vom utiliza o arhitectură de tip **Modular Monolith**, în care backend-ul reprezintă o singură aplicație, dar este organizat intern în module independente, fiecare având responsabilități bine definite.

Nu este necesară utilizarea unei arhitecturi bazate pe microservicii pentru dimensiunea acestui proiect.

### 3.4. Analytics Dashboard

Dashboard-ul va reprezenta interfața prin care administratorul website-ului poate consulta statisticile colectate.

Acesta va fi organizat în următoarele secțiuni:

| Secțiune | Conținut |
|---|---|
| Traffic Overview | Statistici generale și evoluția traficului |
| Top Pages | Cele mai accesate pagini |
| Traffic Sources | Sursele de trafic |
| Navigation Paths | Traseele vizitatorilor |
| Conversion Funnels | Conversii și rate de abandon |
| Live Activity | Activitatea recentă în timp real |
| Privacy Center | Informații despre protecția datelor |
| Website Integration | Instrucțiuni pentru integrarea scriptului |

### 3.5. Database

Vom utiliza o bază de date relațională, având inițial trei entități principale:

- **Websites** - website-urile monitorizate.
- **Sessions** - sesiunile temporare de navigare.
- **Events** - evenimentele generate în cadrul sesiunilor.

Statisticile vor fi calculate pe baza evenimentelor stocate, utilizând interogări SQL și algoritmi de agregare a datelor.

## 4. Cum va funcționa aplicația?

Fluxul general al aplicației va fi următorul:

1. Un vizitator accesează magazinul online.
2. Tracking SDK-ul detectează accesarea unei pagini sau realizarea unei acțiuni.
3. Scriptul generează un eveniment care conține doar informațiile necesare analizei.
4. Evenimentul este trimis către backend printr-un REST API.
5. Backend-ul validează și filtrează datele primite.
6. Evenimentul este salvat în PostgreSQL.
7. Analytics Engine calculează statisticile pe baza datelor colectate.
8. Backend-ul notifică dashboard-ul despre existența unor date noi.
9. Dashboard-ul actualizează automat statisticile și graficele.

Astfel, administratorul poate urmări activitatea website-ului aproape instantaneu.

## 5. Tehnologiile utilizate

### 5.1. Frontend

| Tehnologie | Scop |
|---|---|
| React | Dezvoltarea dashboard-ului și a magazinului demonstrativ |
| TypeScript | Tipizarea datelor și reducerea erorilor de implementare |
| Vite | Configurarea și rularea aplicațiilor frontend |
| React Router | Navigarea între pagini |
| Recharts | Realizarea graficelor și vizualizarea statisticilor |
| CSS | Stilizarea interfețelor |
| Fetch API | Comunicarea cu backend-ul |

### 5.2. Backend

| Tehnologie | Scop |
|---|---|
| Node.js | Mediul de execuție pentru backend |
| Express.js | Dezvoltarea REST API-urilor |
| TypeScript | Tipizarea și organizarea codului |
| Prisma ORM | Comunicarea cu baza de date și gestionarea migrărilor |
| Zod | Validarea datelor primite prin API |
| Swagger / OpenAPI | Documentarea și testarea endpoint-urilor |

### 5.3. Database

| Tehnologie | Scop |
|---|---|
| PostgreSQL | Stocarea website-urilor, sesiunilor și evenimentelor |
| SQL | Interogarea, agregarea și analiza datelor |

### 5.4. Tracking & Real-Time Communication

| Tehnologie | Scop |
|---|---|
| Vanilla JavaScript | Dezvoltarea unui Tracking SDK independent de framework |
| Session Storage | Gestionarea identificatorilor temporari de sesiune |
| Web Crypto API | Generarea identificatorilor aleatorii |
| Server-Sent Events (SSE) | Transmiterea actualizărilor de la backend către dashboard |
| EventSource API | Recepționarea actualizărilor SSE în frontend |

Am ales SSE în locul WebSockets deoarece, în cazul nostru, comunicarea în timp real este predominant unidirecțională: backend-ul notifică dashboard-ul atunci când apar date noi.

### 5.5. Testing & Development Tools

| Tehnologie | Scop |
|---|---|
| Git | Versionarea codului |
| GitHub | Repository comun și colaborare |
| GitHub Issues | Organizarea task-urilor |
| GitHub Projects | Monitorizarea progresului |
| Docker | Containerizarea aplicațiilor |
| Docker Compose | Pornirea și configurarea componentelor |
| Vitest | Teste unitare |
| Supertest | Testarea REST API-urilor |
| React Testing Library | Testarea componentelor React |
| Playwright | Testarea end-to-end a aplicației |

## 6. Împărțirea responsabilităților

Nu vom împărți proiectul strict în frontend și backend, deoarece ne dorim ca ambele persoane să dobândească experiență full-stack.

Vom utiliza o abordare de tip **Vertical Slice Development**, în care fiecare persoană este responsabilă de anumite funcționalități complete, de la procesarea și stocarea datelor până la afișarea acestora în interfață.

### Persoana 1 - Event Collection, Traffic Analytics & Privacy

**Modulul 1 - Event Collection**

- Dezvoltarea Tracking SDK-ului.
- Implementarea Event Collector API.
- Gestionarea sesiunilor temporare.
- Salvarea evenimentelor în baza de date.
- Validarea datelor primite.
- Implementarea interfeței pentru verificarea integrării SDK-ului.
- Testarea colectării evenimentelor.

**Modulul 2 - Traffic Analytics**

- Implementarea API-urilor pentru statisticile de trafic.
- Calcularea numărului de page views și sesiuni.
- Identificarea celor mai accesate pagini.
- Analizarea surselor de trafic.
- Implementarea filtrelor după perioadă.
- Dezvoltarea paginii Traffic Overview.
- Realizarea graficelor și tabelelor aferente.
- Testarea statisticilor.

**Modulul 3 - Privacy Management**

- Sanitizarea datelor și a URL-urilor.
- Respingerea câmpurilor nepermise.
- Implementarea politicii de retenție.
- Verificarea datelor și logurilor aplicației.
- Implementarea unor statistici agregate privind evenimentele respinse.
- Dezvoltarea paginii Privacy Center.
- Testarea mecanismelor de protecție a datelor.

### Persoana 2 - Demo Website, Behavior Analytics & Real-Time Analytics

**Modulul 4 - Demo Website**

- Dezvoltarea magazinului online demonstrativ.
- Implementarea catalogului de produse.
- Implementarea coșului de cumpărături.
- Implementarea procesului simulat de checkout.
- Integrarea Tracking SDK-ului.
- Generarea evenimentelor personalizate.
- Testarea fluxurilor de navigare.

**Modulul 5 - Behavior Analytics**

- Implementarea API-urilor pentru analiza comportamentului.
- Reconstruirea traseelor de navigare.
- Identificarea celor mai frecvente trasee.
- Implementarea algoritmului pentru conversion funnels.
- Calcularea ratelor de conversie și abandon.
- Dezvoltarea paginii Navigation Paths.
- Dezvoltarea paginii Conversion Funnels.
- Realizarea vizualizărilor aferente.
- Testarea algoritmilor de analiză.

**Modulul 6 - Real-Time Analytics**

- Implementarea serverului SSE.
- Notificarea dashboard-ului după salvarea evenimentelor.
- Calcularea numărului de sesiuni active recent.
- Implementarea API-urilor pentru statisticile live.
- Implementarea clientului SSE.
- Dezvoltarea paginii Live Activity.
- Implementarea mecanismului comun de actualizare automată a dashboard-ului.
- Testarea conexiunilor și reconectărilor.

### Responsabilități comune

- Stabilirea arhitecturii aplicației.
- Proiectarea bazei de date.
- Definirea contractelor API.
- Definirea structurii și tipurilor de evenimente.
- Stabilirea designului dashboard-ului.
- Dezvoltarea componentelor reutilizabile.
- Configurarea Docker Compose.
- Integrarea modulelor.
- Code review.
- Testarea end-to-end.
- Documentația și prezentarea finală.

Fiecare persoană va fi responsabilă atât de backend-ul, cât și de frontend-ul propriilor module.

## 7. Organizarea pe milestone-uri

### Milestone 0 - Foundation & Architecture

**Obiectiv:** pregătirea infrastructurii comune.

| Persoana 1 | Persoana 2 |
|---|---|
| Inițializare backend | Inițializare dashboard |
| Configurare PostgreSQL și Prisma | Inițializare Demo Website |
| Configurare Swagger | Configurare React Router |
| Configurare backend Docker | Layout comun și componente UI |

Împreună vom defini schema bazei de date, contractele API, structura evenimentelor, regulile de confidențialitate și configurarea Docker Compose.

**Rezultat:** ambele persoane pot clona și porni proiectul local, iar frontend-ul poate comunica cu backend-ul.

### Milestone 1 - Event Collection & Demo Website

**Obiectiv:** colectarea primelor evenimente reale.

| Persoana 1 | Persoana 2 |
|---|---|
| Tracking SDK | Dezvoltarea magazinului |
| Event Collector API | Catalog de produse |
| Session Management | Shopping Cart |
| Database Persistence | Checkout |
| Event Validation | Integrarea SDK-ului |
| Privacy Filtering | Custom Events |

**Rezultat:** navigarea prin magazin generează evenimente care sunt validate și salvate în PostgreSQL.

### Milestone 2 - Traffic & Behavior Analytics

**Obiectiv:** implementarea statisticilor și a dashboard-ului.

| Persoana 1 | Persoana 2 |
|---|---|
| Traffic Analytics API | Behavior Analytics API |
| Page Views | Navigation Paths |
| Session Statistics | Conversion Funnels |
| Referrers | Conversion & Abandonment Rates |
| Traffic Overview UI | Behavior Analytics UI |
| Traffic Charts | Funnel & Path Visualization |

**Rezultat:** dashboard-ul afișează toate categoriile principale de statistici, utilizând date reale colectate din magazinul demonstrativ.

### Milestone 3 - Privacy & Real-Time Analytics

**Obiectiv:** finalizarea funcționalităților obligatorii.

| Persoana 1 | Persoana 2 |
|---|---|
| Consolidarea protecției datelor | SSE Server |
| Data Retention | SSE Client |
| Privacy Audit API | Active Sessions API |
| Privacy Center UI | Live Activity UI |
| Privacy Testing | Real-Time Testing |
| Actualizarea live a propriilor pagini | Mecanism comun de actualizare live |

**Rezultat:** statisticile se actualizează automat, iar mecanismele de confidențialitate sunt implementate și verificate.

La finalul acestui milestone vom avea un MVP (Minimum Viable Product) care acoperă cerințele principale ale proiectului.

### Milestone 4 - Website Management & Extensions (opțional)

**Obiectiv:** extinderea platformei, în funcție de timpul disponibil.

| Persoana 1 | Persoana 2 |
|---|---|
| Website Management API | Custom Funnels API |
| Website Management UI | Custom Funnel Builder |
| Generarea scriptului de integrare | Traffic Simulator |
| Separarea statisticilor pe website | Configurarea etapelor de conversie |

**Rezultat:** platforma devine mai flexibilă și poate fi utilizată pentru monitorizarea mai multor website-uri.

Dacă vom permite accesul mai multor proprietari, va fi necesară și implementarea autentificării, autorizării și izolării datelor acestora.

### Milestone 5 - Testing & Final Delivery

**Obiectiv:** pregătirea proiectului pentru predare.

Fiecare persoană va testa și documenta modulele proprii, iar împreună vom realiza:

- Testarea end-to-end.
- Verificarea integrării tuturor modulelor.
- Corectarea erorilor.
- Verificarea securității și confidențialității.
- Finalizarea README-ului.
- Documentarea arhitecturii.
- Pregătirea prezentării.
- Pregătirea scenariului demonstrativ.

## 8. Organizarea repository-ului GitHub

Vom utiliza un singur repository privat, organizat sub forma unui monorepo.

Structura propusă:

```
privacy-first-analytics/
├── backend/
│   └── src/
│       ├── modules/
│       │   ├── events/
│       │   ├── sessions/
│       │   ├── traffic/
│       │   ├── privacy/
│       │   ├── navigation/
│       │   ├── funnels/
│       │   └── realtime/
│       ├── shared/
│       └── config/
├── dashboard/
│   └── src/
│       ├── features/
│       │   ├── traffic/
│       │   ├── privacy/
│       │   ├── integration/
│       │   ├── navigation/
│       │   ├── funnels/
│       │   └── realtime/
│       └── shared/
├── demo-website/
├── tracking-sdk/
├── contracts/
├── docs/
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

Vom utiliza o organizare modulară, feature-based, pentru a putea lucra simultan în frontend și backend, fără a modifica frecvent aceleași fișiere.

### Strategia de branching

Vom avea două branch-uri permanente:

- `main` - versiunea stabilă a aplicației.
- `develop` - branch-ul comun de dezvoltare și integrare.

Pentru fiecare funcționalitate vom crea un branch temporar, pornind din `develop`.

Exemple:

- `feature/event-collection`
- `feature/demo-website`
- `feature/tracking-sdk`
- `feature/traffic-analytics`
- `feature/navigation-paths`
- `feature/conversion-funnels`
- `feature/privacy-management`
- `feature/realtime-analytics`

După finalizarea unei funcționalități, vom crea un Pull Request către `develop`, iar cealaltă persoană va verifica modificările înainte de merge.

La finalul fiecărui milestone, după testarea versiunii integrate, vom actualiza branch-ul `main`.

Vom putea utiliza același repository și aceleași branch-uri de pe conturile de muncă și cele personale, cu condiția ca accesul să fie autorizat de politica academiei.

## 9. Cum vom evita blocajele și conflictele?

Pentru a putea lucra cât mai independent, vom respecta următoarele principii:

- Definirea contractelor API înainte de implementarea funcționalităților.
- Utilizarea datelor mock în frontend până când API-urile sunt disponibile.
- Utilizarea unor date sintetice în baza de date pentru dezvoltarea algoritmilor de analiză, independent de finalizarea Tracking SDK-ului.
- Stabilirea unei structuri comune pentru evenimente.
- Utilizarea acelorași componente UI și convenții de design.
- Coordonarea modificărilor asupra fișierelor comune și a migrărilor bazei de date.
- Realizarea unor commit-uri mici și clare.
- Integrarea progresivă a funcționalităților.
- Testarea comună la finalul fiecărui milestone.

Vom utiliza GitHub Issues pentru definirea task-urilor, GitHub Milestones pentru organizarea etapelor și GitHub Projects pentru monitorizarea progresului.

## 10. Funcționalități suplimentare

În cazul în care finalizăm cerințele principale și mai avem timp disponibil, putem implementa:

- Monitorizarea mai multor website-uri.
- Configurarea unor conversion funnels personalizate.
- Exportarea statisticilor în format CSV.
- Generarea de trafic sintetic pentru demonstrații.
- Compararea performanței website-urilor.
- Detectarea creșterilor neobișnuite de trafic.
- Autentificarea administratorilor.
- Configurarea politicilor de retenție.

Aceste funcționalități nu vor avea prioritate înaintea finalizării MVP-ului.

## 11. Rezultatul final

La finalul proiectului ne propunem să avem o platformă funcțională de web analytics, independentă de website-ul demonstrativ, care permite colectarea și analiza evenimentelor în timp real, respectând principiile de minimizare și protecție a datelor.

În cadrul prezentării vom putea deschide simultan magazinul online și dashboard-ul de analytics. Pe măsură ce navigăm prin magazin, adăugăm produse în coș sau finalizăm comenzi simulate, statisticile din dashboard se vor actualiza automat.

Proiectul ne va permite amândurora să dobândim experiență în:

- Full-Stack Development
- Software Architecture
- REST API Development
- Database Design
- Data Analytics
- Real-Time Communication
- Data Visualization
- Privacy & Security
- Software Testing
- Containerization
- Git & Team Collaboration