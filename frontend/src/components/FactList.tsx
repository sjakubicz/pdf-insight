// Lista faktów: wartość (np. kwota lub data) + kontekst, czego dotyczy.
import type { FC } from 'react';

export interface Fact {
  label: string;
  context: string;
}

interface FactListProps {
  facts: Fact[];
}

export const FactList: FC<FactListProps> = ({ facts }) =>
  facts.length === 0 ? (
    <p className="muted">Brak w dokumencie</p>
  ) : (
    <ul className="fact-list">
      {facts.map((fact, index) => (
        <li key={index}>
          <strong>{fact.label}</strong>
          <span className="muted">{fact.context}</span>
        </li>
      ))}
    </ul>
  );
