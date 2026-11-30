# Punkt startowy API (FastAPI). Frontend z GitHub Pages wysyła tu tekst PDF
# (albo obrazy stron skanu), a serwer - który jako jedyny zna klucz API -
# pyta AI i zwraca sprawdzony wynik.
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import analyze_route
import ocr_route
from settings import settings

app = FastAPI(title='PDF Insight API')

# CORS: przeglądarka pozwoli wołać API tylko stronom z listy (naszemu demo).
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origin_list,
    allow_methods=['POST'],
    allow_headers=['Content-Type'],
)

app.include_router(analyze_route.router)
app.include_router(ocr_route.router)
