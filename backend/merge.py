# Łączenie wyników z fragmentów długiego dokumentu w jeden wynik (bez AI).
from collections.abc import Callable, Hashable

from schemas import AnalysisResult, Entities


def unique[Item](
    items: list[Item], key: Callable[[Item], Hashable]
) -> list[Item]:
    # Zostawia pierwsze wystąpienie każdej wartości, w oryginalnej kolejności.
    seen: set[Hashable] = set()
    unique_items: list[Item] = []
    for item in items:
        if key(item) not in seen:
            seen.add(key(item))
            unique_items.append(item)
    return unique_items


def unique_texts(texts: list[str]) -> list[str]:
    # "Alfa S.A." i "alfa s.a. " to ta sama nazwa.
    return unique(texts, lambda text: text.strip().lower())


def merge_results(parts: list[AnalysisResult]) -> AnalysisResult:
    # Informacje o dokumencie, podsumowanie i punkty bierzemy z 1. fragmentu
    # (podsumowanie podmieniamy potem na wspólne), listy łączymy ze wszystkich.
    return parts[0].model_copy(
        update={
            'entities': Entities(
                organizations=unique_texts(
                    [name for p in parts for name in p.entities.organizations]
                ),
                people=unique_texts(
                    [name for p in parts for name in p.entities.people]
                ),
            ),
            'amounts': unique(
                [amount for p in parts for amount in p.amounts],
                lambda a: (a.value, a.currency, a.context.lower()),
            ),
            'dates': unique(
                [event for p in parts for event in p.dates],
                lambda d: (d.date, d.context.lower()),
            ),
            'keywords': unique_texts([k for p in parts for k in p.keywords]),
        }
    )
