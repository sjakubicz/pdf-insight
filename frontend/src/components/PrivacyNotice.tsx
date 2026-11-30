// Informacja wymagana w briefie: tekst pliku trafia do zewnętrznego API AI.
import type { FC } from 'react';

export const PrivacyNotice: FC = () => (
  <p className="privacy-notice">
    <strong>Prywatność:</strong> PDF jest odczytywany w Twojej przeglądarce, ale wyodrębniony tekst
    trafia do zewnętrznego API AI (Groq) w celu analizy. Nie wgrywaj dokumentów poufnych.
  </p>
);
