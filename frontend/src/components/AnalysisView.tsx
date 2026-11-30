// Widok wyniku analizy (F-05): wszystkie sekcje jedna pod drugą.
import type { FC } from 'react';
import type { Analysis } from '../lib/analysisSchema';
import { DetailsGrid } from './DetailsGrid';
import { DocumentHeader } from './DocumentHeader';
import { JsonPreview } from './JsonPreview';
import { ResultSection } from './ResultSection';
import { TextList } from './TextList';

interface AnalysisViewProps {
  analysis: Analysis;
  onAnalyzeAnother: () => void;
}

export const AnalysisView: FC<AnalysisViewProps> = ({ analysis, onAnalyzeAnother }) => (
  <div className="results">
    <DocumentHeader document={analysis.document} />
    <ResultSection title="Podsumowanie">
      <p>{analysis.summary}</p>
    </ResultSection>
    <ResultSection title="Najważniejsze punkty">
      <TextList items={analysis.keyPoints} />
    </ResultSection>
    <DetailsGrid analysis={analysis} />
    <ResultSection title="Słowa kluczowe">
      <TextList items={analysis.keywords} />
    </ResultSection>
    <JsonPreview analysis={analysis} />
    <button type="button" className="button button--secondary" onClick={onAnalyzeAnother}>
      Analizuj inny plik
    </button>
  </div>
);
