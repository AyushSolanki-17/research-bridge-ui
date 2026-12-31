# Project settings and preferences

A person changes a project's name, kind, repositories and keys, archives or deletes it, and sets their own name, time zone and looks.

**Not connected yet.** Both screens take their data as props and can be seen only on their preview pages while developing. The colours of the running app are still set on [Appearance](appearance.md).

| Screen | Preview |
|---|---|
| [`ProjectSettingsView`](../../src/features/settings/ProjectSettingsView.tsx) | `/preview/settings/project` |
| [`PreferencesView`](../../src/features/settings/PreferencesView.tsx) | `/preview/settings/preferences` |

## Rules and limits

- Deleting asks for the short name again.
- A new key is shown once, with a button to copy it.
- The types are in [`settings.ts`](../../src/features/settings/settings.ts).

## Checks

`src/features/settings/settings.test.tsx`. By hand: `make try`, then open both previews at 1280px and 400px.
