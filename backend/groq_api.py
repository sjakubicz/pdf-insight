# Wysyłanie zapytań HTTP do Groq (API zgodne z OpenAI) i wybór wolnego modelu.
import httpx

from prompt import Message
from settings import settings

RATE_LIMITED_STATUS = 429
LLM_TIMEOUT_SECONDS = 25


class LlmUnavailableError(Exception):
    """API AI nie odpowiada, odrzuciło klucz albo skończył się darmowy limit."""


async def post_to_groq(model: str, messages: list[Message]) -> httpx.Response:
    request_body = {
        'model': model,
        'messages': messages,
        # temperature 0 = najbardziej przewidywalne odpowiedzi, mniej
        # "fantazji".
        'temperature': 0,
        'reasoning_effort': settings.groq_reasoning_effort,
        # Tryb JSON: model musi odpowiedzieć poprawnym obiektem JSON.
        'response_format': {'type': 'json_object'},
    }
    headers = {'Authorization': f'Bearer {settings.groq_api_key}'}
    try:
        async with httpx.AsyncClient(
            timeout=LLM_TIMEOUT_SECONDS
        ) as http_client:
            return await http_client.post(
                settings.groq_api_url, json=request_body, headers=headers
            )
    except httpx.HTTPError as error:
        raise LlmUnavailableError('Brak połączenia z API AI') from error


async def post_to_first_free_model(messages: list[Message]) -> httpx.Response:
    # Darmowy limit jest osobny dla każdego modelu. Gdy model jest przeciążony
    # (429), próbujemy następnego. Odpowiedź ostatniego modelu zwracamy zawsze.
    models = settings.groq_model_list
    for model in models[:-1]:
        response = await post_to_groq(model, messages)
        if response.status_code != RATE_LIMITED_STATUS:
            return response
    return await post_to_groq(models[-1], messages)
