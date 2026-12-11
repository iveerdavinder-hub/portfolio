# AI KE JUGAADU — Python service

FastAPI handles the site's enquiry intake:

- **`POST /api/leads`** — validates, rate limits and stores submissions, and
  notifies the team by email and/or Telegram when configured.
- **`POST /api/quote`** — prices a scope from the catalogue in `pricing.py`.
  Kept for future use; the page no longer calls it.

The published site lives on GitHub Pages (static), so it calls this service on
Render cross-origin. Locally, Vite proxies `/api` to this process.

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

Interactive docs: <http://127.0.0.1:8000/docs>

## Endpoints

| Method | Path                 | Purpose                                       |
| ------ | -------------------- | --------------------------------------------- |
| GET    | `/api/health`        | Liveness, version, storage path, notifications |
| GET    | `/api/services`      | Service and add-on catalogue                  |
| POST   | `/api/quote`         | Price a scope                                 |
| POST   | `/api/leads`         | Store an enquiry (rate limited, honeypot)     |
| GET    | `/api/leads`         | Recent leads — needs `X-Admin-Token`          |
| GET    | `/api/leads/summary` | Counts per service — needs `X-Admin-Token`    |

## Deploy on Render

`render.yaml` in the repo root defines the service:

| Setting      | Value                                                |
| ------------ | ---------------------------------------------------- |
| Name         | `ai-ke-jugaadu-api`                                  |
| Region       | Singapore                                            |
| Plan         | Free                                                 |
| Build        | `pip install -r backend/requirements.txt`            |
| Start        | `uvicorn backend.app:app --host 0.0.0.0 --port $PORT`|
| Health check | `/api/health`                                        |

1. Render dashboard → **New → Blueprint** → pick the `portfolio` repo → Apply.
2. Fill the secret env vars (`sync: false`) when prompted:

   | Variable                 | Needed for                        |
   | ------------------------ | --------------------------------- |
   | `AKJ_ADMIN_TOKEN`        | `GET /api/leads` read endpoints   |
   | `AKJ_RESEND_API_KEY`     | email notifications               |
   | `AKJ_NOTIFY_TO`          | recipient address                 |
   | `AKJ_NOTIFY_FROM`        | verified Resend sender            |
   | `AKJ_TELEGRAM_BOT_TOKEN` | Telegram notifications            |
   | `AKJ_CHAT_ID`            | Telegram chat id                  |

3. Copy the service URL into `index.html`:

   ```js
   window.AKJ_API_BASE = /\.github\.io$/.test(location.hostname)
     ? "https://YOUR-SERVICE.onrender.com"
     : "";
   ```

   Render appends a random suffix if the name is taken, so use the URL shown
   on the service page rather than assuming `ai-ke-jugaadu-api.onrender.com`.
4. `npm run deploy` to republish the page with the new URL.

The free plan sleeps after ~15 minutes without traffic; the next enquiry
waits for a cold start (30–60 s) while the form shows "Sending…". Its disk is
also ephemeral, so **leads.jsonl resets on every deploy or restart** — that is
why notification delivery is worth configuring. `GET /api/health` reports the
active channels under `notifications`.

## Configuration

| Variable                 | Default                  | Notes                                    |
| ------------------------ | ------------------------ | ---------------------------------------- |
| `AKJ_ORIGINS`            | localhost:5173/8000      | Comma-separated CORS origins             |
| `AKJ_DATA_DIR`           | `backend/data`           | Where `leads.jsonl` is written           |
| `AKJ_ADMIN_TOKEN`        | *(unset)*                | Enables read endpoints when set          |
| `AKJ_RESEND_API_KEY`     | *(unset)*                | Resend API key for email notifications   |
| `AKJ_NOTIFY_TO`          | *(unset)*                | Email recipient                          |
| `AKJ_NOTIFY_FROM`        | `onboarding@resend.dev`  | Must be a verified Resend sender         |
| `AKJ_TELEGRAM_BOT_TOKEN` | *(unset)*                | Bot token from @BotFather                |
| `AKJ_CHAT_ID`            | *(unset)*                | Target chat or group id                  |
| `AKJ_API_URL`            | `http://127.0.0.1:8000`  | Vite proxy target                        |
| `AKJ_API_PORT`           | `8000`                   | Port used by `npm run api` / `dev:all`   |

## Leads

Appended to `backend/data/leads.jsonl` (git-ignored), one JSON object per line:

```python
import pandas as pd
df = pd.read_json("backend/data/leads.jsonl", lines=True)
```

Notification runs after the write, on a background thread, and never changes
the response — a broken mail provider still yields `201`.

## Production build served by FastAPI

`npm run build` writes `dist/`. When `dist/index.html` exists the app mounts it
at `/`, so one process can serve both the site and the API:

```powershell
npm run build
.\.venv\Scripts\python.exe -m uvicorn backend.app:app --host 0.0.0.0 --port 8000
```
