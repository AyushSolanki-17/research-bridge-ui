---
name: review-change
description: The checklist a change must pass here. Read before asking for review, and when reviewing someone else's change.
---

# Review a change

Read the full diff, tests first. `make check` already tests layers, sizes and style, so look for what it cannot see.

- **Right:** it does what the task asked and nothing else. Empty, huge, repeated and wrong values work. Two quick presses save once. The tests fail when you break the code.
- **Errors:** each failure says what failed and what to do, in the right place. Typed text is never lost.
- **Simple:** a stranger can follow it. No copy of a shared part, no unused option, no dead code.
- **Fast:** no search or request inside a loop. Long lists come in pages.
- **Safe:** schemas check every answer. Permission is decided by the server. No secrets or private text in code, logs or tests.
- **For everyone:** keyboard, visible focus, 400px wide, dark and light.
- **True:** the docs match the code.

For each problem give the file and line, an example of what goes wrong, and the repair. Order them: **must fix**, **should fix**, **optional**. Say what you did not check. If you found nothing, say so.
