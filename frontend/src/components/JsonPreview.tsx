// Podgląd danych JSON i przycisk pobrania pliku .json (F-05).
import { Button, Code, DownloadTrigger, Stack } from '@chakra-ui/react';
import type { FC } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import type { Analysis } from '../lib/analysisSchema';
import { toJsonFileName } from '../lib/jsonFileName';
import { ResultSection } from './ResultSection';

interface JsonPreviewProps {
    analysis: Analysis;
}

export const JsonPreview: FC<JsonPreviewProps> = ({ analysis }) => {
    const intl = useIntl();
    const fileName = toJsonFileName(analysis.document.fileName);
    const json = JSON.stringify(analysis, null, 2);

    return (
        <ResultSection titleId="result.json">
            <Stack gap="4" align="start">
                {/* DownloadTrigger zapisuje tekst JSON jako plik na dysku użytkownika. */}
                <DownloadTrigger
                    asChild
                    data={json}
                    fileName={fileName}
                    mimeType="application/json"
                >
                    <Button>
                        <FormattedMessage id="result.download" />
                    </Button>
                </DownloadTrigger>
                {/* tabIndex=0: podgląd da się przewijać klawiaturą. */}
                <Code
                    as="pre"
                    display="block"
                    width="full"
                    maxHeight="sm"
                    overflow="auto"
                    padding="4"
                    whiteSpace="pre-wrap"
                    wordBreak="break-word"
                    tabIndex={0}
                    aria-label={intl.formatMessage({ id: 'result.jsonPreview' })}
                >
                    {json}
                </Code>
            </Stack>
        </ResultSection>
    );
};
