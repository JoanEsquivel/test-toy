# Test-Toy

A testing practice application with a FastAPI backend and React frontend.

## Prerequisites

- **Python 3.12+** with [uv](https://docs.astral.sh/uv/)
- **Node.js 18+** with npm

## Quick Start (both servers)

```bash
npm run dev
```

This starts both servers concurrently:
- Frontend: http://localhost:5173
- Backend: http://localhost:8000

## Running Separately

### Backend

```bash
cd backend
uv sync
uv run fastapi dev app/main.py
```

Runs on http://localhost:8000. Health check at http://localhost:8000/api/v1/health/

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on http://localhost:5173. Proxies API calls to the backend via `VITE_API_BASE_URL`.

## Communication

The frontend connects to the backend via CORS. Default config:
- Frontend origin: `http://localhost:5173` (allowed in backend CORS settings)
- API base URL: `http://localhost:8000` (set via `VITE_API_BASE_URL` in `frontend/.env`)

Copy `.env.example` → `.env` in both `backend/` and `frontend/` to customize.

## Testing

```bash
# Backend
cd backend && uv run pytest -v

# Frontend
cd frontend && npx vitest run
```

## Linting

```bash
# Backend
cd backend && uv run ruff check .

# Frontend
cd frontend && npm run lint
```
