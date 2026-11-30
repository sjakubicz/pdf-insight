// "2026-09-01" -> obiekt Date o północy czasu lokalnego.
// Bez "T00:00:00" przeglądarka przyjęłaby północ UTC i w Polsce/USA mógłby wyjść inny dzień.
export const isoDateToLocalDate = (isoDate: string): Date => new Date(`${isoDate}T00:00:00`);
