"""Pricing catalog and quote engine for the AI KE JUGAADU site.

The catalogue lives in Python so the site's estimator and the studio's
sales sheet can never drift apart: `GET /api/services` ships this exact
data to the browser.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Literal

Timeline = Literal["relaxed", "standard", "express"]
Currency = "USD"

TIMELINE_FACTORS: dict[str, float] = {
    "relaxed": 0.92,   # slower delivery, slightly cheaper
    "standard": 1.0,
    "express": 1.35,   # compressed schedule premium
}

TIMELINE_WEEK_FACTORS: dict[str, float] = {
    "relaxed": 1.25,
    "standard": 1.0,
    "express": 0.7,
}

# Reused base rates. `per_page` applies to page-driven services only.
@dataclass(frozen=True)
class Service:
    id: str
    name: str
    blurb: str
    base: int
    per_page: int
    weeks: float

    def as_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "blurb": self.blurb,
            "base": self.base,
            "per_page": self.per_page,
            "weeks": self.weeks,
        }


@dataclass(frozen=True)
class AddOn:
    id: str
    name: str
    blurb: str
    price: int
    weeks: float

    def as_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "blurb": self.blurb,
            "price": self.price,
            "weeks": self.weeks,
        }


SERVICES: tuple[Service, ...] = (
    Service("uiux", "UI/UX Designing", "Tokenised design system, flows and high-craft screens.", 1800, 320, 3.0),
    Service("web", "Web Designing & Build", "Responsive frontend build with motion and CMS wiring.", 2400, 420, 4.0),
    Service("ads", "Meta Ads Management", "Creative testing, audience build and ROAS iteration.", 900, 0, 2.0),
    Service("video", "Video Editing", "Short-form reels, UGC cuts and motion storytelling.", 750, 0, 2.0),
    Service("dropship", "Dropshipping & Page Handling", "Store ops, fulfilment flow and daily page management.", 1400, 0, 2.0),
)

ADD_ONS: tuple[AddOn, ...] = (
    AddOn("motion", "Motion & Interaction", "Scroll choreography, transitions, micro-interactions.", 450, 1.0),
    AddOn("seo", "Technical SEO", "Semantics, schema, sitemaps and Core Web Vitals.", 380, 1.0),
    AddOn("analytics", "Analytics & Tracking", "GA4, server-side events and a live KPI board.", 260, 0.5),
    AddOn("copy", "Conversion Copywriting", "Page-level messaging built around one promise.", 420, 0.5),
    AddOn("brand", "Brand Identity Sprint", "Mark, type scale, palette and usage rules.", 980, 1.5),
)

SERVICES_BY_ID = {s.id: s for s in SERVICES}
ADD_ONS_BY_ID = {a.id: a for a in ADD_ONS}

# Bundle discount applied to the service subtotal.
COMBO_DISCOUNTS: dict[int, float] = {2: 0.0, 3: 0.08, 4: 0.12, 5: 0.15}

# Overlapping disciplines run in parallel, so the calendar is not the sum.
PARALLEL_FACTORS: dict[int, float] = {1: 1.0, 2: 0.85, 3: 0.75, 4: 0.70, 5: 0.65}


class QuoteError(ValueError):
    """Raised when a quote request cannot be priced."""


@dataclass
class Line:
    label: str
    amount: int

    def as_dict(self) -> dict:
        return {"label": self.label, "amount": self.amount}


@dataclass
class Quote:
    currency: str
    low: int
    high: int
    total: int
    weeks_min: int
    weeks_max: int
    breakdown: list[Line] = field(default_factory=list)
    notes: list[str] = field(default_factory=list)

    def as_dict(self) -> dict:
        return {
            "currency": self.currency,
            "low": self.low,
            "high": self.high,
            "total": self.total,
            "weeks_min": self.weeks_min,
            "weeks_max": self.weeks_max,
            "breakdown": [b.as_dict() for b in self.breakdown],
            "notes": self.notes,
        }


def _round_to(value: float, step: int = 50) -> int:
    return int(round(value / step) * step)


def build_quote(
    service_ids: list[str],
    pages: int = 5,
    timeline: Timeline = "standard",
    add_on_ids: list[str] | None = None,
) -> Quote:
    """Price a scope. Raises QuoteError on empty or unknown selections."""
    add_on_ids = add_on_ids or []

    # De-duplicate while keeping the catalogue's own order stable.
    chosen = [sid for sid in dict.fromkeys(service_ids) if sid in SERVICES_BY_ID]
    if not chosen:
        raise QuoteError("Select at least one service to price a scope.")
    if len(chosen) != len(dict.fromkeys(service_ids)):
        unknown = sorted(set(service_ids) - set(chosen))
        raise QuoteError(f"Unknown service(s): {', '.join(unknown)}")

    unknown_addons = [a for a in add_on_ids if a not in ADD_ONS_BY_ID]
    if unknown_addons:
        raise QuoteError(f"Unknown add-on(s): {', '.join(unknown_addons)}")

    pages = max(1, min(60, pages))
    selected = [SERVICES_BY_ID[s] for s in chosen]

    breakdown: list[Line] = []
    subtotal = 0.0
    service_weeks = 0.0

    # --- services -------------------------------------------------------
    for service in selected:
        amount = service.base
        if service.per_page and pages > 1:
            # Extra pages beyond the landing page.
            amount += (pages - 1) * service.per_page
        breakdown.append(Line(service.name, amount))
        subtotal += amount
        service_weeks = max(service_weeks, service.weeks)

    # A shared design system means the second page-driven discipline does
    # not pay full page rate again.
    page_services = [s for s in selected if s.per_page]
    if len(page_services) == 2 and pages > 1:
        saving = int((pages - 1) * min(s.per_page for s in page_services) * 0.5)
        if saving:
            breakdown.append(Line("Shared page system", -saving))
            subtotal -= saving

    extra_pages = max(0, pages - 5)
    service_weeks += extra_pages * 0.15

    # --- bundle discount -------------------------------------------------
    discount_rate = COMBO_DISCOUNTS.get(len(selected), 0.0)
    if discount_rate:
        discount = -int(round(subtotal * discount_rate))
        breakdown.append(Line(f"{len(selected)}-service bundle (-{int(discount_rate * 100)}%)", discount))
        subtotal += discount

    # --- timeline --------------------------------------------------------
    timeline_factor = TIMELINE_FACTORS[timeline]
    if timeline == "express":
        surcharge = int(round(subtotal * (timeline_factor - 1)))
        breakdown.append(Line("Express schedule (+35%)", surcharge))
        subtotal += surcharge
    elif timeline == "relaxed":
        reduction = -int(round(subtotal * (1 - timeline_factor)))
        breakdown.append(Line("Flexible schedule (-8%)", reduction))
        subtotal += reduction

    # --- add-ons ---------------------------------------------------------
    add_on_weeks = 0.0
    for add_on_id in dict.fromkeys(add_on_ids):
        add_on = ADD_ONS_BY_ID[add_on_id]
        breakdown.append(Line(add_on.name, add_on.price))
        subtotal += add_on.price
        add_on_weeks += add_on.weeks

    # --- calendar --------------------------------------------------------
    weeks = (service_weeks * PARALLEL_FACTORS.get(len(selected), 0.65) + add_on_weeks)
    weeks *= TIMELINE_WEEK_FACTORS[timeline]
    weeks = max(1.0, weeks)
    weeks_min = max(1, int(round(weeks)))
    weeks_max = max(weeks_min + 1, int(round(weeks * 1.35)))

    total = _round_to(subtotal)
    low = _round_to(total * 0.92)
    high = _round_to(total * 1.12)

    notes: list[str] = []
    if "ads" in chosen:
        notes.append("Meta Ads is priced as the first month; retainers renew at 70% of that line.")
    if "dropship" in chosen:
        notes.append("Dropshipping includes supplier setup for 20 SKUs; volume pricing beyond that.")
    if len(selected) >= 3:
        notes.append(f"Bundle pricing already applied for {len(selected)} services.")
    notes.append("Estimates exclude ad spend, stock and third-party licences.")

    return Quote(
        currency=Currency,
        low=low,
        high=high,
        total=total,
        weeks_min=weeks_min,
        weeks_max=weeks_max,
        breakdown=breakdown,
        notes=notes,
    )
