---
name: debug-problem
description: How to find the real cause of a bug, failing test, crash or slow page here. Read before changing code to fix it.
---

# Debug a problem

Do not change code until you can say why it fails.

1. **Read the whole error** and find its first line in our code. "Details" on the screen has the request ID, which finds the server's log lines.
2. **Look in** `docs/debugging.md`.
3. **Repeat it** with the smallest input, best as a failing test. If you cannot, say so. Do not guess.
4. **Follow the value** from the server to the screen: network answer, schema, query, page, view. Find the first place where it is wrong. If it worked before, use `git log -p` or `git bisect`.
5. **Name one cause** and the test that would prove it wrong. Change one thing at a time, and undo what did not help.
6. **Fix it where it starts,** and look for the same mistake elsewhere.
7. **Prove it:** the test fails without the fix and passes with it. Run `make check`.
8. If it can happen again, add it to `docs/debugging.md`.

After two failed fixes, stop. Your cause is wrong: go back to step 3 and say what you ruled out.

Never hide an error, weaken a test or schema, or add a sleep or retry to make a problem disappear.
