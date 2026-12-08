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

## Checks

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd run build
```