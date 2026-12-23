# pykit

Small text helpers in plain Python.

## Conventions

- Python 3.11 or later, standard library only: no third-party packages.
- Every public function has type hints and a Google-style docstring (a summary line, then `Args:`, `Returns:` and, where it raises, `Raises:`).
- Tests use `unittest`, in `tests/`, one test module per source module (`tests/test_text.py` for `pykit/text.py`).
- Run the tests with `python -m unittest discover -s tests -t .`

Unsorted ideas and problems go in `docs/inbox.md`.
