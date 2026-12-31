/** People, invitations, sessions and backups as the server describes them. */

export type Mode = "personal" | "server";
export type Role = "owner" | "member";

export type Session = { mode: Mode; needs_setup: boolean };

export type SetupDetails = { setup_code: string; name: string; email: string; password: string };

export type SignInDetails = { email: string; password: string };

export type PasswordChange = { old: string; new: string };

/** Why a link can no longer be used, or the invitation behind a good one. */
export type OpenInvitation =
  | {
      state: "open";
      name: string;
      role: Role;
      expires_at: string;
      /** Who sent it. Null when the server does not say. */
      invited_by: string | null;
    }
  | { state: "used" | "expired" | "cancelled" | "not_found" };

export type Person = {
  id: string;
  name: string;
  /** Only the owner gets addresses. */
  email: string | null;
  role: Role;
  joined_at: string;
  last_seen_at: string | null;
};

export type Invitation = {
  id: string;
  name: string;
  role: Role;
  created_at: string;
  expires_at: string;
};

export type InvitationRequest = { name: string; role: Role };

/** The link is in the answer that made the invitation, and in no later one. */
export type NewInvitation = { name: string; link: string };

export type PeopleData = {
  mode: Mode;
  me: { id: string; role: Role };
  people: Person[];
  invitations: Invitation[];
};

export type SignedInSession = {
  id: string;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
  current: boolean;
};

export type SecurityData = { mode: Mode; sessions: SignedInSession[] };

export type BackupData = {
  /** Null when there is no backup yet. Left out when the app cannot know. */
  last_backup?: { at: string; size: string; path: string } | null;
};

export const ROLE_WORDS: Record<Role, string> = { owner: "Owner", member: "Member" };

export const ROLE_MEANS: Record<Role, string> = {
  owner: "Works in every project, and manages people, keys and settings",
  member: "Works in every project, but does not manage people, keys or settings",
};

export const PERSONAL_MODE_TITLE = "People are off in personal mode";

export const PERSONAL_MODE_TEXT =
  "Only you use this app, so there is no sign-in. To share it, run the server in server mode: set APP_MODE=server and PUBLIC_URL, then start it again.";

/** Whether the person is the only owner, who cannot leave or become a member. */
export function isLastOwner(people: Person[], person: Person): boolean {
  return person.role === "owner" && people.filter((other) => other.role === "owner").length === 1;
}
