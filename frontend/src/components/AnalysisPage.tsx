// Strona aplikacji: pokazuje jeden z 4 stanów (pusty, ładowanie, błąd, wynik).
import { Container, Stack } from '@chakra-ui/react';
import type { FC } from 'react';
import type { Locale } from '../i18n/locales';
import { useDocumentAnalysis } from '../lib/useDocumentAnalysis';
import { AnalysisView } from './AnalysisView';
import { AppHeader } from './AppHeader';
import { ErrorState } from './ErrorState';
import { FileDropzone } from './FileDropzone';
import { LoadingState } from './LoadingState';
import { PrivacyNotice } from './PrivacyNotice';

interface AnalysisPageProps {
    locale: Locale;
    onLocaleChange: (locale: Locale) => void;
}

export const AnalysisPage: FC<AnalysisPageProps> = ({ locale, onLocaleChange }) => {
    const { state, analyzeFile, startOver } = useDocumentAnalysis();

    // "void" = świadomie nie czekamy tu na wynik; hook sam zmieni stan aplikacji.
    const analyzeFileInBackground = (file: File): void => {
        void analyzeFile(file);
    };

    return (
        <Container maxW="4xl" py="8">
            <Stack gap="6">
                <AppHeader locale={locale} onLocaleChange={onLocaleChange} />
                <main>
                    {state.status === 'empty' && (
                        <FileDropzone onFileSelected={analyzeFileInBackground} />
                    )}
                    {state.status === 'loading' && <LoadingState stepId={state.stepId} />}
                    {state.status === 'error' && (
                        <ErrorState
                            state={state}
                            onRetry={analyzeFileInBackground}
                            onChooseAnotherFile={startOver}
                        />
                    )}
                    {state.status === 'success' && (
                        <AnalysisView analysis={state.analysis} onAnalyzeAnother={startOver} />
                    )}
                </main>
                <PrivacyNotice />
            </Stack>
        </Container>
    );
};
