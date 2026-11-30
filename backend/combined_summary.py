# Krok łączenia podsumowań długiego dokumentu, w pozostałym czasie.
import asyncio

from groq_http import LlmUnavailableError
from schemas import AnalysisResult
from summary_merge import combine_summaries

# Mniej czasu nie wystarczy na połączenie podsumowań - wtedy je pomijamy.
MIN_SECONDS_FOR_COMBINING = 3


async def add_combined_summary(
    merged: AnalysisResult, parts: list[AnalysisResult], seconds_left: float
) -> AnalysisResult:
    # Gdy łączenie się nie uda albo zabraknie czasu, zostaje poprawne
    # podsumowanie 1. fragmentu - wynik jest zawsze zgodny ze schematem.
    if len(parts) == 1 or seconds_left < MIN_SECONDS_FOR_COMBINING:
        return merged
    try:
        async with asyncio.timeout(seconds_left):
            combined = await combine_summaries(parts)
    except (LlmUnavailableError, ValueError, TimeoutError):
        return merged
    return merged.model_copy(update=combined.model_dump())
