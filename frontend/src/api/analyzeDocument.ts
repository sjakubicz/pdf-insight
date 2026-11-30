// Komunikacja z naszym backendem (FastAPI). Klucz API do AI zna tylko backend.
import { analysisSchema, type Analysis } from '../lib/analysisSchema';
import { UserFacingError } from '../lib/userFacingError';
import { messageForStatus } from './apiErrorMessages';
import { toAnalyzeUrl } from './analyzeUrl';

// Backend robi do 2 prób po max 25 s, więc czekamy trochę dłużej niż jedna próba.
const REQUEST_TIMEOUT_MS = 40_000;
// Serwer i tak analizuje tylko początek, więc nie wysyłamy setek stron tekstu.
const MAX_TEXT_CHARACTERS_TO_SEND = 100_000;

export interface AnalyzeRequest {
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
  } catch {
    throw new UserFacingError(
      'Brak połączenia z serwerem analizy. Sprawdź internet i spróbuj ponownie.',
    );
  }
};

export const analyzeDocument = async (request: AnalyzeRequest): Promise<Analysis> => {
  const response = await sendToApi(request);
  if (!response.ok) {
    throw new UserFacingError(messageForStatus(response.status));
  }
  // F-04: wynik pokazujemy tylko wtedy, gdy przejdzie walidację schematu.
  const validation = analysisSchema.safeParse(await response.json());
  if (!validation.success) {
    throw new UserFacingError('Wynik analizy ma niepoprawny format. Spróbuj ponownie.');
  }
  return validation.data;
};
