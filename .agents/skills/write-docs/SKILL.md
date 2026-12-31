---
name: write-docs
description: Which file in docs/ to update for a change, and how to write it. Read when behaviour, structure or setup changes.
---

# Write docs

Docs change in the same commit as the code. Wrong docs are worse than none.

| What changed | Update |
|---|---|
| What a person can do | Its file in `docs/features/`, and the list in `docs/README.md`, which has the template |
| Folders, dependencies, data flow | `docs/architecture.md` |
| A choice that is hard to undo | A new `docs/decisions/0002-short-name.md`: problem, decision, other options, cost |
| A problem that can happen again | `docs/debugging.md` |
| How to install or run | `README.md` |
| Finished work | `docs/plan.md` |

- Say what the code does now, with its limits. Plans belong only in `docs/plan.md`.
- Short sentences and common words. Start with what the reader needs most. Prefer a table to a paragraph.
- Link to code, do not copy it. Say a thing in one place.
- Open every link and run every command that you write.
