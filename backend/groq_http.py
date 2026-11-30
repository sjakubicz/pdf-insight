# Jedno zapytanie HTTP do Groq (API zgodne z OpenAI) z twardym limitem czasu.
import asyncio

import httpx

from settings import settings

# Twardy limit na całe jedno zapytanie do AI (zwykle odpowiedź trwa 2-4 s).
LLM_TIMEOUT_SECONDS = 12
RATE_LIMITED_STATUS = 429
# Przy limicie (429) Groq mówi, ile czekać; dłużej niż tyle nie czekamy.
# Bezpieczne dla wymogu 30 s, bo całą analizę pilnuje budżet czasu.
MAX_WAIT_SECONDS = 12


class LlmUnavailableError(Exception):
    """API AI nie odpowiada, odrzuciło klucz albo skończył się darmowy limit."""


async def send_to_groq(request_body: dict[str, object]) -> httpx.Response:
    headers = {'Authorization': f'Bearer {settings.groq_api_key}'}
    try:
        # asyncio.timeout liczy cały czas zapytania. httpx ma własny limit na
        # każdą fazę (domyślnie tylko 5 s), więc podnosimy go do tego samego.
        async with asyncio.timeout(LLM_TIMEOUT_SECONDS):
            client = httpx.AsyncClient(timeout=LLM_TIMEOUT_SECONDS)
            async with client as http_client:
                return await http_client.post(
                    settings.groq_api_url, json=request_body, headers=headers
                )
    except (httpx.HTTPError, TimeoutError) as error:
        raise LlmUnavailableError('Brak połączenia z API AI') from error


async def wait_as_groq_asks(response: httpx.Response) -> None:
    # Nagłówek retry-after = za ile sekund limit tokenów się odnowi.
    wait_seconds = float(response.headers.get('retry-after', '2'))
    await asyncio.sleep(min(wait_seconds, MAX_WAIT_SECONDS))
