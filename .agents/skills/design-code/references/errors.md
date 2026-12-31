# Errors

`request()` turns every failure into an `ApiError` with a `kind`. [`errorGuide.ts`](../../../../src/core/errors/errorGuide.ts) has the words for each kind. Decide by `kind`, never by a status number.

| What failed | Where it shows | Use |
|---|---|---|
| One field | Beside the field, which takes the focus | `useSaveForm`. For your own check, throw `wrongField("needs", "…")` |
| Saving a form | In the form. Typed text stays | `SaveForm` or `FormDialog` with `errorTitle` |
| Loading a section | In its place, with "Try again" | `LoadedView` with `errorTitle` |
| The record of a page is missing | The whole page, with a way out | `LoadedView` with `wayOut` |
| A quick action, such as moving a card | A popup that stays | `meta: { errorTitle }` in the mutation |
| The server is off | A bar at the top, which leaves by itself | Nothing. The shell does it |
| Our code crashed | The page `app/error.tsx` | Nothing |

- Say what failed, why, and what to do: "We could not save the ticket. It was changed meanwhile. Load it again." No numbers and no blame.
- Reads are tried again only when the server is off or starting. Changes never are, because the first try may have worked.
- A quick action that works says so: `notices.succeed("RB-1 is in Review.")`. A form that closes needs no popup.
- Repair an unclear sentence on the server, not here.
