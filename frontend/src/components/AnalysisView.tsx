// Widok wyniku analizy (F-05): wszystkie sekcje jedna pod drugą.
import { Alert, Button, Stack, Text } from '@chakra-ui/react';
import type { FC } from 'react';
import { FormattedMessage } from 'react-intl';
import type { Analysis } from '../lib/analysisSchema';
import { DetailsGrid } from './DetailsGrid';
import { DocumentHeader } from './DocumentHeader';
import { JsonPreview } from './JsonPreview';
import { ResultSection } from './ResultSection';
import { TextList } from './TextList';

interface AnalysisViewProps {
    analysis: Analysis;
    onAnalyzeAnother: () => void;
}

export const AnalysisView: FC<AnalysisViewProps> = ({ analysis, onAnalyzeAnother }) => (
    <Stack gap="4">
        <DocumentHeader document={analysis.document} />
        {analysis.document.partialAnalysis && (
            <Alert.Root status="warning">
                <Alert.Indicator />
                <Alert.Title>
                    <FormattedMessage id="result.partial" />
                </Alert.Title>
            </Alert.Root>
        )}
        <ResultSection titleId="result.summary">
            <Text>{analysis.summary}</Text>
        </ResultSection>
        <ResultSection titleId="result.keyPoints">
            <TextList items={analysis.keyPoints} />
        </ResultSection>
        <DetailsGrid analysis={analysis} />
        <ResultSection titleId="result.keywords">
            <TextList items={analysis.keywords} />
        </ResultSection>
        <JsonPreview analysis={analysis} />
        <Button variant="outline" alignSelf="start" onClick={onAnalyzeAnother}>
            <FormattedMessage id="result.analyzeAnother" />
        </Button>
    </Stack>
);
