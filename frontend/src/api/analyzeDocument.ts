// Analiza tekstu dokumentu przez backend (AI) i sprawdzenie wyniku schematem.
import { analysisSchema, type Analysis } from '../lib/analysisSchema';
import { UserFacingError } from '../lib/userFacingError';
import { postJson } from './postJson';

// Serwer analizuje maks. ok. 12 stron tekstu, więc nie wysyłamy setek stron.
const MAX_TEXT_CHARACTERS_TO_SEND = 100_000;

interface AnalyzeRequest {
    fileName: string;
    pages: number;
    text: string;
}

export const analyzeDocument = async (request: AnalyzeRequest): Promise<Analysis> => {
    const limitedText = request.text.slice(0, MAX_TEXT_CHARACTERS_TO_SEND);
    const answer = await postJson('/analyze', { ...request, text: limitedText });
    // F-04: wynik pokazujemy tylko wtedy, gdy przejdzie walidację schematu.
    const validation = analysisSchema.safeParse(answer);
    if (!validation.success) {
        throw new UserFacingError('error.invalidResult');
    }
    return validation.data;
};
