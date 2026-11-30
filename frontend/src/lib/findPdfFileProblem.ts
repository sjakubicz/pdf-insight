// Sprawdzenie pliku przed odczytem (F-01): tylko PDF, maksymalnie 10 MB.
import type { MessageId } from '../i18n/locales';

export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024;

// Zwraca identyfikator komunikatu o problemie albo null, gdy plik jest w porządku.
export const findPdfFileProblem = (file: File): MessageId | null => {
    // Niektóre systemy nie podają typu pliku, dlatego sprawdzamy też rozszerzenie.
    const looksLikePdf =
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!looksLikePdf) return 'error.notPdf';
    if (file.size === 0) return 'error.emptyFile';
    if (file.size > MAX_PDF_SIZE_BYTES) return 'error.tooBig';
    return null;
};
