# AI_LOG: praca z AI przy PDF Insight

## Narzędzia

| Narzędzie | Do czego |
| --- | --- |
| **Claude Code** (aplikacja desktopowa, model Claude Opus 5.5) | analiza briefu, wybór dostawców, kod frontendu i backendu, testy, dokumentacja |
| **Playwright** (sterowany przez Claude Code) | testy E2E w przeglądarce: wszystkie punkty MUST, 360 px, klawiatura, prompt injection |
| **Groq API** | LLM w samej aplikacji (`gpt-oss-120b` + modele zapasowe) |

## Jak pracowałem

1. Najpierw zasady, potem kod: maks. 50 linii na plik, samoopisujące się nazwy, funkcje strzałkowe,
   komponenty typowane `FC`, standardy z briefu.
2. Kod powstał najpierw **bez komentarzy**. Nazwy miały go tłumaczyć same. Dopiero gotowy kod
   przeszedł przegląd i dostał komentarze. Przegląd znalazł 4 błędy (punkty 4–6 poniżej).
3. Każdy punkt MUST jest sprawdzony testem: jednostkowym (Vitest, pytest) albo E2E (Playwright),
   na buildzie produkcyjnym z prawdziwym LLM.

## Kluczowe prompty

1. **Start i poufność:**
   „Drugi plik jest oznaczony jako poufne, więc nie wrzucam go Tobie. Zróbmy przez darmowe API LLM,
   żeby działało nawet po wyłączeniu komputera, ale zostaw notatkę, że w prawdziwej aplikacji lepiej
   byłoby to robić na naszym serwerze z vLLM.”
   W efekcie testy działały na własnych, fikcyjnych PDF-ach (`samples/`), a decyzja jest opisana w README.
2. **Stack i styl kodu:**
   „React + TypeScript + GitHub Pages, backend w Pythonie z FastAPI. Kod prosty, max 50 linijek na plik,
   tak przejrzysty, żeby każdy zrozumiał. Funkcje w React strzałkowe, komponenty typowane przez `FC`.
   Najpierw bez komentarzy, nazwy mają opisywać same siebie, potem weryfikacja i komentarze.”
3. **Zakres:**
   „Wersja minimum: wszystko z MUST ma działać i ma być porządnie przetestowane. SHOULD i COULD na razie pomijamy.”
4. **Wybór dostawców:** zlecony research darmowego LLM API i darmowego hostingu FastAPI.
   Kryteria: działa 14 dni bez mojego komputera, odpowiedź w < 30 s, klucz tylko na serwerze.
   Wynik: Groq + Vercel (Render odpadł przez usypianie i ok. 50 s budzenia).

## Gdzie AI się pomyliło i jak to poprawiłem

1. **Nieistniejący model.** AI domyślnie wpisało `llama-3.3-70b-versatile`, który zniknął już z Groq.
   Wykryte przez pobranie listy modeli z API przed pierwszym testem. Porównałem 3 dostępne modele
   na tej samej umowie i wybrałem `gpt-oss-120b`.
2. **Narzędzia niezgodne z briefem.** Nowy szablon Vite ma `oxlint` zamiast wymaganego ESLint + Prettier
   oraz TypeScript 7, którego `typescript-eslint` jeszcze nie wspiera. Podmieniłem linter i przypiąłem TS 6.0.
3. **Rozjechany widok na telefonie.** Podgląd JSON (`<pre>`) rozpychał siatkę wyników do 4732 px szerokości
   na ekranie 360 px. Wyłapał to test E2E sprawdzający poziomy scroll. Poprawka: `min-width: 0` dla elementów
   siatki i zawijanie linii JSON.
4. **Fałszywe wykrywanie błędu AI.** Backend szukał frazy `json_validate_failed` w każdej odpowiedzi,
   więc dokument zawierający tę frazę zostałby uznany za błąd. Teraz sprawdzana jest tylko przy statusie 400.
5. **Limit rozmiaru do obejścia.** Limit opierał się wyłącznie na nagłówku `Content-Length`, którego
   klient może nie wysłać. Dodałem drugi limit: maksymalną długość tekstu w schemacie zapytania.
6. **Niepełna ochrona przed prompt injection.** Usuwany był tylko `</document>` małymi literami.
   Teraz usuwane są tagi otwierające i zamykające bez względu na wielkość liter (jest na to test).
7. **Darmowy limit tokenów.** Po serii testów Groq zwrócił 429 (8000 tokenów/min). Rekruter testujący
   2–3 pliki pod rząd mógłby trafić na błąd. Limity są liczone osobno dla każdego modelu, więc dodałem
   automatyczne przełączanie na kolejny model przy 429 (z testem) i zmniejszyłem fragment tekstu do 15 000 znaków.

8. **Demo nie działało po wdrożeniu.** Adres backendu w `VITE_API_URL` kończył się ukośnikiem,
   więc frontend wołał `…vercel.app//analyze`. Vercel odpowiadał przekierowaniem 308, a przeglądarka
   nie przepuszcza przekierowań w preflight CORS. Lokalnie tego nie było widać. Wyłapał to dopiero ten sam
   zestaw testów E2E puszczony na publicznym demo. Poprawka w kodzie (`api/analyzeUrl.ts` + test),
   żeby ukośnik w konfiguracji nie mógł już zepsuć aplikacji.
9. **Poprawka zepsuła CI.** Nowy kod wywoływał `.replace()` na `VITE_API_URL`, które w CI nie istnieje
   (nie ma tam pliku `.env`). Lokalnie testy przechodziły, bo `.env` był na dysku. GitHub Actions zatrzymał
   deploy na etapie lint/test, więc zepsuta wersja nie trafiła na demo. Odtworzyłem błąd lokalnie bez `.env`
   i ustawiłem stały adres testowy w konfiguracji Vitest.
10. **Backend świecił na czerwono w VS Code.** AI nie dodało konfiguracji edytora, więc VS Code używał
    systemowego Pythona 3.8 bez FastAPI (44 błędy). Pyright, czyli silnik Pylance, znalazł też realną usterkę:
    w pętli wyboru modelu zmienna `response` mogła być niezdefiniowana. Poprawki: `.vscode/settings.json`
    i `pyrightconfig.json` wskazujące `backend/.venv`, przepisana pętla (`groq_api.py`), testy na `monkeypatch`
    (przywraca podmienione funkcje po teście) i pyright w CI. Wynik: 0 błędów.

## Weryfikacja

- Frontend: `tsc` strict bez błędów, ESLint + Prettier, 20 testów Vitest (schemat Zod, walidacja pliku, obsługa API, adres API).
- Backend: ruff, pyright (0 błędów), 18 testów pytest (schemat, ponowna próba, limity, CORS, prompt injection, przełączanie modeli).
- E2E (Playwright, build produkcyjny, prawdziwy LLM): upload i drag & drop, odrzucenie nie-PDF, > 10 MB,
  uszkodzonego PDF i skanu, analiza w 1–4 s, podgląd i pobranie `.json` zgodnego ze schematem,
  błąd sieci z ponowieniem, odrzucenie wyniku niezgodnego ze schematem, prompt injection, klawiatura,
  360 px bez poziomego scrolla, 30-stronicowy dokument z ostrzeżeniem o przycięciu.
