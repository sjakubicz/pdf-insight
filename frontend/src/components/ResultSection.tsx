// Jedna karta w wynikach: tytuł (przetłumaczony) + dowolna zawartość.
import { Card, Heading } from '@chakra-ui/react';
import type { FC, ReactNode } from 'react';
import { FormattedMessage } from 'react-intl';
import type { MessageId } from '../i18n/locales';

interface ResultSectionProps {
    titleId: MessageId;
    children: ReactNode;
}

export const ResultSection: FC<ResultSectionProps> = ({ titleId, children }) => (
    <Card.Root minWidth="0">
        <Card.Header>
            <Heading as="h2" size="md">
                <FormattedMessage id={titleId} />
            </Heading>
        </Card.Header>
        <Card.Body>{children}</Card.Body>
    </Card.Root>
);
