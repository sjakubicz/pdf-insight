// Stan ładowania (F-06). role="status" (z wbudowanym aria-live) sprawia, że czytnik ekranu przeczyta zmianę kroku.
import { HStack, Spinner, Text } from '@chakra-ui/react';
import type { FC } from 'react';
import { FormattedMessage } from 'react-intl';
import type { MessageId } from '../i18n/locales';

interface LoadingStateProps {
    stepId: MessageId;
}

export const LoadingState: FC<LoadingStateProps> = ({ stepId }) => (
    <HStack gap="4" borderWidth="1px" borderRadius="md" p="6" role="status">
        <Spinner />
        <Text>
            <FormattedMessage id={stepId} />
        </Text>
    </HStack>
);
