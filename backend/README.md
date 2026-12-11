# AI KE JUGAADU — Python service

FastAPI powers two things on the site:

- **Scope estimator** — `POST /api/quote` prices a project from the Python
  catalogue in `pricing.py`.
- **Enquiry intake** — `POST /api/leads` validates and stores submissions.

## Run

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.app:app --reload --port 8000
```

Or through npm:

```powershell
npm run api      # Python only, port 8000
npm run dev:all  # FastAPI + Vite together
```

The Vite dev server proxies `/api` to `http://127.0.0.1:8000`, so the
frontend code always calls same-origin `/api/...`.

## Endpoints

| Method | Path                | Purpose                                        |
| ------ | ------------------- | ---------------------------------------------- |
| GET    | `/api/health`       | Liveness + version                             |
| GET    | `/api/services`     | Service and add-on catalogue                   |
| POST   | `/api/quote`        | Price a scope                                  |
| POST   | `/api/leads`        | Store an enquiry (rate limited, honeypot)      |
| GET    | `/api/leads`        | Recent leads — needs `X-Admin-Token`           |
| GET    | `/api/leads/summary`| Counts per service — needs `X-Admin-Token`      |

Interactive docs: <http://127.0.0.1:8000/docs>

### Quote example

```powershell
$body = @{ services = @("uiux","web"); pages = 6; timeline = "standard"; add_ons = @("motion") } | ConvertTo-Json
Invoke-RestMethod http://127.0.0.1:8000/api/quote -Method Post -ContentType application/json -Body $body
```

## Configuration

| Variable         | Default                | Notes                                      |
| ---------------- | ---------------------- | ------------------------------------------ |
| `AKJ_ORIGINS`    | localhost:5173/8000    | Comma-separated CORS origins               |
| `AKJ_DATA_DIR`   | `backend/data`         | Where `leads.jsonl` is written             |
| `AKJ_ADMIN_TOKEN`| *(unset)*              | Enables the read endpoints when set        |
| `AKJ_API_URL`    | `http://127.0.0.1:8000`| Vite proxy target                          |
| `AKJ_API_PORT`   | `8000`                 | Port used by `npm run api` / `dev:all`     |

## Leads

Appended to `backend/data/leads.jsonl` (git-ignored), one JSON object per line:

```python
import pandas as pd
df = pd.read_json("backend/data/leads.jsonl", lines=True)
```

## Production

`npm run build` writes `dist/`. When `dist/index.html` exists the FastAPI app
mounts it at `/`, so one process serves both the site and the API:

```powershell
npm run build
.\.venv\Scripts\python.exe -m uvicorn backend.app:app --host 0.0.0.0 --port 8000
```
