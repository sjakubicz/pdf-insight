# Kolejność modeli AI, od którego zaczynamy pytanie.
from settings import settings


def models_starting_from(first_model: int) -> list[str]:
    # Np. dla [a, b, c] i first_model=1 -> [b, c, a]. Fragmenty długiego
    # dokumentu zaczynają od różnych modeli, bo każdy ma osobny limit tokenów.
    models = settings.groq_model_list
    start = first_model % len(models)
    return models[start:] + models[:start]
