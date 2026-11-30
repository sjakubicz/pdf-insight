// Informacja wymagana w briefie: tekst pliku trafia do zewnętrznego API AI.
// <b>...</b> w tłumaczeniu zamieniamy na pogrubienie (bez wstawiania surowego HTML).
import { Text } from '@chakra-ui/react';
import type { FC, ReactNode } from 'react';
import { FormattedMessage } from 'react-intl';

const bold = (chunks: ReactNode[]) => <strong>{chunks}</strong>;

export const PrivacyNotice: FC = () => (
    <Text as="footer" fontSize="sm" color="fg.muted">
        <FormattedMessage id="privacy.notice" values={{ b: bold }} />
    </Text>
);
