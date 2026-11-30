// Odczyt tekstu ze skanu (OCR, F-10): wysyłamy obrazy stron, dostajemy tekst.
import { z } from 'zod';
import { UserFacingError } from '../lib/userFacingError';
import { postJson } from './postJson';

const ocrResultSchema = z.object({ text: z.string() });

export const readScannedText = async (pageImages: string[]): Promise<string> => {
    const validation = ocrResultSchema.safeParse(await postJson('/ocr', { images: pageImages }));
    if (!validation.success) {
        throw new UserFacingError('error.invalidResult');
    }
    return validation.data.text;
};
