// Przełącznik języka strony PL / EN (SegmentGroup z Chakra UI).
import { SegmentGroup } from '@chakra-ui/react';
import type { FC } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import type { Locale } from '../i18n/locales';

interface LanguageSwitchProps {
    locale: Locale;
    onLocaleChange: (locale: Locale) => void;
}

const LANGUAGE_ITEMS = [
    { value: 'pl', label: <FormattedMessage id="language.pl" /> },
    { value: 'en', label: <FormattedMessage id="language.en" /> },
];

export const LanguageSwitch: FC<LanguageSwitchProps> = ({ locale, onLocaleChange }) => {
    const intl = useIntl();

    return (
        <SegmentGroup.Root
            size="sm"
            value={locale}
            aria-label={intl.formatMessage({ id: 'language.label' })}
            // Wartość przychodzi jako zwykły tekst, a tutaj może to być tylko 'pl' albo 'en'.
            onValueChange={(details) => onLocaleChange(details.value === 'en' ? 'en' : 'pl')}
        >
            <SegmentGroup.Indicator />
            <SegmentGroup.Items items={LANGUAGE_ITEMS} />
        </SegmentGroup.Root>
    );
};
