"""Lead persistence.

Leads are appended to a newline-delimited JSON file so the studio can read
them with any tool (`pandas.read_json(lines=True)`, `jq`, grep) without a
database running. Each record is flushed and fsynced so a crash cannot lose
an enquiry that already returned 201.
"""

from __future__ import annotations

import json
import os
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path

_LOCK = threading.Lock()

DATA_DIR = Path(os.environ.get("AKJ_DATA_DIR", Path(__file__).parent / "data"))
LEADS_FILE = DATA_DIR / "leads.jsonl"


def ensure_store() -> Path:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    LEADS_FILE.touch(exist_ok=True)
    return LEADS_FILE


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def save_lead(record: dict) -> tuple[str, str]:
    """Append one lead. Returns (id, iso_timestamp)."""
    lead_id = uuid.uuid4().hex[:12]
    received_at = _now()
    payload = {"id": lead_id, "received_at": received_at, **record}

    path = ensure_store()
    line = json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n"

    with _LOCK, path.open("a", encoding="utf-8", newline="\n") as handle:
        handle.write(line)
        handle.flush()
        os.fsync(handle.fileno())

    return lead_id, received_at


def read_leads(limit: int = 50) -> list[dict]:
    path = ensure_store()
    with _LOCK:
        rows = [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    return rows[-limit:][::-1]


def summarise() -> dict:
    rows = read_leads(limit=10_000)
    by_service: dict[str, int] = {}
    for row in rows:
        for service in row.get("services", []):
            by_service[service] = by_service.get(service, 0) + 1
    return {
        "total": len(rows),
        "by_service": dict(sorted(by_service.items(), key=lambda kv: -kv[1])),
        "latest": rows[0]["received_at"] if rows else None,
    }
