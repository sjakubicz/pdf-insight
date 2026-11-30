// Stan ładowania (F-06). role="status" sprawia, że czytnik ekranu przeczyta zmianę kroku.
import type { FC } from 'react';

interface LoadingStateProps {
  step: string;
}

export const LoadingState: FC<LoadingStateProps> = ({ step }) => (
  <div className="panel loading-state" role="status" aria-live="polite">
    <span className="spinner" aria-hidden="true" />
    <p>{step}</p>
  </div>
);
