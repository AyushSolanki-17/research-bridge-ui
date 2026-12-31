/** People, invitations, sessions and backups as the server describes them. */

export type Mode = "personal" | "server";
/** "member" is shown as "Editor" where the narrower roles "reader" and "guest" are offered too. */
export type Role = "owner" | "member" | "reader" | "guest";

export type Session = { mode: Mode; needs_setup: boolean };

export type SetupDetails = { setup_code: string; name: string; email: string; password: string };

export type SignInDetails = { email: string; password: string };

export type NewAccount = { email: string; country: string };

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
      /* The rest is shown when the server says it. */
      invited_by_email?: string | null;
      sent_at?: string | null;
      project?: string | null;
      message?: string | null;
      will_see?: string | null;
      can?: string | null;
      cannot?: string | null;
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

export type InvitationRequest = { name: string; role: Role; email?: string; message?: string };

/** The link is in the answer that made the invitation, and in no later one. */
export type NewInvitation = { name: string; link: string };

export type PeopleData = {
  mode: Mode;
  me: { id: string; role: Role };
  people: Person[];
  invitations: Invitation[];
  /** Whether readers and guest reviewers can be invited. */
  has_narrow_roles?: boolean;
  /** Whether the server emails the invitation itself. */
  sends_email?: boolean;
};

export type SignedInSession = {
  id: string;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
  current: boolean;
  /** Such as "Laptop, Firefox", and where from, when the server knows. */
  device?: string | null;
  place?: string | null;
};

export type AccessEntry = { id: string; at: string; what: string; from: string };

export type SecurityData = {
  mode: Mode;
  sessions: SignedInSession[];
  password_changed_at?: string | null;
  second_step?: { label: string; is_on: boolean } | null;
  access_log?: AccessEntry[];
};

export type StoredBackup = {
  id: string;
  at: string;
  size: string;
  contains: string;
  /** What is newer than this backup and would be replaced, such as "3 tickets and 2 runs". */
  newer?: string | null;
};

export type AutomaticBackup = { is_weekly: boolean; folder: string; includes_pdfs: boolean };

export type BackupData = {
  is_only_on_this_computer?: boolean;
  backups?: StoredBackup[];
  automatic?: AutomaticBackup;
  /** Null when there is no backup yet. Left out when the app cannot know. */
  last_backup?: { at: string; size: string; path: string } | null;
};

export const ROLE_WORDS: Record<Role, string> = {
  owner: "Owner",
  member: "Member",
  reader: "Reader",
  guest: "Guest reviewer",
};

export const ROLE_MEANS: Record<Role, string> = {
  owner: "Works in every project, and manages people, keys and settings",
  member: "Works in every project, but does not manage people, keys or settings",
  reader: "Sees the whole project",
  guest: "Reads and comments on what you share",
};

export const ROLE_CAN: Record<Role, string> = {
  owner: "Everything",
  member: "Change work, not settings",
  reader: "Read the whole project",
  guest: "Read and comment on what is shared",
};

/** The word for a role. A member is an "Editor" beside the narrower roles. */
export function roleWord(role: Role, hasNarrowRoles?: boolean): string {
  return hasNarrowRoles && role === "member" ? "Editor" : ROLE_WORDS[role];
}

export function rolesOffered(hasNarrowRoles?: boolean): Role[] {
  return hasNarrowRoles ? ["guest", "reader", "member", "owner"] : ["member", "owner"];
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

export const PERSONAL_MODE_TITLE = "People are off in personal mode";

export const PERSONAL_MODE_TEXT =
  "Only you use this app, so there is no sign-in. To share it, run the server in server mode: set APP_MODE=server and PUBLIC_URL, then start it again.";

/** Whether the person is the only owner, who cannot leave or become a member. */
export function isLastOwner(people: Person[], person: Person): boolean {
  return person.role === "owner" && people.filter((other) => other.role === "owner").length === 1;
}
