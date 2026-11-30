# Pytanie modeli o JSON z automatycznym przejściem na kolejny model.
import httpx

from groq_http import RATE_LIMITED_STATUS, send_to_groq, wait_as_groq_asks
from model_order import models_starting_from
from prompt import Message
from settings import settings

# 404 = model wycofany, 429 = limit wyczerpany, 5xx = awaria po stronie Groq.
MODEL_UNAVAILABLE_STATUSES = {404, 429, 500, 502, 503, 504}


async def post_to_groq(model: str, messages: list[Message]) -> httpx.Response:
    return await send_to_groq(
        {
            'model': model,
            'messages': messages,
            # temperature 0 = najbardziej przewidywalne odpowiedzi.
            'temperature': 0,
            'reasoning_effort': settings.groq_reasoning_effort,
            # Tryb JSON: model musi odpowiedzieć poprawnym obiektem JSON.
            'response_format': {'type': 'json_object'},
        }
    )


async def try_models(
    models: list[str], messages: list[Message]
) -> httpx.Response:
    # Gdy model jest niedostępny, próbujemy następnego.
    # Odpowiedź ostatniego modelu zwracamy zawsze.
    *backup_order, last_model = models
    for model in backup_order:
        response = await post_to_groq(model, messages)
        if response.status_code not in MODEL_UNAVAILABLE_STATUSES:
            return response
    return await post_to_groq(last_model, messages)


async def post_to_first_free_model(
    messages: list[Message], first_model: int = 0
) -> httpx.Response:
    models = models_starting_from(first_model)
    response = await try_models(models, messages)
    if response.status_code == RATE_LIMITED_STATUS:
        # Wszystkie modele mają chwilowo wyczerpany limit - czekamy i ponawiamy.
        await wait_as_groq_asks(response)
        response = await try_models(models, messages)
    return response
