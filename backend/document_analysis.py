# Analiza dokumentu: krótki tekst idzie w całości, długi jest dzielony na
# fragmenty (F-08). Obie drogi mieszczą się w budżecie czasu.
import asyncio

from analyze_request import AnalyzeRequest
from chunking import split_into_chunks
from long_document import analyze_long_document
from partial_result import mark_as_partial
from schemas import AnalysisResult
from text_analysis import analyze_text
from time_budget import ANALYSIS_TIME_BUDGET_SECONDS


async def analyze_document(request: AnalyzeRequest) -> AnalysisResult:
    chunks = split_into_chunks(request.text)
    if len(chunks) > 1:
        result = await analyze_long_document(chunks, request)
    else:
        # Po przekroczeniu budżetu asyncio.timeout rzuca TimeoutError (-> 503).
        async with asyncio.timeout(ANALYSIS_TIME_BUDGET_SECONDS):
            result = await analyze_text(chunks[0], request)
    # Tekst dłuższy niż maks. liczba fragmentów nie mieści się w limicie AI.
    if sum(len(chunk) for chunk in chunks) < len(request.text):
        return mark_as_partial(result)
    return result
