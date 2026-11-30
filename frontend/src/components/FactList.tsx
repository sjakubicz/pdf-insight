// Lista faktów: wartość (np. kwota lub data) + kontekst, czego dotyczy.
import { List, Text } from '@chakra-ui/react';
import type { FC, ReactNode } from 'react';
import { FormattedMessage } from 'react-intl';

export interface Fact {
    value: ReactNode;
    context: string;
}

interface FactListProps {
    facts: Fact[];
}

export const FactList: FC<FactListProps> = ({ facts }) =>
    facts.length === 0 ? (
        <Text color="fg.muted">
            <FormattedMessage id="result.notInDocument" />
        </Text>
    ) : (
        <List.Root variant="plain" gap="2">
            {facts.map((fact, index) => (
                <List.Item key={index} flexDirection="column" alignItems="start">
                    <Text fontWeight="semibold">{fact.value}</Text>
                    <Text color="fg.muted">{fact.context}</Text>
                </List.Item>
            ))}
        </List.Root>
    );
