// Komunikacja z naszym backendem (FastAPI). Klucz API do AI zna tylko backend.
import { analysisSchema, type Analysis } from '../lib/analysisSchema';
import { UserFacingError } from '../lib/userFacingError';
import { messageIdForStatus } from './apiErrorMessages';
import { toAnalyzeUrl } from './analyzeUrl';

// Wymóg z briefu: wynik w mniej niż 30 s. Backend kończy w tym czasie
// (max 2 próby po 12 s), a gdyby nie zdążył, pokazujemy błąd z ponowieniem.
const REQUEST_TIMEOUT_MS = 30_000;
// Serwer i tak analizuje tylko początek, więc nie wysyłamy setek stron tekstu.
const MAX_TEXT_CHARACTERS_TO_SEND = 100_000;

interface AnalyzeRequest {
    fileName: string;
    pages: number;
    text: string;
}

const sendToApi = async (request: AnalyzeRequest): Promise<Response> => {
    const limitedRequest = { ...request, text: request.text.slice(0, MAX_TEXT_CHARACTERS_TO_SEND) };
    try {
        // Adres backendu pochodzi ze zmiennej VITE_API_URL ustawianej przy budowaniu.
        return await fetch(toAnalyzeUrl(import.meta.env.VITE_API_URL), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(limitedRequest),
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
    } catch (error) {
        // TimeoutError = serwer nie zdążył w 30 s; każdy inny błąd = brak połączenia.
        const timedOut = error instanceof DOMException && error.name === 'TimeoutError';
        throw new UserFacingError(timedOut ? 'error.timeout' : 'error.network');
    }
};

export const analyzeDocument = async (request: AnalyzeRequest): Promise<Analysis> => {
    const response = await sendToApi(request);
    if (!response.ok) {
        throw new UserFacingError(messageIdForStatus(response.status));
    }
    // F-04: wynik pokazujemy tylko wtedy, gdy przejdzie walidację schematu.
    const validation = analysisSchema.safeParse(await response.json());
    if (!validation.success) {
        throw new UserFacingError('error.invalidResult');
    }
    return validation.data;
};
