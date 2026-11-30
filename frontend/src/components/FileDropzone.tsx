// Pole do wgrania PDF (F-01): przeciągnij i upuść albo kliknij, aby wybrać plik.
// FileUpload z Chakra UI obsługuje mysz, klawiaturę (Tab + Enter) i przeciąganie.
import { FileUpload, Text } from '@chakra-ui/react';
import type { FC } from 'react';
import { FormattedMessage } from 'react-intl';

interface FileDropzoneProps {
    onFileSelected: (file: File) => void;
}

export const FileDropzone: FC<FileDropzoneProps> = ({ onFileSelected }) => (
    <FileUpload.Root
        accept="application/pdf"
        maxFiles={1}
        // Plik odrzucony przez FileUpload (np. nie-PDF) też przekazujemy dalej,
        // bo nasza walidacja pokaże wtedy zrozumiały komunikat.
        onFileChange={(details) => {
            const file = details.acceptedFiles[0] ?? details.rejectedFiles[0]?.file;
            if (file) onFileSelected(file);
        }}
    >
        <FileUpload.HiddenInput />
        <FileUpload.Dropzone width="full" minHeight="48">
            <FileUpload.DropzoneContent>
                <Text fontWeight="semibold">
                    <FormattedMessage id="upload.title" />
                </Text>
                <Text color="fg.muted">
                    <FormattedMessage id="upload.hint" />
                </Text>
            </FileUpload.DropzoneContent>
        </FileUpload.Dropzone>
    </FileUpload.Root>
);
