// Zamiana surowych danych (kody, liczby, daty ISO) na tekst czytelny dla człowieka.
// Intl to wbudowane w przeglądarkę narzędzie do formatowania wg zasad danego języka.
const languageNames = new Intl.DisplayNames(['pl'], { type: 'language' });

// 12500, "PLN" -> "12 500,00 zł"
export const formatAmount = (value: number, currency: string): string =>
  new Intl.NumberFormat('pl-PL', { style: 'currency', currency }).format(value);

// "2026-09-01" -> "1 września 2026"
export const formatDate = (isoDate: string): string =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString('pl-PL', { dateStyle: 'long' });

// "en" -> "angielski"
export const formatLanguage = (languageCode: string): string =>
  languageNames.of(languageCode) ?? languageCode;
