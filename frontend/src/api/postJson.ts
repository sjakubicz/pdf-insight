// Wysłanie danych JSON do naszego backendu (FastAPI) z limitem czasu.
// Klucz API do AI zna tylko backend - frontend go nigdy nie widzi.
import { UserFacingError } from '../lib/userFacingError';
import { messageIdForStatus } from './apiErrorMessages';
import { toApiUrl } from './apiUrl';

// Wymóg z briefu: wynik w mniej niż 30 s. Backend kończy w tym czasie
// (max 2 próby po 12 s), a gdyby nie zdążył, pokazujemy błąd z ponowieniem.
const REQUEST_TIMEOUT_MS = 30_000;

const sendRequest = async (path: string, body: unknown): Promise<Response> => {
    try {
        // Adres backendu pochodzi ze zmiennej VITE_API_URL ustawianej przy budowaniu.
        return await fetch(toApiUrl(import.meta.env.VITE_API_URL, path), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
    } catch (error) {
        // TimeoutError = serwer nie zdążył w 30 s; każdy inny błąd = brak połączenia.
        const timedOut = error instanceof DOMException && error.name === 'TimeoutError';
        throw new UserFacingError(timedOut ? 'error.timeout' : 'error.network');
    }
};

// Zwraca odpowiedź jako niesprawdzony JSON (unknown) - sprawdza ją wywołujący (Zod).
export const postJson = async (path: string, body: unknown): Promise<unknown> => {
    const response = await sendRequest(path, body);
    if (!response.ok) {
        throw new UserFacingError(messageIdForStatus(response.status));
    }
    return response.json();
};
