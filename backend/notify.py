"""Best-effort delivery of a new enquiry to a human.

Render's free plan has an ephemeral disk, so `leads.jsonl` does not survive a
redeploy or an idle spin-down. Posting a copy to an inbox or a chat means an
enquiry never exists only on that disk.

Both channels are optional and driven entirely by environment variables:

    AKJ_RESEND_API_KEY + AKJ_NOTIFY_TO      email through Resend
    AKJ_TELEGRAM_BOT_TOKEN + AKJ_CHAT_ID    message through a Telegram bot

Delivery runs on a daemon thread after the lead is stored, so a slow or broken
provider can never delay or fail the visitor's 201. Failures are logged once and
swallowed; the JSONL record is still the source of truth.
"""

from __future__ import annotations

import json
import os
import sys
import threading
import urllib.request
from typing import Callable

RESEND_ENDPOINT = "https://api.resend.com/emails"
TELEGRAM_ENDPOINT = "https://api.telegram.org/bot{token}/sendMessage"
TIMEOUT_SECONDS = 8


def _env(name: str, default: str = "") -> str:
    return (os.environ.get(name) or default).strip()


def configured() -> list[str]:
    """Channel names that have enough config to fire."""
    channels: list[str] = []
    if _env("AKJ_RESEND_API_KEY") and _env("AKJ_NOTIFY_TO"):
        channels.append("email")
    if _env("AKJ_TELEGRAM_BOT_TOKEN") and _env("AKJ_CHAT_ID"):
        channels.append("telegram")
    return channels


def _post_json(url: str, payload: dict, headers: dict[str, str]) -> None:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", **headers},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
        response.read()


def _lead_text(record: dict) -> str:
    lines = [
        f"Name:    {record.get('name', '')}",
        f"Email:   {record.get('email', '')}",
        f"Company: {record.get('company', '') or '—'}",
        f"Phone:   {record.get('phone', '') or '—'}",
        f"Budget:  {record.get('budget', '') or 'not sure yet'}",
        "",
        record.get("message", ""),
        "",
        f"Received: {record.get('received_at', '')}",
        f"Lead id:  {record.get('id', '')}",
        f"Source:   {record.get('source', '')}",
    ]
    return "\n".join(lines)


def _send_email(record: dict) -> None:
    sender = _env("AKJ_NOTIFY_FROM", "AI KE JUGAADU <onboarding@resend.dev>")
    _post_json(
        RESEND_ENDPOINT,
        {
            "from": sender,
            "to": [_env("AKJ_NOTIFY_TO")],
            "subject": f"New enquiry — {record.get('name', 'website')}",
            "text": _lead_text(record),
        },
        {"Authorization": f"Bearer {_env('AKJ_RESEND_API_KEY')}"},
    )


def _send_telegram(record: dict) -> None:
    _post_json(
        TELEGRAM_ENDPOINT.format(token=_env("AKJ_TELEGRAM_BOT_TOKEN")),
        {
            "chat_id": _env("AKJ_CHAT_ID"),
            "text": "New enquiry\n\n" + _lead_text(record),
            "disable_web_page_preview": True,
        },
        {},
    )


def _run(name: str, job: Callable[[dict], None], record: dict) -> None:
    try:
        job(record)
    except Exception as exc:  # noqa: BLE001 - notification must never crash the app
        print(f"[notify] {name} failed: {exc}", file=sys.stderr, flush=True)


def notify_lead(record: dict) -> None:
    """Fire every configured channel without blocking the request."""
    jobs: dict[str, Callable[[dict], None]] = {
        "email": _send_email,
        "telegram": _send_telegram,
    }
    for name in configured():
        threading.Thread(target=_run, args=(name, jobs[name], record), daemon=True).start()
