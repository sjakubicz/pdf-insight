# Pytanie AI o JSON i odczytanie odpowiedzi. Same zapytania HTTP są w
# groq_api.py i groq_http.py.
from groq_api import post_to_first_free_model
from groq_http import LlmUnavailableError
from prompt import Message

# Groq zwraca ten kod błędu (status 400), gdy model wygenerował niepoprawny
# JSON.
GROQ_INVALID_JSON_ERROR = 'json_validate_failed'


async def ask_llm_for_json(
    messages: list[Message], first_model: int = 0
) -> str:
    response = await post_to_first_free_model(messages, first_model)
    if response.status_code == 400 and GROQ_INVALID_JSON_ERROR in response.text:
        # Pusty tekst nie przejdzie walidacji, więc analiza zrobi ponowną
        # próbę.
        return ''
    if response.status_code != 200:
        raise LlmUnavailableError(
            f'API AI zwróciło status {response.status_code}'
        )
    # Odpowiedź: {"choices": [{"message": {"content": "...JSON..."}}]}.
    return response.json()['choices'][0]['message']['content'] or ''
