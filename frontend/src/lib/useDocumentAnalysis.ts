// Hook React z całym przepływem: sprawdź plik -> odczytaj tekst -> analiza AI -> wynik.
import { useState } from 'react';
import { analyzeDocument } from '../api/analyzeDocument';
import type { MessageId } from '../i18n/locales';
import type { Analysis } from './analysisSchema';
import { extractPdfText } from './extractPdfText';
import { findPdfFileProblem } from './findPdfFileProblem';
import { toUserMessageId } from './userFacingError';

// Aplikacja jest zawsze w dokładnie jednym z 4 stanów (F-06).
export type AnalysisState =
    | { status: 'empty' }
    | { status: 'loading'; stepId: MessageId }
    // fileToRetry = plik do ponowienia; null, gdy sam plik był zły i ponawianie nie ma sensu.
    | { status: 'error'; messageId: MessageId; fileToRetry: File | null }
    | { status: 'success'; analysis: Analysis };

export const useDocumentAnalysis = () => {
    const [state, setState] = useState<AnalysisState>({ status: 'empty' });

    const analyzeFile = async (file: File): Promise<void> => {
        const fileProblem = findPdfFileProblem(file);
        if (fileProblem) {
            setState({ status: 'error', messageId: fileProblem, fileToRetry: null });
            return;
        }
        try {
            setState({ status: 'loading', stepId: 'loading.readingPdf' });
            const pdf = await extractPdfText(file);
            setState({ status: 'loading', stepId: 'loading.analyzing' });
            const analysis = await analyzeDocument({ fileName: file.name, ...pdf });
            setState({ status: 'success', analysis });
        } catch (error) {
            const messageId = toUserMessageId(error);
            setState({ status: 'error', messageId, fileToRetry: file });
        }
    };

    // Powrót do stanu pustego, czyli do wyboru nowego pliku.
    const startOver = (): void => setState({ status: 'empty' });

    return { state, analyzeFile, startOver };
};
