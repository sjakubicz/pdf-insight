// Główny komponent: trzyma wybrany język strony i podaje tłumaczenia (react-intl).
import { useEffect, useState, type FC } from 'react';
import { IntlProvider } from 'react-intl';
import { AnalysisPage } from './components/AnalysisPage';
import { detectInitialLocale, MESSAGES, type Locale } from './i18n/locales';

export const App: FC = () => {
    const [locale, setLocale] = useState<Locale>(detectInitialLocale);

    // Atrybut lang na <html> mówi przeglądarce i czytnikom ekranu, w jakim języku jest strona.
    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    return (
        <IntlProvider locale={locale} messages={MESSAGES[locale]} defaultLocale="pl">
            <AnalysisPage locale={locale} onLocaleChange={setLocale} />
        </IntlProvider>
    );
};
