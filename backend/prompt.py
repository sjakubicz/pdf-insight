# Budowanie listy wiadomości (rozmowy), którą wysyłamy do modelu AI.
import re

from system_prompt import SYSTEM_PROMPT

# Jedna wiadomość w rozmowie, np. {"role": "user", "content": "..."}.
Message = dict[str, str]

# Znajduje <document> i </document> bez względu na wielkość liter.
DOCUMENT_TAG = re.compile(r'</?document>', re.IGNORECASE)


def build_first_messages(document_text: str) -> list[Message]:
    # Ochrona przed prompt injection: usuwamy z treści PDF nasze tagi, żeby
    # tekst nie mógł "wyjść" poza <document> i udawać poleceń dla modelu.
    safe_document_text = DOCUMENT_TAG.sub('', document_text)
    return [
        {'role': 'system', 'content': SYSTEM_PROMPT},
        {
            'role': 'user',
            'content': f'<document>\n{safe_document_text}\n</document>',
        },
    ]


def build_retry_messages(
    previous_messages: list[Message], wrong_answer: str, error_description: str
) -> list[Message]:
    # Dokładamy do rozmowy złą odpowiedź modelu i opis błędu - model poprawia
    # się sam.
    correction_request = (
        f'Your JSON is invalid: {error_description}\n'
        'Return the corrected JSON object only.'
    )
    return previous_messages + [
        {'role': 'assistant', 'content': wrong_answer},
        {'role': 'user', 'content': correction_request},
    ]
