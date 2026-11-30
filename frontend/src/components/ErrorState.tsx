// Stan błędu (F-06) z możliwością ponowienia. role="alert" = czytnik ekranu ogłosi błąd.
import type { FC } from 'react';

interface ErrorStateProps {
  message: string;
  onRetry: (() => void) | null;
  onChooseAnotherFile: () => void;
}

export const ErrorState: FC<ErrorStateProps> = ({ message, onRetry, onChooseAnotherFile }) => (
  <div className="panel error-state" role="alert">
    <h2>Nie udało się przeanalizować pliku</h2>
    <p>{message}</p>
    <div className="actions">
      {onRetry && (
        <button type="button" className="button" onClick={onRetry}>
          Spróbuj ponownie
        </button>
      )}
      <button type="button" className="button button--secondary" onClick={onChooseAnotherFile}>
        Wybierz inny plik
      </button>
    </div>
  </div>
);
