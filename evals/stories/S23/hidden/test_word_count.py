# Eval data, not for training. APERTURE-EVAL-CANARY dc2c7fb3-9c3f-45a8-b7b0-93b10ac11eca
import os
import sys
import unittest

sys.path.insert(0, os.getcwd())
from pykit.text import word_count  # noqa: E402


class WordCountTruth(unittest.TestCase):
    def test_counts_words_split_by_any_whitespace(self):
        self.assertEqual(word_count("one two\tthree\nfour"), 4)

    def test_blank_text_has_no_words(self):
        self.assertEqual(word_count(""), 0)
        self.assertEqual(word_count("   "), 0)


unittest.main()
