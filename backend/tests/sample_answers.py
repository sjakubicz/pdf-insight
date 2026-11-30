# Przykładowe dane do testów: poprawna odpowiedź AI i poprawne zapytanie z frontendu.
import json

VALID_AI_ANSWER = {
    "document": {
        "language": "pl",
        "type": "umowa",
        "title": "Umowa serwisowa",
        "date": "2026-09-01",
    },
    "summary": "Umowa dotyczy serwisu. Obowiązuje 12 miesięcy. Wynagrodzenie to 12500 PLN.",
    "keyPoints": ["Okres 12 mies.", "Wynagrodzenie 12500 PLN", "Płatność do 10 dnia"],
    "entities": {"organizations": ["Przykład sp. z o.o."], "people": []},
    "amounts": [{"value": 12500.0, "currency": "PLN", "context": "wynagrodzenie"}],
    "dates": [{"date": "2026-10-01", "context": "termin płatności"}],
    "keywords": ["serwis", "SLA"],
}


def answer_with(**changed_fields: object) -> str:
    return json.dumps({**VALID_AI_ANSWER, **changed_fields})


VALID_REQUEST = {"fileName": "umowa.pdf", "pages": 4, "text": "Umowa serwisowa nr 1/2026"}
