# Signing in and people

A small group sets up a shared server, signs in, invites each other and looks after their passwords. A person also sees how to back up.

**Not connected yet.** The screens take their data as props and can be seen only on their preview pages while developing.

| Screen | Preview |
|---|---|
| [`SetupView`](../../src/features/accounts/SetupView.tsx): the first owner | `/preview/accounts/setup` |
| [`SignInView`](../../src/features/accounts/SignInView.tsx) | `/preview/accounts/sign-in` |
| [`InvitationView`](../../src/features/accounts/InvitationView.tsx): what a link opens | `/preview/accounts/invitation` |
| [`PeopleView`](../../src/features/accounts/PeopleView.tsx): roles and invitations | `/preview/accounts/people` |
| [`SecurityView`](../../src/features/accounts/SecurityView.tsx): password and sessions | `/preview/accounts/security` |
| [`BackupView`](../../src/features/accounts/BackupView.tsx) | `/preview/accounts/backup` |

## Parts that wait for the server

Each of these is in the screen and hidden until its function or data is passed. The preview shows them, and "Server today" shows the screen without them.

- Sign in: Google, GitHub, ORCID, university or company, creating an account, recovery by email, and the message that access cannot be checked.
- Invitation: the inviter's address, date, project, message, what the role sees and may do, and Decline.
- People: the Reader, Editor and Guest reviewer roles, emailing an invitation with a message, "See as another role" and the links to other pages.
- Security: the second step, device and place of a session, signing out one session and the access log.
- Backup: "Back up now", the list with restore, and weekly backups.

## Rules and limits

- The screens show the server's own message for a wrong password or too many tries.
- There is no email. A forgotten password needs `make reset-password email=...` on the server.
- Used, ended, cancelled and unknown invitation links each have their own text.
- An invitation's link is shown once, when it is made.
- The last owner cannot be removed or become a member. A member sees people but cannot change them.
- In personal mode, People and Security say that they are off.
- Not yet given by the server: who sent an invitation (the screen then says "The owner") and when the last backup was made (the screen then shows only the commands).
- There is no screen yet for the page that a password reset link opens.
- The types are in [`accounts.ts`](../../src/features/accounts/accounts.ts).

## Checks

`src/features/accounts/accounts.test.tsx`. By hand: `make try`, then open the six previews at 1280px and 400px.
