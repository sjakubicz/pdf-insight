# Dane, które frontend wysyła do POST /analyze. Sam PDF zostaje w przeglądarce -
# na serwer trafia tylko wyciągnięty z niego tekst.
from pydantic import BaseModel, Field

MAX_TEXT_CHARACTERS = 500_000


class AnalyzeRequest(BaseModel):
    fileName: str = Field(min_length=1, max_length=255)
    pages: int = Field(ge=1, le=5000)
    # Limit długości to druga linia obrony, gdyby ktoś ominął nagłówek Content-
    # Length.
    text: str = Field(min_length=1, max_length=MAX_TEXT_CHARACTERS)
