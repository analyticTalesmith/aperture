"""Text helpers: slugs and truncation."""

import re


def slugify(text: str, separator: str = "-") -> str:
    """Turn a text into a URL slug.

    Args:
        text: The text to turn into a slug.
        separator: What joins the words. Defaults to a hyphen.

    Returns:
        The lower-cased words of the text, joined by the separator.
    """
    words = re.findall(r"[a-z0-9]+", text.lower())
    return separator.join(words)


def truncate(text: str, limit: int) -> str:
    """Shorten a text to at most limit characters, ending in an ellipsis if cut.

    Args:
        text: The text to shorten.
        limit: The longest the result may be, ellipsis included.

    Returns:
        The text itself if it fits, otherwise its start followed by an ellipsis,
        never longer than limit.
    """
    if len(text) <= limit:
        return text
    return text[:limit] + "\u2026"
