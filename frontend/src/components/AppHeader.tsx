// Nagłówek strony z nazwą aplikacji i jednym zdaniem, co ona robi.
import type { FC } from 'react';

export const AppHeader: FC = () => (
  <header className="app-header">
    <h1>PDF Insight</h1>
    <p>Wgraj PDF, a dostaniesz krótkie podsumowanie i uporządkowane dane w formacie JSON.</p>
  </header>
);
