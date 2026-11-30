// Główny komponent: pokazuje jeden z 4 stanów aplikacji (pusty, ładowanie, błąd, wynik).
import type { FC } from 'react';
import { AnalysisView } from './components/AnalysisView';
import { AppHeader } from './components/AppHeader';
import { ErrorState } from './components/ErrorState';
import { FileDropzone } from './components/FileDropzone';
import { LoadingState } from './components/LoadingState';
import { PrivacyNotice } from './components/PrivacyNotice';
import { useDocumentAnalysis } from './lib/useDocumentAnalysis';

// Zwraca akcję "spróbuj ponownie" dla pliku albo null, gdy nie ma czego ponawiać.
const retryActionFor = (file: File | null, analyze: (file: File) => void) =>
  file ? () => analyze(file) : null;

export const App: FC = () => {
  const { state, analyzeFile, startOver } = useDocumentAnalysis();

  // "void" = świadomie nie czekamy tu na wynik; hook sam zmieni stan aplikacji.
  const analyzeFileInBackground = (file: File): void => {
    void analyzeFile(file);
  };

  return (
    <div className="app">
      <AppHeader />
      <main>
        {state.status === 'empty' && <FileDropzone onFileSelected={analyzeFileInBackground} />}
        {state.status === 'loading' && <LoadingState step={state.step} />}
        {state.status === 'error' && (
          <ErrorState
            message={state.message}
            onRetry={retryActionFor(state.fileToRetry, analyzeFileInBackground)}
            onChooseAnotherFile={startOver}
          />
        )}
        {state.status === 'success' && (
          <AnalysisView analysis={state.analysis} onAnalyzeAnother={startOver} />
        )}
      </main>
      <footer>
        <PrivacyNotice />
      </footer>
    </div>
  );
};
