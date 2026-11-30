# Testy klienta AI: przełączanie na kolejny model, gdy poprzedni jest przeciążony.
import asyncio

import httpx
import pytest

import groq_api
import llm_client


def fake_groq_answering(monkeypatch: pytest.MonkeyPatch, *statuses: int) -> list[str]:
    asked_models: list[str] = []

    async def fake_post(model: str, _messages: object) -> httpx.Response:
        asked_models.append(model)
        status = statuses[len(asked_models) - 1]
        return httpx.Response(status, json={"choices": [{"message": {"content": "{}"}}]})

    monkeypatch.setattr(groq_api, "post_to_groq", fake_post)
    return asked_models


def test_uses_next_model_when_first_is_rate_limited(monkeypatch: pytest.MonkeyPatch) -> None:
    asked_models = fake_groq_answering(monkeypatch, 429, 200)
    assert asyncio.run(llm_client.ask_llm_for_json([])) == "{}"
    assert asked_models == ["openai/gpt-oss-120b", "qwen/qwen3.8-27b"]


def test_reports_unavailable_when_all_models_are_rate_limited(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake_groq_answering(monkeypatch, 429, 429, 429)
    with pytest.raises(groq_api.LlmUnavailableError):
        asyncio.run(llm_client.ask_llm_for_json([]))
