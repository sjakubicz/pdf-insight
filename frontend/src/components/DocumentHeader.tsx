// Nagłówek wyniku: nazwa pliku, tytuł i podstawowe informacje o dokumencie.
import { Badge, Card, Heading, HStack, Text } from '@chakra-ui/react';
import type { FC } from 'react';
import { FormattedDate, FormattedDisplayName, FormattedMessage, useIntl } from 'react-intl';
import type { Analysis } from '../lib/analysisSchema';
import { isoDateToLocalDate } from '../lib/isoDate';

interface DocumentHeaderProps {
    document: Analysis['document'];
}

export const DocumentHeader: FC<DocumentHeaderProps> = ({ document }) => {
    const intl = useIntl();
    // Wartości do wstawienia w teksty typu "Typ: {type}" - każda w języku strony.
    const type = <FormattedMessage id={`documentType.${document.type}`} />;
    const language = <FormattedDisplayName type="language" value={document.language} />;
    const date = document.date ? (
        <FormattedDate value={isoDateToLocalDate(document.date)} dateStyle="long" />
    ) : (
        <FormattedMessage id="document.noDate" />
    );

    return (
        <Card.Root>
            <Card.Body gap="2">
                <Text color="fg.muted" fontSize="sm" wordBreak="break-all">
                    {document.fileName}
                </Text>
                <Heading as="h2" size="xl">
                    {document.title ?? <FormattedMessage id="document.untitled" />}
                </Heading>
                <HStack wrap="wrap" aria-label={intl.formatMessage({ id: 'document.info' })}>
                    <Badge>
                        <FormattedMessage id="document.type" values={{ type }} />
                    </Badge>
                    <Badge>
                        <FormattedMessage id="document.language" values={{ language }} />
                    </Badge>
                    <Badge>
                        <FormattedMessage id="document.pages" values={{ pages: document.pages }} />
                    </Badge>
                    <Badge>
                        <FormattedMessage id="document.date" values={{ date }} />
                    </Badge>
                </HStack>
            </Card.Body>
        </Card.Root>
    );
};
