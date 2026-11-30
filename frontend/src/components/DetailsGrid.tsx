// Siatka szczegółów: organizacje, osoby, kwoty i daty (2 kolumny, na telefonie 1).
import { SimpleGrid } from '@chakra-ui/react';
import type { FC } from 'react';
import { FormattedDate, FormattedNumber } from 'react-intl';
import type { Analysis } from '../lib/analysisSchema';
import { isoDateToLocalDate } from '../lib/isoDate';
import { FactList } from './FactList';
import { ResultSection } from './ResultSection';
import { TextList } from './TextList';

interface DetailsGridProps {
    analysis: Analysis;
}

export const DetailsGrid: FC<DetailsGridProps> = ({ analysis }) => {
    // Kwoty i daty formatujemy wg języka strony, np. "12 500,00 zł" albo "PLN 12,500.00".
    const amountFacts = analysis.amounts.map((amount) => ({
        value: <FormattedNumber value={amount.value} style="currency" currency={amount.currency} />,
        context: amount.context,
    }));
    const dateFacts = analysis.dates.map((event) => ({
        value: <FormattedDate value={isoDateToLocalDate(event.date)} dateStyle="long" />,
        context: event.context,
    }));

    return (
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
            <ResultSection titleId="result.organizations">
                <TextList items={analysis.entities.organizations} />
            </ResultSection>
            <ResultSection titleId="result.people">
                <TextList items={analysis.entities.people} />
            </ResultSection>
            <ResultSection titleId="result.amounts">
                <FactList facts={amountFacts} />
            </ResultSection>
            <ResultSection titleId="result.dates">
                <FactList facts={dateFacts} />
            </ResultSection>
        </SimpleGrid>
    );
};
