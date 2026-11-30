// Historia analiz (F-09): ostatnie wyniki z tej przeglądarki (za długie nazwy plików skracamy).
import { Button, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import type { FC } from 'react';
import { FormattedDate, FormattedMessage } from 'react-intl';
import type { Analysis } from '../lib/analysisSchema';
import { historyCleared } from '../store/historySlice';
import { useAppDispatch, useAppSelector } from '../store/store';

interface AnalysisHistoryProps {
    onOpen: (analysis: Analysis) => void;
}

export const AnalysisHistory: FC<AnalysisHistoryProps> = ({ onOpen }) => {
    const entries = useAppSelector((state) => state.history.entries);
    const dispatch = useAppDispatch();

    if (entries.length === 0) return null;

    return (
        <Stack as="section" gap="3">
            <HStack justify="space-between">
                <Heading as="h2" size="md">
                    <FormattedMessage id="history.title" />
                </Heading>
                <Button size="xs" variant="ghost" onClick={() => dispatch(historyCleared())}>
                    <FormattedMessage id="history.clear" />
                </Button>
            </HStack>
            {entries.map((entry) => (
                <Button
                    key={entry.id}
                    variant="outline"
                    justifyContent="space-between"
                    onClick={() => onOpen(entry.analysis)}
                >
                    <Text truncate minWidth="0">
                        {entry.analysis.document.fileName}
                    </Text>
                    <Text color="fg.muted" flexShrink="0">
                        <FormattedDate
                            value={entry.analyzedAt}
                            dateStyle="short"
                            timeStyle="short"
                        />
                    </Text>
                </Button>
            ))}
        </Stack>
    );
};
