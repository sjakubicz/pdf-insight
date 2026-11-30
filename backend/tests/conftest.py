# Wspólne ustawienia testów: przed każdym testem czyścimy licznik zapytań.
import pytest

import request_limits


@pytest.fixture(autouse=True)
def reset_rate_limit() -> None:
    request_limits.request_times_by_client.clear()
