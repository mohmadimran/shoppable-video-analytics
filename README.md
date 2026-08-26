# Shoppable Video Analytics Dashboard

Full-stack dashboard for shoppable video engagement: a Node.js/Express API with SQLite, and a React frontend (CSS Modules, no Tailwind).

## Prerequisites

- Node.js 22 or later (the API uses Node’s built-in `node:sqlite` module)
- npm 9 or later

## Project structure

```
backend/   Express API + SQLite
frontend/  React (Vite) dashboard
```

## Run the backend

```bash
cd backend
npm install
npm start
```

The API listens on [http://localhost:3001](http://localhost:3001). On first start it creates `backend/data/analytics.db` and seeds sample products, videos, and events.

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/events` | Ingest an engagement event |
| `GET` | `/api/analytics/videos` | Paginated video analytics |

**Ingest event**

```json
POST /api/events
{ "videoId": 1, "eventType": "view" }
```

`eventType` must be one of `view`, `click`, `add_to_cart`.

**List analytics** (query: `page`, `limit`)

```bash
curl "http://localhost:3001/api/analytics/videos?page=1&limit=10"
```

## Run the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api` to the backend, so keep the API running.

## Development

```bash
cd backend && npm run dev   # nodemon
cd frontend && npm run dev
```
