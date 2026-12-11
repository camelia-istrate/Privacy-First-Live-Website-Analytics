# Analytics Dashboard

## Local development

Use Node.js 24.15 or later in the 24.x LTS series. Run these commands from `dashboard/` in PowerShell:

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Open `http://localhost:5173`. Set `VITE_API_BASE_URL` in `.env.local` to
the backend origin. The default is `http://localhost:3000`.

The dashboard checks `GET /api/health` when it opens and shows the API
connection state in the header. The backend must allow browser requests from
`http://localhost:5173`. Start the [backend](../backend/README.md) on port
`3000` to verify that the header shows **API connected**. The browser uses
`localhost:3000` even when the dashboard runs in a container.

## Podman development image

Start the Podman machine. From the repository root, build and run the dashboard container:

```powershell
podman build -t privacy-first-dashboard ./dashboard
podman run --rm -p 5173:5173 --env-file .\dashboard\.env.local localhost/privacy-first-dashboard
```

The `.env.local` file is created by copying `.env.example` as shown above.

## Live analytics subscriptions

Use the shared `useAnalyticsStream` hook from `src/shared/useAnalyticsStream.ts` in a dashboard component. Load the initial data through REST, then use the callback to request fresh data on an update or after reconnection.

```tsx
const status = useAnalyticsStream(websiteId, () => {
  void refreshStatistics()
})
```

The callback receives `analytics_updated` or `reconnected` if the consumer needs to distinguish them. The hook returns `connecting`, `connected`, or `disconnected`. The browser handles reconnection. The hook closes the stream on unmount or when the site changes. A change to the callback alone keeps the existing connection open.

## Checks

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```
