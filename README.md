# PDF Insight

Aplikacja webowa, która wczytuje PDF, tworzy jego krótkie podsumowanie i zamienia treść
w uporządkowane dane JSON zgodne ze schematem z briefu.

**Demo:** https://sjakubicz.github.io/pdf-insight/

![Wynik analizy przykładowej umowy](docs/screenshot-desktop.png)

## Architektura

```
Przeglądarka (React, GitHub Pages)        Backend (FastAPI, Vercel)          AI (Groq)
1. walidacja pliku (PDF, ≤ 10 MB)   ──►   4. limit zapytań i rozmiaru   ──►   5. LLM w trybie JSON
2. odczyt tekstu pdf.js (lokalnie)        6. walidacja Pydantic + 1 retry
3. wysyłka samego tekstu                  7. zwrot JSON
8. walidacja Zod → widok → pobranie .json
```

- `frontend/src/components/`: widoki i stany (pusty, ładowanie, błąd, wynik) w Chakra UI.
- `frontend/src/i18n/`: tłumaczenia PL i EN (react-intl).
- `frontend/src/lib/`: odczyt PDF, schemat Zod, przepływ analizy.
- `frontend/src/api/`: wywołanie backendu.
- `backend/`: `main.py` → `analyzer.py` → `llm_client.py` → `groq_api.py`. Tylko backend zna klucz API.

## Podjęte decyzje

- **PDF czytany w przeglądarce (pdf.js), na serwer idzie tylko tekst.** Sam plik nie opuszcza komputera użytkownika.
- **Backend: Python + FastAPI na Vercel.** Darmowy plan bez usypiania instancji (Render budzi się ok. 50 s,
  co łamie wymóg wyniku w < 30 s). Klucz API jest w zmiennych środowiskowych Vercel.
- **LLM: Groq (darmowy plan).** Model `openai/gpt-oss-120b`, `temperature: 0`, tryb JSON, odpowiedź w 2–4 s.
  Darmowy limit to 8000 tokenów/min na model, więc przy przeciążeniu (HTTP 429) backend przechodzi
  na `qwen/qwen3.8-27b`, a potem `openai/gpt-oss-20b`.
- **Wynik w < 30 s (Definition of Done):** jedno zapytanie do AI ma twardy limit 12 s, a analiza robi
  maks. 2 próby. Frontend czeka maks. 30 s i potem pokazuje błąd z ponowieniem. Zwykle wynik jest po 2–4 s.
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
| `ALLOWED_ORIGINS` | backend | domeny dopuszczone przez CORS, np. `https://sjakubicz.github.io` |
| `VITE_API_URL` | frontend (zmienna repozytorium GitHub) | publiczny adres backendu |

## Znane ograniczenia

- **Długie dokumenty:** analizowane jest tylko pierwsze ok. 15 000 znaków (ok. 5–6 stron), żeby zmieścić się
  w darmowym limicie tokenów. Brak dzielenia na fragmenty (F-08).
- **Skany bez warstwy tekstowej** nie są obsługiwane (brak OCR, F-10). Aplikacja wyświetla wtedy komunikat.
- **Limit zapytań jest w pamięci instancji serverless,** więc przy wielu instancjach Vercel jest przybliżony.
- **Darmowy limit Groq** może przy dużym ruchu dać komunikat „Usługa AI jest chwilowo przeciążona”.
- **Poufność:** tekst trafia do zewnętrznego API (Groq). Dla poufnych dokumentów użyłbym własnego serwera z vLLM.
  Ten sam kod działa wtedy po zmianie `GROQ_API_URL` i `GROQ_MODELS`.
- Liczba zdań podsumowania (3–5) jest wymuszana w prompcie, a nie walidowana kodem.

Praca z AI jest opisana w [AI_LOG.md](AI_LOG.md).
