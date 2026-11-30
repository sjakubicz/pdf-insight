# Punkt startowy API (FastAPI). Frontend z GitHub Pages wysyła tu tekst PDF,
# a serwer - który jako jedyny zna klucz API - pyta AI i zwraca sprawdzony JSON.
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from analyze_request import AnalyzeRequest
from analyzer import AnalysisFailedError, analyze_document
from llm_client import LlmUnavailableError
from request_limits import enforce_body_size, enforce_rate_limit
from schemas import AnalysisResult
from settings import settings

app = FastAPI(title="PDF Insight API")

# CORS: przeglądarka pozwoli wołać API tylko stronom z listy (naszemu demo).
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origin_list,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

# Sprawdzenia uruchamiane przed każdą analizą.
request_limits = [Depends(enforce_body_size), Depends(enforce_rate_limit)]


@app.get("/health")
def health_check() -> dict[str, str]:
    # Prosty test "czy serwer żyje".
    return {"status": "ok"}


@app.post("/analyze", dependencies=request_limits)
async def analyze(request: AnalyzeRequest) -> AnalysisResult:
    # FastAPI samo sprawdza wejście (AnalyzeRequest) i wyjście (AnalysisResult).
    try:
        return await analyze_document(request)
    except LlmUnavailableError as error:
        # 503 = usługa AI niedostępna lub przeciążona (np. wyczerpany darmowy limit).
        raise HTTPException(503, "Usługa AI jest chwilowo niedostępna.") from error
    except AnalysisFailedError as error:
        # 502 = AI odpowiedziało, ale dwa razy niezgodnie ze schematem.
        raise HTTPException(502, "AI zwróciło niepoprawny wynik.") from error
