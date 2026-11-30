# PDF Insight

Aplikacja webowa, która wczytuje PDF, tworzy jego krótkie podsumowanie (3–5 zdań, w języku dokumentu)
i zamienia treść w uporządkowane dane JSON zgodne ze schematem z briefu.

**Demo:** https://sjakubicz.github.io/pdf-insight/

<img src="docs/screenshot-desktop.png" alt="Wynik analizy przykładowej umowy na komputerze" width="560"> <img src="docs/screenshot-mobile.png" alt="Ten sam wynik na ekranie 360 px" width="200">

Przykładowe pliki do przetestowania są w [`samples/`](samples/). Wszystkie są **fikcyjne**:
umowa PL, faktura EN, notatka z próbą prompt injection oraz skan bez warstwy tekstowej.

## Architektura

```
Przeglądarka (React, GitHub Pages)        Backend (FastAPI, Vercel)          AI (Groq)
1. walidacja pliku (PDF, ≤ 10 MB)   ──►   4. limit zapytań i rozmiaru   ──►   5. LLM w trybie JSON
2. odczyt tekstu pdf.js (lokalnie)        6. walidacja Pydantic + 1 retry
3. wysyłka samego tekstu                  7. zwrot JSON
8. walidacja Zod → widok → pobranie .json
```

| Warstwa | Pliki | Rola |
| --- | --- | --- |
| `frontend/src/components/` | komponenty React (`FC`, funkcje strzałkowe) | widok i stany: pusty, ładowanie, błąd, wynik |
| `frontend/src/lib/` | odczyt PDF, schemat Zod, hook przepływu, formatowanie | logika bez UI |
| `frontend/src/api/` | `analyzeDocument.ts` | jedyne miejsce, które woła backend |
| `backend/` | `main.py` → `analyzer.py` → `llm_client.py` → `groq_api.py` | proxy do AI; tylko ono zna klucz API |

## Podjęte decyzje

- **PDF czytany w przeglądarce (pdf.js), na serwer idzie tylko tekst.** Mniej danych w sieci,
  sam plik nie opuszcza komputera użytkownika, a backend jest prosty i tani.
- **Backend: Python + FastAPI na Vercel.** Darmowy plan, bez usypiania instancji (Render usypia
  i budzi się ok. 50 s, co łamie wymóg „wynik w < 30 s”). Klucz API jest w zmiennych środowiskowych Vercel.
- **LLM: Groq (darmowy tier, bez karty).** Odpowiedź w 2–4 s. Model `openai/gpt-oss-120b`,
  `temperature: 0`, tryb JSON. Darmowy limit to 8000 tokenów/min **na model**, więc przy przeciążeniu
  (HTTP 429) backend przełącza się kolejno na `qwen/qwen3.8-27b` i `openai/gpt-oss-20b`.
- **Walidacja dwa razy:** Pydantic na backendzie (z 1 ponowną próbą, w której model dostaje opis błędu)
  oraz Zod na frontendzie przed wyświetleniem. `fileName` i `pages` wpisuje kod, nie AI.
- **Ochrona przed prompt injection:** treść PDF jest w tagach `<document>` oznaczonych jako dane,
  tagi w treści są usuwane, wynik musi przejść schemat, a React wyświetla go jako tekst
  (bez `dangerouslySetInnerHTML`). Przetestowane na `samples/notatka-prompt-injection.pdf`.
- **Bezpieczeństwo API:** CORS tylko dla domeny demo, limit 10 zapytań/min na IP, limit rozmiaru zapytania.
- **Prostota kodu:** maks. 50 linii na plik (pilnuje tego reguła ESLint `max-lines`), nazwy opisują
  działanie, komentarze po polsku. Jedna strona, więc bez routera (nie trzeba `HashRouter`/`404.html`).

## Uruchomienie lokalne

Wymagania: Node 22+, Python 3.12+ i [uv](https://docs.astral.sh/uv/), darmowy klucz z https://console.groq.com.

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

Testy i jakość kodu:

```bash
cd frontend && npm run lint && npm test && npm run build
cd backend && uv run ruff check . && uv run pytest
```

### Zmienne środowiskowe

| Zmienna | Gdzie | Opis |
| --- | --- | --- |
| `GROQ_API_KEY` | backend (sekret Vercel) | klucz API Groq, **nigdy** we frontendzie ani w repo |
| `GROQ_MODELS` | backend | modele w kolejności użycia (oddzielone przecinkami) |
| `ALLOWED_ORIGINS` | backend | domeny, które mogą wołać API (CORS), np. `https://sjakubicz.github.io` |
| `VITE_API_URL` | frontend (zmienna repozytorium GitHub) | publiczny adres backendu |

## CI/CD

- `.github/workflows/frontend.yml`: **lint → build → deploy** na GitHub Pages przy pushu do `main`.
- `.github/workflows/backend.yml`: ruff i pytest.
- Backend wdraża Vercel (katalog `backend/`).

## Znane ograniczenia

- **Długie dokumenty:** analizowane jest pierwsze ok. 15 000 znaków (ok. 5–6 stron), żeby zmieścić się
  w darmowym limicie tokenów. Aplikacja pokazuje wtedy ostrzeżenie. Dzielenie na fragmenty (F-08) nie jest zrobione.
- **Skany bez warstwy tekstowej** nie są obsługiwane (brak OCR, F-10). Aplikacja wyświetla komunikat.
- **Limit zapytań jest w pamięci instancji serverless:** przy wielu instancjach Vercel jest przybliżony.
  W produkcji użyłbym współdzielonego magazynu (np. Redis).
- **Darmowy limit Groq** (8000 tokenów/min na model) może przy dużym ruchu dać komunikat
  „Usługa AI jest chwilowo przeciążona”.
- **Poufność:** tekst trafia do zewnętrznego API (Groq). W wersji produkcyjnej dla poufnych dokumentów
  użyłbym własnego serwera z vLLM. Ten sam kod działa wtedy po zmianie `GROQ_API_URL` i `GROQ_MODELS`.
- Liczba zdań podsumowania (3–5) jest wymuszana w prompcie, a nie walidowana kodem.

Praca z AI jest opisana w [AI_LOG.md](AI_LOG.md).
