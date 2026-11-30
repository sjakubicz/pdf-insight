# Schemat wyniku analizy (sekcja 04 briefu), zapisany jako modele Pydantic.
# Pydantic sprawdza odpowiedź AI: zły typ, format lub brak pola = błąd walidacji.
import datetime
from typing import Literal

from pydantic import BaseModel, Field

DocumentType = Literal["faktura", "umowa", "oferta", "raport", "inne"]


class DocumentInfo(BaseModel):
    fileName: str
    pages: int = Field(ge=1)
    # ISO 639-1: dokładnie dwie małe litery, np. "pl", "en".
    language: str = Field(pattern=r"^[a-z]{2}$")
    type: DocumentType
    title: str | None
    # datetime.date akceptuje tylko prawdziwą datę ISO 8601, np. "2026-09-01".
    date: datetime.date | None
    # Pole dodane przez nas (brief pozwala dodawać pola): czy tekst został przycięty.
    textTruncated: bool = False


class Entities(BaseModel):
    organizations: list[str]
    people: list[str]


class Amount(BaseModel):
    value: float
    # ISO 4217: trzy wielkie litery, np. "PLN", "EUR".
    currency: str = Field(pattern=r"^[A-Z]{3}$")
    context: str


class DatedEvent(BaseModel):
    date: datetime.date
    context: str


class AnalysisResult(BaseModel):
    document: DocumentInfo
    summary: str = Field(min_length=1)
    keyPoints: list[str] = Field(min_length=3, max_length=7)
    entities: Entities
    amounts: list[Amount]
    dates: list[DatedEvent]
    keywords: list[str]
