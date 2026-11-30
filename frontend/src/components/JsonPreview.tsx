// Podgląd danych JSON i przycisk pobrania pliku .json (F-05).
import type { FC } from 'react';
import type { Analysis } from '../lib/analysisSchema';
import { downloadJson, toJsonFileName } from '../lib/downloadJson';
import { ResultSection } from './ResultSection';

interface JsonPreviewProps {
  analysis: Analysis;
}

export const JsonPreview: FC<JsonPreviewProps> = ({ analysis }) => {
  const jsonFileName = toJsonFileName(analysis.document.fileName);

  return (
    <ResultSection title="Dane JSON">
      <button type="button" className="button" onClick={() => downloadJson(analysis, jsonFileName)}>
        Pobierz {jsonFileName}
      </button>
      {/* tabIndex=0: podgląd da się przewijać klawiaturą. */}
      <pre className="json-preview" tabIndex={0} aria-label="Podgląd danych JSON">
        {JSON.stringify(analysis, null, 2)}
      </pre>
    </ResultSection>
  );
};
