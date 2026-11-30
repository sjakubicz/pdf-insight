# AI_LOG: praca z AI przy PDF Insight

## Narzędzia

- **Claude Code** (aplikacja desktopowa, model Claude Opus 5.5): analiza briefu, wybór dostawców,
  kod frontendu i backendu, testy, dokumentacja.
- **Playwright** (sterowany przez Claude Code): testy E2E w przeglądarce na lokalnym buildzie i na demo.
- **Groq API**: LLM w samej aplikacji.

## Kluczowe prompty

1. „Drugi plik jest oznaczony jako poufne, więc nie wrzucam go Tobie. Zróbmy przez darmowe API LLM,
   żeby działało nawet po wyłączeniu komputera, ale zostaw notatkę, że w prawdziwej aplikacji lepiej
   byłoby to robić na naszym serwerze z vLLM.”
   Testy szły więc na własnych, fikcyjnych PDF-ach, a decyzja jest opisana w README.
2. „React + TypeScript + GitHub Pages, backend w Pythonie z FastAPI. Kod prosty, max 50 linijek na plik.
   Funkcje w React strzałkowe, komponenty typowane przez `FC`. Najpierw bez komentarzy, nazwy mają
   opisywać same siebie, potem weryfikacja i komentarze.”
3. „Wersja minimum: wszystko z MUST ma działać i ma być porządnie przetestowane.”
4. „Stylowanie strony zrób w Chakra UI 3.38.0, zachowaj jak najwięcej stylu domyślnego, motyw ciemny.
   Zrób wersję polską i angielską używając intl (w kodzie tylko FormattedMessage). Wcięcia 4 spacje.”
5. Research darmowego LLM API i darmowego hostingu FastAPI. Kryteria: działa 14 dni bez mojego komputera,
   wynik w < 30 s, klucz tylko na serwerze. Wynik: Groq + Vercel (Render odpadł przez ok. 50 s budzenia).

## Gdzie AI się pomyliło i jak to poprawiłem

1. **Nieistniejący model.** AI wpisało `llama-3.3-70b-versatile`, którego Groq już nie ma.
   Wykryte przez pobranie listy modeli z API. Porównałem 3 dostępne modele i wybrałem `gpt-oss-120b`.
2. **Narzędzia niezgodne z briefem.** Szablon Vite ma `oxlint` zamiast ESLint + Prettier oraz TypeScript 7,
   którego `typescript-eslint` nie wspiera. Podmieniłem linter i przypiąłem TS 6.0.
3. **Rozjechany widok na telefonie.** Podgląd JSON rozpychał stronę do 4732 px przy ekranie 360 px.
   Wyłapał to test E2E. Poprawka: `min-width: 0` w siatce i zawijanie linii JSON.
4. **Fałszywe wykrywanie błędu AI.** Fraza `json_validate_failed` była szukana w każdej odpowiedzi,
   także w poprawnej. Teraz tylko przy statusie 400.
5. **Limit rozmiaru do obejścia.** Opierał się tylko na nagłówku `Content-Length`.
   Dodałem maksymalną długość tekstu w schemacie zapytania.
6. **Niepełna ochrona przed prompt injection.** Usuwany był tylko `</document>` małymi literami.
   Teraz oba tagi, bez względu na wielkość liter.
7. **Darmowy limit tokenów.** Po kilku analizach pod rząd Groq zwracał 429. Limity są osobne dla każdego
   modelu, więc przy 429 backend przechodzi na kolejny model.
8. **Demo nie działało po wdrożeniu.** `VITE_API_URL` kończył się ukośnikiem, co dawało `//analyze`,
   przekierowanie 308 i blokadę CORS. Wyłapały to testy E2E na demo. Ukośnik jest teraz usuwany w kodzie.
9. **Poprawka zepsuła CI.** Testy w CI nie miały `VITE_API_URL` (brak `.env`). GitHub Actions zatrzymał
   deploy, więc zepsuta wersja nie trafiła na demo. Błąd odtworzyłem lokalnie bez `.env` i poprawiłem.
10. **Możliwie niezdefiniowana zmienna.** Pylance wskazał, że w pętli wyboru modelu `response` mogła nie istnieć.
    Pętla jest przepisana (`groq_api.py`).
11. **Przycisk rozpychał stronę na telefonie.** Po przejściu na Chakra UI napis
    „Pobierz umowa-…-insight.json” nie zawijał się i wystawał o 4 px na ekranie 360 px.
    Wyłapał to test E2E. Skróciłem napis do „Pobierz plik JSON”, bez zmiany domyślnego stylu przycisku.
12. **Wymóg 30 s nie był zagwarantowany.** Limit jednej odpowiedzi AI wynosił 25 s, a przy ponownej próbie
    najgorszy przypadek dawał ok. 50 s. Do tego `timeout` w httpx liczy osobno każdą fazę zapytania, a nie
    całość. Poprawka: twardy limit 12 s na całe zapytanie (`asyncio.timeout`), 30 s we frontendzie
    i osobny komunikat „Analiza trwa zbyt długo”. Sprawdzone testem z serwerem, który nie odpowiada.
