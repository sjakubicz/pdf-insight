# Dzielenie długiego tekstu na fragmenty, które mieszczą się w limicie AI.

# ~12 000 znaków = ok. 4 strony = ok. 4 000 tokenów (limit to 8 000/min).
CHUNK_CHARACTERS = 12_000
# 3 fragmenty, bo mamy 3 modele z osobnymi limitami - każdy dostaje jeden.
MAX_CHUNKS = 3


def find_cut_position(text: str) -> int:
    # Tniemy na końcu akapitu albo linii z ostatniej 1/5 fragmentu, żeby nie
    # przecinać zdań. Gdy takiego miejsca nie ma, tniemy równo.
    window_start = CHUNK_CHARACTERS * 4 // 5
    for separator in ('\n\n', '\n', '. '):
        position = text.rfind(separator, window_start, CHUNK_CHARACTERS)
        if position != -1:
            return position + len(separator)
    return CHUNK_CHARACTERS


def split_into_chunks(text: str) -> list[str]:
    chunks: list[str] = []
    remaining_text = text
    while remaining_text and len(chunks) < MAX_CHUNKS:
        if len(remaining_text) <= CHUNK_CHARACTERS:
            chunks.append(remaining_text)
            break
        cut_position = find_cut_position(remaining_text)
        chunks.append(remaining_text[:cut_position])
        remaining_text = remaining_text[cut_position:]
    return chunks
