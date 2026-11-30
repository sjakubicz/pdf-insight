// Lista tekstów (np. punkty, organizacje). Pusta lista = jasna informacja "Brak".
// React sam zabezpiecza tekst przed wstrzyknięciem HTML (nie używamy dangerouslySetInnerHTML).
import { List, Text } from '@chakra-ui/react';
import type { FC } from 'react';
import { FormattedMessage } from 'react-intl';

interface TextListProps {
    items: string[];
}

export const TextList: FC<TextListProps> = ({ items }) =>
    items.length === 0 ? (
        <Text color="fg.muted">
            <FormattedMessage id="result.notInDocument" />
        </Text>
    ) : (
        <List.Root ps="5">
            {items.map((item, index) => (
                <List.Item key={index}>{item}</List.Item>
            ))}
        </List.Root>
    );
