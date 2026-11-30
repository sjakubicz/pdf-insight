// Jedna "karta" w wynikach: tytuł + dowolna zawartość.
import type { FC, ReactNode } from 'react';

interface ResultSectionProps {
  title: string;
  children: ReactNode;
}

export const ResultSection: FC<ResultSectionProps> = ({ title, children }) => (
  <section className="panel result-section">
    <h2>{title}</h2>
    {children}
  </section>
);
