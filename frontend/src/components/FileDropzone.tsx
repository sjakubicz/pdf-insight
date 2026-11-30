// Pole do wgrania PDF (F-01): przeciągnij i upuść albo kliknij, aby wybrać plik.
// Ukryty <input type="file"> w <label> sprawia, że działa też z klawiatury (Tab + Spacja).
import { useState, type ChangeEvent, type DragEvent, type FC } from 'react';

interface FileDropzoneProps {
  onFileSelected: (file: File) => void;
}

export const FileDropzone: FC<FileDropzoneProps> = ({ onFileSelected }) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // preventDefault = przeglądarka nie otworzy PDF sama, tylko odda go nam.
  const handleDragOver = (event: DragEvent<HTMLLabelElement>): void => {
    event.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>): void => {
    event.preventDefault();
    setIsDraggingOver(false);
    const droppedFile = event.dataTransfer.files[0];
    if (droppedFile) onFileSelected(droppedFile);
  };

  const handleFileChosen = (event: ChangeEvent<HTMLInputElement>): void => {
    const chosenFile = event.target.files?.[0];
    if (chosenFile) onFileSelected(chosenFile);
    // Czyścimy pole, żeby ten sam plik można było wybrać jeszcze raz.
    event.target.value = '';
  };

  return (
    <label
      className={isDraggingOver ? 'dropzone dropzone--active' : 'dropzone'}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDraggingOver(false)}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept="application/pdf,.pdf"
        className="visually-hidden"
        onChange={handleFileChosen}
      />
      <span className="dropzone__title">Przeciągnij tutaj plik PDF</span>
      <span className="dropzone__hint">albo kliknij, aby wybrać plik z dysku · maks. 10 MB</span>
    </label>
  );
};
