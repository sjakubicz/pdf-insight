# PDF Insight

Aplikacja webowa, która wczytuje PDF, tworzy jego krótkie podsumowanie i zamienia treść
w uporządkowane dane JSON zgodne ze schematem z briefu.

**Demo:** https://sjakubicz.github.io/pdf-insight/

![Wynik analizy przykładowej umowy](docs/screenshot-desktop.png)

## Architektura

```
Przeglądarka (React, GitHub Pages)          Backend (FastAPI, Vercel)            AI (Groq)
1. walidacja pliku (PDF, ≤ 10 MB)     ──►   4. limit zapytań i rozmiaru    ──►   5. LLM w trybie JSON
2. odczyt tekstu pdf.js (lokalnie)          6. walidacja Pydantic + 1 retry
   skan bez tekstu → obrazy stron ──► /ocr  → model czytający obrazy → tekst
3. wysyłka samego tekstu ──────────► /analyze  (długi tekst: fragmenty na różnych modelach)
8. walidacja Zod → widok → pobranie .json → historia (localStorage)
```

- `frontend/src/components/`: widoki i stany (pusty, ładowanie, błąd, wynik) w Chakra UI.
- `frontend/src/i18n/`: tłumaczenia PL i EN (react-intl).
- `frontend/src/lib/`: odczyt PDF, obrazy stron do OCR, schemat Zod, przepływ analizy.
- `frontend/src/api/`: wywołania backendu (`/analyze`, `/ocr`).
- `frontend/src/store/`: historia analiz (Redux Toolkit + redux-persist).
- `backend/`: `analyze_route.py` → `document_analysis.py` → `text_analysis.py` / `long_document.py`
  → `llm_client.py` → `groq_api.py` → `groq_http.py`; OCR: `ocr_route.py` → `ocr.py`. Tylko backend zna klucz API.

## Podjęte decyzje

- **PDF czytany w przeglądarce (pdf.js), na serwer idzie tylko tekst.** Sam plik nie opuszcza komputera użytkownika.
- **Backend: Python + FastAPI na Vercel.** Darmowy plan bez usypiania instancji (Render budzi się ok. 50 s,
  co łamie wymóg wyniku w < 30 s). Klucz API jest w zmiennych środowiskowych Vercel.
- **LLM: Groq (darmowy plan).** Model `openai/gpt-oss-120b`, `temperature: 0`, tryb JSON, odpowiedź w 2–4 s.
  Darmowy limit to 8000 tokenów/min na model, więc przy przeciążeniu lub awarii modelu (HTTP 429, 404, 5xx)
  backend przechodzi na `openai/gpt-oss-20b`, a potem `qwen/qwen3.8-27b`. Gdy wszystkie mają chwilowo
  wyczerpany limit, czeka tyle, ile każe Groq (maks. 12 s), i ponawia.
- **Wynik w < 30 s (Definition of Done):** cała analiza ma twardy budżet 26 s, a jedno zapytanie do AI 12 s.
  Frontend czeka maks. 30 s i potem pokazuje błąd z ponowieniem. Zwykle wynik jest po 2–5 s.
- **Długie dokumenty (F-08):** tekst jest dzielony na maks. 3 fragmenty po ok. 12 000 znaków (cięcie na końcu
  akapitu). Każdy fragment analizuje równolegle inny model (każdy ma osobny limit tokenów). Listy łączę w kodzie
  (bez duplikatów), a jedno wspólne podsumowanie tworzy krótkie dodatkowe wywołanie AI. Gdy na nie zabraknie
  czasu, zostaje poprawne podsumowanie pierwszego fragmentu. Gdy jakaś część nie została przeanalizowana,
  wynik ma pole `partialAnalysis: true` i strona pokazuje ostrzeżenie.
- **OCR skanów (F-10):** gdy PDF nie ma warstwy tekstowej, pdf.js renderuje maks. 3 pierwsze strony do JPEG,
  a `qwen/qwen3.8-27b` (czyta obrazy) przepisuje z nich tekst, który idzie do zwykłej analizy. Prompt każe
  przepisywać tylko widoczne znaki i zwracać `NO_TEXT` dla obrazów bez tekstu, bo model potrafił „zmyślić” treść.
- **Historia analiz (F-09):** Redux Toolkit + redux-persist zapisuje 5 ostatnich wyników w localStorage.
  Przy odczycie każdy wpis jest sprawdzany schematem Zod. Historię można wyczyścić jednym przyciskiem.
- **Walidacja dwa razy:** Pydantic na backendzie (1 ponowna próba z opisem błędu dla modelu)
  i Zod na frontendzie przed wyświetleniem. `fileName` i `pages` wpisuje kod, nie AI.
- **Prompt injection:** treść PDF jest w tagach `<document>` oznaczonych jako dane, tagi w treści są usuwane,
  wynik musi przejść schemat, a React wyświetla go jako tekst (bez `dangerouslySetInnerHTML`).
- **Bezpieczeństwo API:** CORS tylko dla domeny demo, limit 10 zapytań/min na IP, limit rozmiaru zapytania.
- **Wygląd: Chakra UI 3 z domyślnym motywem w trybie ciemnym**, bez własnego CSS.
- **Wersja polska i angielska (react-intl):** w kodzie nie ma tekstów, tylko identyfikatory
  (`<FormattedMessage id="..." />`). Brak tłumaczenia albo literówka w identyfikatorze to błąd kompilacji.
- **Jedna strona, bez routera**, więc nie potrzeba `HashRouter` ani `404.html`.

## Uruchomienie lokalne

Wymagania: Node 22+, Python 3.12+ z [uv](https://docs.astral.sh/uv/) oraz darmowy klucz z https://console.groq.com.

```bash
cd backend
cp .env.example .env   # wpisz GROQ_API_KEY
uv sync
uv run uvicorn main:app --port 8000
```

```bash
cd frontend
cp .env.example .env   # VITE_API_URL=http://localhost:8000
npm ci
npm run dev            # http://localhost:5173/pdf-insight/
```

### Zmienne środowiskowe

| Zmienna | Gdzie | Opis |
| --- | --- | --- |
| `GROQ_API_KEY` | backend (sekret Vercel) | klucz API Groq, nigdy we frontendzie ani w repo |
| `GROQ_MODELS` | backend | modele w kolejności użycia, oddzielone przecinkami |
| `GROQ_OCR_MODEL` | backend | model czytający obrazy (OCR skanów), domyślnie `qwen/qwen3.8-27b` |
| `ALLOWED_ORIGINS` | backend | domeny dopuszczone przez CORS, np. `https://sjakubicz.github.io` |
| `VITE_API_URL` | frontend (zmienna repozytorium GitHub) | publiczny adres backendu |

## Znane ograniczenia

- **Długie dokumenty:** analizowane jest pierwsze ok. 33–36 tys. znaków (ok. 11–12 stron), bo darmowy limit
  to 8000 tokenów/min na model. Dalsza część jest pomijana, a strona to sygnalizuje (`partialAnalysis`).
- **OCR** czyta tylko 3 pierwsze strony skanu (limit tokenów obrazu) i zależy od jakości skanu.
- **Darmowy limit Groq jest wspólny dla wszystkich użytkowników demo** (8000 tokenów/min i 200 000 tokenów/dobę
  na model). Przy wielu analizach możliwe jest czekanie, częściowy wynik długiego dokumentu albo komunikat
  „Usługa AI jest chwilowo przeciążona”. Gdy główny model wyczerpie limit, analizy przejmują pozostałe modele.
- **Limit zapytań jest w pamięci instancji serverless,** więc przy wielu instancjach Vercel jest przybliżony.
- **Historia** zawiera wyniki analiz w localStorage tej przeglądarki (z przyciskiem „Wyczyść historię”).
- **Poufność:** tekst (a przy skanie obrazy stron) trafia do zewnętrznego API (Groq). Dla poufnych dokumentów
  użyłbym własnego serwera z vLLM; ten sam kod działa po zmianie `GROQ_API_URL` i nazw modeli.
- Liczba zdań podsumowania (3–5) jest wymuszana w prompcie, a nie walidowana kodem.

Praca z AI jest opisana w [AI_LOG.md](AI_LOG.md).
