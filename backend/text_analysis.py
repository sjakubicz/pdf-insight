# Analiza jednego kawałka tekstu: pytamy AI, sprawdzamy odpowiedź, a gdy jest
# zła, robimy 1 ponowną próbę.
import json

from analyze_request import AnalyzeRequest
from llm_client import ask_llm_for_json
from prompt import build_first_messages, build_retry_messages
from schemas import AnalysisResult

# 1 pierwsza próba + 1 ponowna próba (wymóg z briefu).
MAX_ATTEMPTS = 2


class AnalysisFailedError(Exception):
    """AI dwa razy z rzędu zwróciło wynik niezgodny ze schematem."""


def to_validated_result(
    ai_answer: str, request: AnalyzeRequest
) -> AnalysisResult:
    # json.loads i model_validate rzucają ValueError, gdy coś jest nie tak.
    answer_data = json.loads(ai_answer)
    if not isinstance(answer_data, dict) or not isinstance(
        answer_data.get('document'), dict
    ):
        raise ValueError(
            "Answer must be a JSON object with a 'document' object"
        )
    # Nazwę pliku i liczbę stron znamy na pewno, więc nie pozwalamy AI ich
    # zgadywać.
    answer_data['document']['fileName'] = request.fileName
    answer_data['document']['pages'] = request.pages
    return AnalysisResult.model_validate(answer_data)


async def analyze_text(
    text: str, request: AnalyzeRequest, first_model: int = 0
) -> AnalysisResult:
    messages = build_first_messages(text)
    for _attempt in range(MAX_ATTEMPTS):
        ai_answer = await ask_llm_for_json(messages, first_model)
        try:
            return to_validated_result(ai_answer, request)
        except ValueError as validation_error:
            # Przy ponownej próbie mówimy modelowi, co dokładnie było źle.
            messages = build_retry_messages(
                messages, ai_answer, str(validation_error)
            )
    raise AnalysisFailedError('AI zwróciło niepoprawny wynik dwa razy')
