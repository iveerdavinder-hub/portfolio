"""Request/response schemas for the AI KE JUGAADU API."""

from __future__ import annotations

import re
from typing import Literal

from pydantic import BaseModel, Field, field_validator

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$")
PHONE_RE = re.compile(r"^[+()\-\s\d]{7,20}$")


class QuoteRequest(BaseModel):
    services: list[str] = Field(default_factory=list, max_length=10)
    pages: int = Field(default=5, ge=1, le=60)
    timeline: Literal["relaxed", "standard", "express"] = "standard"
    add_ons: list[str] = Field(default_factory=list, max_length=10)

    @field_validator("services", "add_ons")
    @classmethod
    def normalise_ids(cls, value: list[str]) -> list[str]:
        return [item.strip().lower() for item in value if item and item.strip()]


class LineItem(BaseModel):
    label: str
    amount: int


class QuoteResponse(BaseModel):
    currency: str
    low: int
    high: int
    total: int
    weeks_min: int
    weeks_max: int
    breakdown: list[LineItem]
    notes: list[str]


class LeadRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(max_length=160)
    company: str = Field(default="", max_length=120)
    phone: str = Field(default="", max_length=32)
    budget: str = Field(default="", max_length=40)
    message: str = Field(min_length=10, max_length=2000)
    services: list[str] = Field(default_factory=list, max_length=10)
    quote_total: int | None = Field(default=None, ge=0, le=10_000_000)
    # Bots fill every field; humans never see this one.
    website: str = Field(default="", max_length=200)

    @field_validator("name", "company", "budget", "message")
    @classmethod
    def strip_text(cls, value: str) -> str:
        return " ".join(value.split())

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if not EMAIL_RE.match(cleaned):
            raise ValueError("That email address doesn't look right.")
        return cleaned

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        cleaned = value.strip()
        if cleaned and not PHONE_RE.match(cleaned):
            raise ValueError("Use digits, spaces, +, - or brackets for the phone number.")
        return cleaned

    @field_validator("services")
    @classmethod
    def normalise_services(cls, value: list[str]) -> list[str]:
        return [item.strip().lower() for item in value if item and item.strip()]


class LeadReceipt(BaseModel):
    id: str
    received_at: str
    message: str


class HealthResponse(BaseModel):
    status: Literal["ok"]
    service: str
    version: str
    lead_store: str
    quotes_enabled: bool = True
    notifications: list[str] = Field(default_factory=list)
