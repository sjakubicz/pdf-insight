# Ustawienia aplikacji czytane ze zmiennych środowiskowych (lokalnie z pliku
# .env). Dzięki temu klucz API nigdy nie jest zapisany w kodzie ani w
# repozytorium.
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Nazwa pola = nazwa zmiennej środowiskowej, np. groq_api_key <-
    # GROQ_API_KEY.
    model_config = SettingsConfigDict(env_file='.env', extra='ignore')

    # Sekretny klucz do Groq (darmowy dostawca LLM). Ustawiany tylko na
    # serwerze.
    groq_api_key: str = ''
    # Modele w kolejności użycia. Darmowy limit jest osobny dla każdego modelu,
    # więc gdy pierwszy jest przeciążony (429), próbujemy następnego.
    groq_models: str = 'openai/gpt-oss-120b,qwen/qwen3.8-27b,openai/gpt-oss-20b'
    # "low" = model krócej "myśli": szybsza odpowiedź i mniej zużytych tokenów.
    groq_reasoning_effort: str = 'low'
    groq_api_url: str = 'https://api.groq.com/openai/v1/chat/completions'
    # Adresy stron, które mogą wołać to API (CORS), oddzielone przecinkami.
    allowed_origins: str = 'http://localhost:5173'
    # Darmowy limit Groq to 8000 tokenów/min, więc wysyłamy max ~5 stron tekstu.
    max_document_characters: int = 15_000
    # Twardy limit wielkości zapytania i tekstu - chroni serwer przed ogromnymi
    # danymi.
    max_request_bytes: int = 1_000_000
    max_requests_per_minute: int = 10

    @property
    def allowed_origin_list(self) -> list[str]:
        return split_by_commas(self.allowed_origins)

    @property
    def groq_model_list(self) -> list[str]:
        return split_by_commas(self.groq_models)


def split_by_commas(text: str) -> list[str]:
    # "a, b" -> ["a", "b"]
    return [item.strip() for item in text.split(',')]


# Jeden wspólny obiekt ustawień, importowany przez pozostałe pliki.
settings = Settings()
