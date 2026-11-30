// Błąd z komunikatem po polsku, który możemy bezpiecznie pokazać użytkownikowi.
export class UserFacingError extends Error {}

// Każdy inny (nieprzewidziany) błąd zamieniamy na ogólny komunikat,
// żeby nie pokazywać użytkownikowi technicznych szczegółów po angielsku.
export const toUserMessage = (error: unknown): string =>
  error instanceof UserFacingError ? error.message : 'Coś poszło nie tak. Spróbuj ponownie.';
