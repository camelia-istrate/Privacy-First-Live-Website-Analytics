# Analytics Dashboard

## Local development

Run these commands from `dashboard/` in PowerShell:

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Open `http://localhost:5173`. Set `VITE_API_BASE_URL` in `.env.local` to
the backend origin. The default is `http://localhost:3000`.

The dashboard checks `GET /api/health` when it opens and shows the API
connection state in the header. The backend must allow browser requests from
`http://localhost:5173`.

## Docker development image

From the repository root, build and run the dashboard container:

```powershell
docker build -t privacy-first-dashboard ./dashboard
docker run --rm -p 5173:5173 --env-file .\dashboard\.env.local privacy-first-dashboard
```

The `.env.local` file is created by copying `.env.example` as shown above.

## Checks

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```
