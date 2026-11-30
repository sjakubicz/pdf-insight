// Adres endpointu analizy. Ukośnik z końca adresu backendu jest usuwany, bo
// "https://api.pl/" + "/analyze" dałoby "//analyze", a serwer odpowiada na to
// przekierowaniem, którego przeglądarka nie przepuszcza w zapytaniu CORS.
export const toAnalyzeUrl = (apiBaseUrl: string): string =>
    `${apiBaseUrl.replace(/\/+$/, '')}/analyze`;
