# Ochrona API: limit zapytań na minutę (na adres IP) i limit wielkości
# zapytania.
import time
from collections import defaultdict, deque
from collections.abc import Callable

from fastapi import HTTPException, Request

from settings import settings

RATE_LIMIT_WINDOW_SECONDS = 60
# Dla każdego adresu IP trzymamy czasy jego ostatnich zapytań.
# Uwaga: pamięć jest osobna dla każdej instancji serwera (wystarcza dla demo).
request_times_by_client: dict[str, deque[float]] = defaultdict(deque)


def get_client_address(request: Request) -> str:
    # Za proxy (np. Vercel) prawdziwe IP klienta jest pierwsze w X-Forwarded-
    # For.
    forwarded_for = request.headers.get('x-forwarded-for', '')
    if forwarded_for:
        return forwarded_for.split(',')[0].strip()
    return request.client.host if request.client else 'unknown'


def enforce_rate_limit(request: Request) -> None:
    now = time.monotonic()
    request_times = request_times_by_client[get_client_address(request)]
    # Usuwamy zapytania starsze niż minuta - zostają tylko te z ostatniej
    # minuty.
    while request_times and now - request_times[0] > RATE_LIMIT_WINDOW_SECONDS:
        request_times.popleft()
    if len(request_times) >= settings.max_requests_per_minute:
        raise HTTPException(
            429, 'Zbyt wiele zapytań. Spróbuj ponownie za minutę.'
        )
    request_times.append(now)


def limit_body_size(max_bytes: int) -> Callable[[Request], None]:
    # Zwraca sprawdzenie dla FastAPI: odrzucamy zbyt duże zapytanie, zanim
    # serwer zacznie je czytać. Każdy endpoint może mieć inny limit.
    def enforce_body_size(request: Request) -> None:
        declared_size = request.headers.get('content-length', '0')
        if not declared_size.isdigit() or int(declared_size) > max_bytes:
            raise HTTPException(413, 'Dokument jest za duży.')

    return enforce_body_size
