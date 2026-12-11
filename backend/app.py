"""AI KE JUGAADU API.

Run locally:
    .venv\\Scripts\\python -m uvicorn backend.app:app --reload --port 8000

The same process can also serve the production build: `npm run build` writes
`dist/`, and this app mounts it at `/` when present.
"""

from __future__ import annotations

import os
import time
from collections import deque
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from . import notify, pricing, storage
from .models import (
    HealthResponse,
    LeadReceipt,
    LeadRequest,
    QuoteRequest,
    QuoteResponse,
)

VERSION = "1.0.0"
DEFAULT_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
]

app = FastAPI(
    title="AI KE JUGAADU API",
    description="Scope pricing and enquiry intake for the AI KE JUGAADU studio site.",
    version=VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.environ.get("AKJ_ORIGINS", ",".join(DEFAULT_ORIGINS)).split(",") if o.strip()],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "X-Admin-Token"],
)

# --- naive in-memory rate limiting (single process) ----------------------
_WINDOW_SECONDS = 600
_MAX_POSTS = 5
_hits: dict[str, deque[float]] = {}


def _client_key(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def rate_limit(request: Request) -> None:
    key = _client_key(request)
    now = time.monotonic()
    bucket = _hits.setdefault(key, deque())
    while bucket and now - bucket[0] > _WINDOW_SECONDS:
        bucket.popleft()
    if len(bucket) >= _MAX_POSTS:
        retry = int(_WINDOW_SECONDS - (now - bucket[0]))
        raise HTTPException(
            status_code=429,
            detail=f"Too many enquiries from this connection. Try again in {retry}s or email us directly.",
        )
    bucket.append(now)


def admin_guard(request: Request) -> None:
    expected = os.environ.get("AKJ_ADMIN_TOKEN", "").strip()
    if not expected:
        raise HTTPException(status_code=404, detail="Not found")
    supplied = request.headers.get("x-admin-token", "").strip()
    if supplied != expected:
        raise HTTPException(status_code=401, detail="Invalid admin token")


# --- routes --------------------------------------------------------------
@app.get("/api/health", response_model=HealthResponse, tags=["system"])
def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        service="ai-ke-jugaadu-api",
        version=VERSION,
        lead_store=str(storage.LEADS_FILE),
        notifications=notify.configured(),
    )


@app.get("/api/services", tags=["pricing"])
def services() -> dict:
    """Catalogue used to render the estimator, so frontend and Python agree."""
    return {
        "currency": pricing.Currency,
        "timelines": [
            {"id": "relaxed", "name": "Flexible", "weeks_factor": pricing.TIMELINE_WEEK_FACTORS["relaxed"]},
            {"id": "standard", "name": "Standard", "weeks_factor": pricing.TIMELINE_WEEK_FACTORS["standard"]},
            {"id": "express", "name": "Express", "weeks_factor": pricing.TIMELINE_WEEK_FACTORS["express"]},
        ],
        "services": [s.as_dict() for s in pricing.SERVICES],
        "add_ons": [a.as_dict() for a in pricing.ADD_ONS],
    }


@app.post("/api/quote", response_model=QuoteResponse, tags=["pricing"])
def quote(payload: QuoteRequest) -> QuoteResponse:
    try:
        result = pricing.build_quote(
            service_ids=payload.services,
            pages=payload.pages,
            timeline=payload.timeline,
            add_on_ids=payload.add_ons,
        )
    except pricing.QuoteError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return QuoteResponse(**result.as_dict())


@app.post(
    "/api/leads",
    response_model=LeadReceipt,
    status_code=201,
    tags=["leads"],
    dependencies=[Depends(rate_limit)],
)
def create_lead(payload: LeadRequest, request: Request, response: Response) -> LeadReceipt:
    if payload.website:
        # Honeypot tripped: pretend success so the bot moves on.
        return LeadReceipt(
            id="ignored",
            received_at=storage._now(),
            message="Thanks - we'll be in touch.",
        )

    record = {
        "name": payload.name,
        "email": payload.email,
        "company": payload.company,
        "phone": payload.phone,
        "budget": payload.budget,
        "message": payload.message,
        "services": payload.services,
        "quote_total": payload.quote_total,
        "source": "website-contact",
        "user_agent": request.headers.get("user-agent", "")[:300],
        "referer": request.headers.get("referer", "")[:300],
    }

    lead_id, received_at = storage.save_lead(record)
    notify.notify_lead({**record, "id": lead_id, "received_at": received_at})
    response.headers["Location"] = f"/api/leads/{lead_id}"
    return LeadReceipt(
        id=lead_id,
        received_at=received_at,
        message="Enquiry received. Prince, Guri or Raman will reply within one business day.",
    )


@app.get("/api/leads", tags=["leads"], dependencies=[Depends(admin_guard)])
def list_leads(limit: int = 50) -> dict:
    limit = max(1, min(500, limit))
    return {"leads": storage.read_leads(limit=limit)}


@app.get("/api/leads/summary", tags=["leads"], dependencies=[Depends(admin_guard)])
def lead_summary() -> dict:
    return storage.summarise()


@app.exception_handler(pricing.QuoteError)
def quote_error_handler(_: Request, exc: pricing.QuoteError) -> JSONResponse:
    return JSONResponse(status_code=422, content={"detail": str(exc)})


# --- static site (production build) --------------------------------------
_DIST = Path(__file__).resolve().parent.parent / "dist"
_INDEX = _DIST / "index.html"

if _INDEX.exists():
    app.mount("/", StaticFiles(directory=str(_DIST), html=True), name="site")
else:

    @app.get("/", include_in_schema=False)
    def dev_root() -> dict:
        return {
            "service": "AI KE JUGAADU API",
            "docs": "/docs",
            "hint": "Frontend runs on Vite (http://localhost:5173). Run `npm run build` to serve the site from this process.",
        }
