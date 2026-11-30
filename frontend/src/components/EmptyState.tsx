// Stan pusty (F-06): pole do wgrania pliku i historia ostatnich analiz.
import { Stack } from '@chakra-ui/react';
import type { FC } from 'react';
import type { Analysis } from '../lib/analysisSchema';
import { AnalysisHistory } from './AnalysisHistory';
import { FileDropzone } from './FileDropzone';

interface EmptyStateProps {
    onFileSelected: (file: File) => void;
    onOpenSavedAnalysis: (analysis: Analysis) => void;
}

export const EmptyState: FC<EmptyStateProps> = ({ onFileSelected, onOpenSavedAnalysis }) => (
    <Stack gap="8">
        <FileDropzone onFileSelected={onFileSelected} />
        <AnalysisHistory onOpen={onOpenSavedAnalysis} />
    </Stack>
);
