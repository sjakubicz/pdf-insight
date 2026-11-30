# Dane do POST /ocr: obrazy stron skanu (JPEG zakodowany jako data URL).
from typing import Annotated

from pydantic import BaseModel, Field

# 1 strona obrazu to ok. 2 000 tokenów, a darmowy limit to 8 000/min.
MAX_OCR_PAGES = 3
MAX_IMAGE_CHARACTERS = 1_200_000
JPEG_DATA_URL = r'^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$'

PageImage = Annotated[
    str, Field(pattern=JPEG_DATA_URL, max_length=MAX_IMAGE_CHARACTERS)
]


class OcrRequest(BaseModel):
    images: list[PageImage] = Field(min_length=1, max_length=MAX_OCR_PAGES)


class OcrResult(BaseModel):
    text: str
