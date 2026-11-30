// Strona aplikacji: pokazuje jeden z 4 stanów (pusty, ładowanie, błąd, wynik).
import { Container, Stack } from '@chakra-ui/react';
import type { FC } from 'react';
import type { Locale } from '../i18n/locales';
import { useDocumentAnalysis } from '../lib/useDocumentAnalysis';
import { AnalysisView } from './AnalysisView';
import { AppHeader } from './AppHeader';
import { ErrorState } from './ErrorState';
import { EmptyState } from './EmptyState';
import { LoadingState } from './LoadingState';
import { PrivacyNotice } from './PrivacyNotice';

interface AnalysisPageProps {
    locale: Locale;
    onLocaleChange: (locale: Locale) => void;
}

export const AnalysisPage: FC<AnalysisPageProps> = ({ locale, onLocaleChange }) => {
    const { state, analyzeFile, showSavedAnalysis, startOver } = useDocumentAnalysis();

    return (
        <Container maxW="4xl" py="8">
            <Stack gap="6">
                <AppHeader locale={locale} onLocaleChange={onLocaleChange} />
                <main>
                    {state.status === 'empty' && (
                        <EmptyState
                            onFileSelected={analyzeFile}
                            onOpenSavedAnalysis={showSavedAnalysis}
                        />
                    )}
                    {state.status === 'loading' && <LoadingState stepId={state.stepId} />}
                    {state.status === 'error' && (
                        <ErrorState
                            state={state}
                            onRetry={analyzeFile}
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
