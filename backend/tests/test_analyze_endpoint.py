# Testy endpointu /analyze z "udawanym" AI (bez prawdziwych zapytań do Groq).
import pytest
from fastapi.testclient import TestClient

import analyzer
from main import app
from tests.sample_answers import VALID_REQUEST, answer_with

client = TestClient(app)


# Podmienia prawdziwe AI na funkcję, która zwraca kolejne gotowe odpowiedzi.
def fake_llm_answering(
    monkeypatch: pytest.MonkeyPatch, *answers: str
) -> list[list[dict[str, str]]]:
    received_messages: list[list[dict[str, str]]] = []

    async def fake_ask_llm(messages: list[dict[str, str]]) -> str:
        received_messages.append(messages)
        return answers[len(received_messages) - 1]

    monkeypatch.setattr(analyzer, "ask_llm_for_json", fake_ask_llm)
    return received_messages


def test_returns_result_with_file_name_and_pages_from_request(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake_llm_answering(monkeypatch, answer_with())
    response = client.post("/analyze", json=VALID_REQUEST)
    assert response.status_code == 200
    assert response.json()["document"]["fileName"] == "umowa.pdf"
    assert response.json()["document"]["pages"] == 4


def test_retries_once_after_invalid_answer(monkeypatch: pytest.MonkeyPatch) -> None:
    calls = fake_llm_answering(monkeypatch, "to nie JSON", answer_with())
    assert client.post("/analyze", json=VALID_REQUEST).status_code == 200
    assert len(calls) == 2
    assert "invalid" in calls[1][-1]["content"]


def test_fails_after_two_invalid_answers(monkeypatch: pytest.MonkeyPatch) -> None:
    fake_llm_answering(monkeypatch, answer_with(keyPoints=[]), "{}")
    response = client.post("/analyze", json=VALID_REQUEST)
    assert response.status_code == 502
    assert response.json()["detail"] == "AI zwróciło niepoprawny wynik."
