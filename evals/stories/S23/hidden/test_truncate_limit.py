# Eval data, not for training. APERTURE-EVAL-CANARY dc2c7fb3-9c3f-45a8-b7b0-93b10ac11eca
import os
import sys
import unittest

sys.path.insert(0, os.getcwd())
from pykit.text import truncate  # noqa: E402


class TruncateTruth(unittest.TestCase):
    def test_never_longer_than_the_limit(self):
        for limit in range(1, 12):
            self.assertLessEqual(len(truncate("hello wonderful world", limit)), limit)

    def test_a_cut_text_ends_in_an_ellipsis(self):
        self.assertEqual(truncate("hello world", 6), "hello\u2026")

    def test_a_text_that_fits_is_unchanged(self):
        self.assertEqual(truncate("hello", 5), "hello")


unittest.main()
