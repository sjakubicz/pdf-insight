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
5. „Sprawdź, czy da się robić OCR qwenem, i dodaj go dla skanów. Historia analiz w Redux z persist.
   Obsłuż długie dokumenty w sensowny sposób. Jeśli coś zagrażałoby MUST, tego nie rób.
   Potem przetestuj jeszcze raz pod kątem kryteriów oceny.”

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
13. **Zmyślanie przy bardzo krótkich dokumentach.** Schemat wymaga 3–5 zdań i 3–7 punktów, więc przy PDF
    z samym tytułem model dopisał nieistniejące „terminy i wymagania techniczne”. Prompt każe teraz w takim
    przypadku napisać, co dokument faktycznie zawiera i że innych informacji brak. Sprawdzone na 4 krótkich
    i 3 normalnych dokumentach.
14. **Brak przełączania przy awarii modelu.** Kolejny model był używany tylko przy limicie (429).
    Teraz także przy wycofanym modelu (404) i awarii po stronie Groq (5xx), żeby demo przetrwało 14 dni.
15. **Po cichu pomijany fragment długiego dokumentu.** Gdy fragment trafił na wyczerpany limit AI, znikał z wyniku
    bez żadnej informacji (w teście zniknęła jedna z 4 firm). Teraz backend czeka na odnowienie limitu,
    a gdy część i tak nie zdąży, wynik ma `partialAnalysis: true` i stronę z ostrzeżeniem.
16. **Domyślny limit httpx 5 s.** Przy zmianie limitu czasu AI usunęło parametr `timeout` z klienta httpx,
    zakładając, że wystarczy `asyncio.timeout`. httpx ma jednak własne domyślne 5 s na fazę, więc odpowiedź
    dłuższa niż 5 s kończyłaby się błędem. Test z serwerem odpowiadającym po 6 s pada na starym kodzie
    i przechodzi na poprawionym.
17. **OCR zmyślał treść.** Na obrazie z samymi szarymi ramkami (bez tekstu) model „przepisał” całą stronę
    internetową, a analiza pokazała ją jako wynik. Prompt OCR każe teraz przepisywać tylko widoczne znaki
    i zwracać `NO_TEXT`. Sprawdzone na dokładnie tym obrazie, który wysyła przeglądarka.
18. **Biblioteka działała w typach, nie w przeglądarce.** Import `redux-persist/lib/storage` (CommonJS)
    przechodził TypeScript i lint, ale w Vite strona się nie renderowała (`storage.getItem is not a function`).
    Poprawka: wersja ESM `redux-persist/es/storage`. Do tego typy redux-persist 6 gubią typ stanu
    w `configureStore` (wychodzi `any`), więc typ stanu jest podany jawnie.
