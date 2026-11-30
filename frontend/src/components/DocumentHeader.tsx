// Nagłówek wyniku: nazwa pliku, tytuł i podstawowe informacje o dokumencie.
import type { FC } from 'react';
import type { Analysis } from '../lib/analysisSchema';
import { formatDate, formatLanguage } from '../lib/formatters';

interface DocumentHeaderProps {
  document: Analysis['document'];
}

export const DocumentHeader: FC<DocumentHeaderProps> = ({ document }) => (
  <header className="panel document-header">
    <p className="eyebrow">{document.fileName}</p>
    <h2>{document.title ?? 'Dokument bez tytułu'}</h2>
    <ul className="tags" aria-label="Informacje o dokumencie">
      <li>Typ: {document.type}</li>
      <li>Język: {formatLanguage(document.language)}</li>
      <li>Strony: {document.pages}</li>
      <li>Data: {document.date ? formatDate(document.date) : 'brak'}</li>
    </ul>
    {document.textTruncated && (
      <p className="warning">Dokument jest długi — przeanalizowano tylko jego początkową część.</p>
    )}
  </header>
);
