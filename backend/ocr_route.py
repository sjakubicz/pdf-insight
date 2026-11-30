# POST /ocr: obrazy stron skanu -> odczytany tekst (potem idzie do /analyze).
import asyncio

from fastapi import APIRouter, Depends, HTTPException

from groq_http import LlmUnavailableError
from ocr import read_text_from_images
from ocr_request import OcrRequest, OcrResult
from request_limits import enforce_rate_limit, limit_body_size

# Obrazy są większe od tekstu; Vercel przyjmuje maks. 4,5 MB na zapytanie.
MAX_OCR_REQUEST_BYTES = 4_000_000
# OCR to dodatkowy krok przed analizą, więc dostaje krótszy budżet czasu.
OCR_TIME_BUDGET_SECONDS = 18

router = APIRouter()


@router.post(
    '/ocr',
    dependencies=[
        Depends(limit_body_size(MAX_OCR_REQUEST_BYTES)),
        Depends(enforce_rate_limit),
    ],
)
async def ocr(request: OcrRequest) -> OcrResult:
    try:
        async with asyncio.timeout(OCR_TIME_BUDGET_SECONDS):
            text = await read_text_from_images(request.images)
    except (LlmUnavailableError, TimeoutError) as error:
        raise HTTPException(
            503, 'Usługa AI jest chwilowo niedostępna.'
        ) from error
    return OcrResult(text=text)
