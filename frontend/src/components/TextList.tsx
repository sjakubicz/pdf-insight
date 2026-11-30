// Lista tekstów (np. punkty, organizacje). Pusta lista = jasna informacja "Brak".
// React sam zabezpiecza tekst przed wstrzyknięciem HTML (nie używamy dangerouslySetInnerHTML).
import type { FC } from 'react';

interface TextListProps {
  items: string[];
}

export const TextList: FC<TextListProps> = ({ items }) =>
  items.length === 0 ? (
    <p className="muted">Brak w dokumencie</p>
  ) : (
    <ul className="text-list">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
