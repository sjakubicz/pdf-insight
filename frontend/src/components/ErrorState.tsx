// Stan błędu (F-06): komunikat i przyciski "spróbuj ponownie" / "wybierz inny plik".
import { Alert, Button, HStack, Stack } from '@chakra-ui/react';
import type { FC } from 'react';
import { FormattedMessage } from 'react-intl';
import type { AnalysisState } from '../lib/useDocumentAnalysis';

interface ErrorStateProps {
    state: Extract<AnalysisState, { status: 'error' }>;
    onRetry: (file: File) => void;
    onChooseAnotherFile: () => void;
}

export const ErrorState: FC<ErrorStateProps> = ({ state, onRetry, onChooseAnotherFile }) => {
    const { fileToRetry } = state;

    return (
        <Stack gap="4">
            <Alert.Root status="error" role="alert">
                <Alert.Indicator />
                <Alert.Content>
                    <Alert.Title>
                        <FormattedMessage id="error.title" />
                    </Alert.Title>
                    <Alert.Description>
                        <FormattedMessage id={state.messageId} />
                    </Alert.Description>
                </Alert.Content>
            </Alert.Root>
            <HStack gap="3" wrap="wrap">
                {/* Ponowienie ma sens tylko wtedy, gdy sam plik był w porządku. */}
                {fileToRetry && (
                    <Button onClick={() => onRetry(fileToRetry)}>
                        <FormattedMessage id="error.retry" />
                    </Button>
                )}
                <Button variant="outline" onClick={onChooseAnotherFile}>
                    <FormattedMessage id="error.chooseAnother" />
                </Button>
            </HStack>
        </Stack>
    );
};
