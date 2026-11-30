# Testy schematu wyniku: co przechodzi walidację, a co ma zostać odrzucone.
import json

import pytest
from pydantic import ValidationError

from schemas import AnalysisResult
from tests.sample_answers import VALID_AI_ANSWER

FULL_DOCUMENT = {**VALID_AI_ANSWER["document"], "fileName": "a.pdf", "pages": 1}
VALID_RESULT = {**VALID_AI_ANSWER, "document": FULL_DOCUMENT}


def test_accepts_valid_result() -> None:
    result = AnalysisResult.model_validate(VALID_RESULT)
    assert result.model_dump(mode="json")["document"]["date"] == "2026-09-01"


@pytest.mark.parametrize(
    "broken_fields",
    [
        {"keyPoints": ["tylko jeden"]},
        {"keyPoints": ["a"] * 8},
        {"amounts": [{"value": 1, "currency": "zł", "context": "x"}]},
        {"dates": [{"date": "01.10.2026", "context": "x"}]},
        {"document": {**FULL_DOCUMENT, "type": "list"}},
        {"document": {**FULL_DOCUMENT, "language": "polski"}},
        {"summary": ""},
    ],
)
def test_rejects_invalid_result(broken_fields: dict[str, object]) -> None:
    with pytest.raises(ValidationError):
        AnalysisResult.model_validate(json.loads(json.dumps({**VALID_RESULT, **broken_fields})))


def test_missing_values_can_be_null_or_empty() -> None:
    empty_document = {**FULL_DOCUMENT, "title": None, "date": None}
    result = AnalysisResult.model_validate(
        {**VALID_RESULT, "document": empty_document, "amounts": []}
    )
    assert result.document.date is None
