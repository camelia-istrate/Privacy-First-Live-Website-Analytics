# Backend

Backendul folosește Node.js, Express, TypeScript, Prisma și PostgreSQL.

## Rute API disponibile

| Metodă | Rută | Descriere |
|---|---|---|
| GET | `http://localhost:3000/api/health` | Verifică dacă backendul răspunde |
| GET | `http://localhost:3000/api/docs` | Deschide interfața Swagger |
| POST | `http://localhost:3000/api/events` | Validează și salvează un eveniment de tracking |

Specificația OpenAPI folosită de Swagger este în `backend/src/docs/openapi.ts`.

În prezent, specificația documentează ruta health. Rutele noi trebuie adăugate în acel fișier pentru a apărea în Swagger.

## Cerințe

- Node.js 24.15 sau o versiune mai nouă din seria 24.x LTS, pentru dezvoltare locală
- npm
- Podman Desktop, cu o mașină Podman pornită și un furnizor Compose configurat conform [README-ului principal](../README.md#12-getting-started)

În PowerShell, folosește `npm.cmd` în loc de `npm`, dacă PowerShell blochează scriptul `npm.ps1`.

## Pornire locală pentru dezvoltare

### 1. Pornește PostgreSQL

Din rădăcina repository-ului:

```powershell
podman compose up -d postgres
```

Verifică dacă containerul rulează:

```powershell
podman compose ps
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

Aceste comenzi pornesc backendul într-un container și îl conectează la PostgreSQL-ul pornit cu `podman compose`.
Aplică migrațiile și seed-ul din pașii de mai sus dacă pornești cu o bază nouă.

### 1. Pornește PostgreSQL

Din rădăcina repository-ului:

```powershell
podman compose up -d postgres
```

### 2. Construiește imaginea

Tot din rădăcina repository-ului:

```powershell
podman build -t privacy-analytics-backend -f backend/Dockerfile backend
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
