// Cały przepływ dla jednego pliku: otwórz PDF -> odczytaj tekst
// (a gdy to skan - OCR) -> analiza AI. showStep pokazuje, co się teraz dzieje.
import { analyzeDocument } from '../api/analyzeDocument';
import { readScannedText } from '../api/readScannedText';
import type { MessageId } from '../i18n/locales';
import type { Analysis } from './analysisSchema';
import { extractPdfText, hasEnoughText } from './extractPdfText';
import { openPdf } from './openPdf';
import { renderPageImages } from './renderPageImages';
import { UserFacingError } from './userFacingError';

export const analyzePdfFile = async (
    file: File,
    showStep: (stepId: MessageId) => void,
): Promise<Analysis> => {
    showStep('loading.readingPdf');
    const pdf = await openPdf(file);
    let text = await extractPdfText(pdf);
    if (!hasEnoughText(text)) {
        // Brak warstwy tekstowej = skan. Odczytujemy tekst z obrazów stron (OCR).
        showStep('loading.readingScan');
        text = await readScannedText(await renderPageImages(pdf));
        if (!hasEnoughText(text)) {
            throw new UserFacingError('error.noTextLayer');
        }
    }
    showStep('loading.analyzing');
    return analyzeDocument({ fileName: file.name, pages: pdf.numPages, text });
};
