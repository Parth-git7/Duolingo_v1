"""Text normalisation shared by payload validation and (Phase 2) answer checking."""
import re
import unicodedata

_PUNCT = re.compile(r"[¿?¡!.,;:\"“”()…]")


def strip_accents(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def tokenize(s: str) -> list[str]:
    """Split a sentence into words, dropping punctuation but keeping original case/accents."""
    return _PUNCT.sub(" ", s).split()


def normalize(s: str, *, accents: bool = False) -> str:
    """Canonical form for comparing answers: casefolded, punctuation-free, single-spaced.

    accents=False (default) also strips accents, so "esta" is accepted for "está".
    """
    out = " ".join(tokenize(s)).casefold()
    return out if accents else strip_accents(out)
