# Oznaczenie, że przeanalizowano tylko część dokumentu (pole partialAnalysis).
from schemas import AnalysisResult


def mark_as_partial(result: AnalysisResult) -> AnalysisResult:
    document = result.document.model_copy(update={'partialAnalysis': True})
    return result.model_copy(update={'document': document})
