# Długi dokument (F-08): fragmenty równolegle na różnych modelach + łączenie.
import asyncio
import time

from analyze_request import AnalyzeRequest
from combined_summary import add_combined_summary
from groq_http import LlmUnavailableError
from merge import merge_results
from partial_result import mark_as_partial
from schemas import AnalysisResult
from text_analysis import analyze_text
from time_budget import ANALYSIS_TIME_BUDGET_SECONDS

# Większość budżetu dostają fragmenty, resztę - łączenie podsumowań.
CHUNKS_TIME_BUDGET_SECONDS = 20


async def analyze_chunks(
    chunks: list[str], request: AnalyzeRequest
) -> list[AnalysisResult]:
    tasks = [
        asyncio.create_task(analyze_text(chunk, request, first_model=index))
        for index, chunk in enumerate(chunks)
    ]
    await asyncio.wait(tasks, timeout=CHUNKS_TIME_BUDGET_SECONDS)
    # Fragmenty, które nie zdążyły, przerywamy - ważniejszy jest wymóg 30 s.
    finished = [task for task in tasks if task.done()]
    for task in tasks:
        task.cancel()
    parts = [t.result() for t in finished if t.exception() is None]
    if not parts:
        raise LlmUnavailableError('Żaden fragment nie został przeanalizowany')
    return parts


async def analyze_long_document(
    chunks: list[str], request: AnalyzeRequest
) -> AnalysisResult:
    started = time.monotonic()
    parts = await analyze_chunks(chunks, request)
    merged = merge_results(parts)
    if len(parts) < len(chunks):
        # Część fragmentów nie zdążyła albo trafiła na limit AI - mówimy o tym.
        merged = mark_as_partial(merged)
    seconds_left = ANALYSIS_TIME_BUDGET_SECONDS - (time.monotonic() - started)
    return await add_combined_summary(merged, parts, seconds_left)
