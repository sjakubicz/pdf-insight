// Pełny adres endpointu backendu. Ukośnik z końca adresu backendu jest usuwany, bo
// "https://api.pl/" + "/analyze" dałoby "//analyze", a serwer odpowiada na to
// przekierowaniem, którego przeglądarka nie przepuszcza w zapytaniu CORS.
export const toApiUrl = (apiBaseUrl: string, path: string): string =>
    `${apiBaseUrl.replace(/\/+$/, '')}${path}`;
