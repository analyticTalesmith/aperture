# Working test-first

1. Before writing any implementation, turn each acceptance criterion into a test, so no criterion can break unnoticed.
2. Test behavior, not implementation, so the tests stay useful when the code is reworked.
3. Run the new tests and see each fail for the missing behavior, since a test that already passes proves nothing about your change.
4. Only then write the code, so the tests come from the goal rather than from whatever got built.
5. Run the whole suite, read each failure and iterate until all of it passes, so nothing that worked before is left broken.
6. Don't stop to ask what a failing test already answers; interrupting costs the developer attention for nothing.
7. If requirements genuinely conflict, raise it with the developer rather than silently picking, because the choice is theirs.
8. For a trivial edit (typo, comment, one-line config change), add no tests and just run the existing suite; ceremony there buys nothing.
