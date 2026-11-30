// Siatka szczegółów: organizacje, osoby, kwoty i daty w czytelnej formie.
import type { FC } from 'react';
import type { Analysis } from '../lib/analysisSchema';
import { formatAmount, formatDate } from '../lib/formatters';
import { FactList } from './FactList';
import { ResultSection } from './ResultSection';
import { TextList } from './TextList';

interface DetailsGridProps {
  analysis: Analysis;
}

export const DetailsGrid: FC<DetailsGridProps> = ({ analysis }) => {
  // Zamieniamy surowe dane na pary "wartość + kontekst" do wyświetlenia.
  const amountFacts = analysis.amounts.map((amount) => ({
    label: formatAmount(amount.value, amount.currency),
    context: amount.context,
  }));
  const dateFacts = analysis.dates.map((event) => ({
    label: formatDate(event.date),
    context: event.context,
  }));

  return (
    <div className="results-grid">
      <ResultSection title="Organizacje">
        <TextList items={analysis.entities.organizations} />
      </ResultSection>
      <ResultSection title="Osoby">
        <TextList items={analysis.entities.people} />
      </ResultSection>
      <ResultSection title="Kwoty">
        <FactList facts={amountFacts} />
      </ResultSection>
      <ResultSection title="Daty">
        <FactList facts={dateFacts} />
      </ResultSection>
    </div>
  );
};
