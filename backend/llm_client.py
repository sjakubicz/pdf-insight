# Jedyne miejsce, które rozmawia z zewnętrznym API AI (Groq, format zgodny z OpenAI).
import httpx

from prompt import Message
from settings import settings

# Groq zwraca ten kod błędu (status 400), gdy model wygenerował niepoprawny JSON.
GROQ_INVALID_JSON_ERROR = "json_validate_failed"
RATE_LIMITED_STATUS = 429
LLM_TIMEOUT_SECONDS = 25


class LlmUnavailableError(Exception):
    """API AI nie odpowiada, odrzuciło klucz albo skończył się darmowy limit."""


async def post_to_groq(model: str, messages: list[Message]) -> httpx.Response:
    request_body = {
        "model": model,
        "messages": messages,
        # temperature 0 = najbardziej przewidywalne odpowiedzi, mniej "fantazji".
        "temperature": 0,
        "reasoning_effort": settings.groq_reasoning_effort,
        # Tryb JSON: model musi odpowiedzieć poprawnym obiektem JSON.
        "response_format": {"type": "json_object"},
    }
    headers = {"Authorization": f"Bearer {settings.groq_api_key}"}
    try:
        async with httpx.AsyncClient(timeout=LLM_TIMEOUT_SECONDS) as http_client:
            return await http_client.post(settings.groq_api_url, json=request_body, headers=headers)
    except httpx.HTTPError as error:
        raise LlmUnavailableError("Brak połączenia z API AI") from error


async def ask_llm_for_json(messages: list[Message]) -> str:
    # Próbujemy modeli po kolei, dopóki któryś nie jest przeciążony (429).
    for model in settings.groq_model_list:
        response = await post_to_groq(model, messages)
        if response.status_code != RATE_LIMITED_STATUS:
            break
    if response.status_code == 400 and GROQ_INVALID_JSON_ERROR in response.text:
        # Pusty tekst nie przejdzie walidacji, więc analyzer.py zrobi ponowną próbę.
        return ""
    if response.status_code != 200:
        raise LlmUnavailableError(f"API AI zwróciło status {response.status_code}")
    # Odpowiedź ma kształt {"choices": [{"message": {"content": "...JSON..."}}]}.
    return response.json()["choices"][0]["message"]["content"] or ""
