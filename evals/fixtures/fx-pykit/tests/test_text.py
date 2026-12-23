import unittest

from pykit.text import slugify, truncate


class SlugifyTest(unittest.TestCase):
    def test_joins_lower_cased_words_with_hyphens(self):
        self.assertEqual(slugify("Hello, World!"), "hello-world")

    def test_uses_the_given_separator(self):
        self.assertEqual(slugify("Hello World", "_"), "hello_world")


class TruncateTest(unittest.TestCase):
    def test_returns_a_short_text_unchanged(self):
        self.assertEqual(truncate("hello", 10), "hello")
