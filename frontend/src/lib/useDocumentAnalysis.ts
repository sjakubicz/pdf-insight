// Hook React ze stanem strony: pusty -> ładowanie -> wynik albo błąd.
import { useState } from 'react';
import type { MessageId } from '../i18n/locales';
import { analysisSaved } from '../store/historySlice';
import { useAppDispatch } from '../store/store';
import type { Analysis } from './analysisSchema';
import { analyzePdfFile } from './analyzePdfFile';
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
    const dispatch = useAppDispatch();

    const showStep = (stepId: MessageId): void => setState({ status: 'loading', stepId });

    const analyzeFile = async (file: File): Promise<void> => {
        const fileProblem = findPdfFileProblem(file);
        if (fileProblem) {
            setState({ status: 'error', messageId: fileProblem, fileToRetry: null });
            return;
        }
        try {
            const analysis = await analyzePdfFile(file, showStep);
            setState({ status: 'success', analysis });
            dispatch(analysisSaved(analysis));
        } catch (error) {
            const messageId = toUserMessageId(error);
            setState({ status: 'error', messageId, fileToRetry: file });
        }
    };

    // Wynik z historii jest już sprawdzony schematem, więc pokazujemy go od razu.
    const showSavedAnalysis = (analysis: Analysis): void =>
        setState({ status: 'success', analysis });
    // Powrót do stanu pustego, czyli do wyboru nowego pliku.
    const startOver = (): void => setState({ status: 'empty' });

    return { state, analyzeFile, showSavedAnalysis, startOver };
};
