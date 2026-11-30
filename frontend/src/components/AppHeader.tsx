// Nagłówek strony: nazwa aplikacji, jedno zdanie opisu i przełącznik języka.
import { Heading, HStack, Stack, Text } from '@chakra-ui/react';
import type { FC } from 'react';
import { FormattedMessage } from 'react-intl';
import type { Locale } from '../i18n/locales';
import { LanguageSwitch } from './LanguageSwitch';

interface AppHeaderProps {
    locale: Locale;
    onLocaleChange: (locale: Locale) => void;
}

export const AppHeader: FC<AppHeaderProps> = ({ locale, onLocaleChange }) => (
    <Stack as="header" gap="2">
        <HStack justify="space-between" align="start">
            <Heading as="h1" size="4xl">
                <FormattedMessage id="app.title" />
            </Heading>
            <LanguageSwitch locale={locale} onLocaleChange={onLocaleChange} />
        </HStack>
        <Text color="fg.muted">
            <FormattedMessage id="app.subtitle" />
        </Text>
    </Stack>
);
