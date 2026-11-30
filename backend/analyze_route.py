# POST /analyze: tekst PDF -> AI -> sprawdzony JSON zgodny ze schematem.
from fastapi import APIRouter, Depends, HTTPException

from analyze_request import AnalyzeRequest
from document_analysis import analyze_document
from groq_http import LlmUnavailableError
from request_limits import enforce_rate_limit, limit_body_size
from schemas import AnalysisResult
from settings import settings
from text_analysis import AnalysisFailedError

router = APIRouter()


@router.post(
    '/analyze',
    # Sprawdzenia uruchamiane przed każdą analizą.
    dependencies=[
        Depends(limit_body_size(settings.max_request_bytes)),
        Depends(enforce_rate_limit),
    ],
)
async def analyze(request: AnalyzeRequest) -> AnalysisResult:
    # FastAPI samo sprawdza wejście (AnalyzeRequest) i wyjście (AnalysisResult).
    try:
        return await analyze_document(request)
    except (LlmUnavailableError, TimeoutError) as error:
        # 503 = AI niedostępne, przeciążone albo nie zdążyło w budżecie czasu.
        raise HTTPException(
            503, 'Usługa AI jest chwilowo niedostępna.'
        ) from error
    except AnalysisFailedError as error:
        # 502 = AI odpowiedziało, ale dwa razy niezgodnie ze schematem.
        raise HTTPException(502, 'AI zwróciło niepoprawny wynik.') from error
