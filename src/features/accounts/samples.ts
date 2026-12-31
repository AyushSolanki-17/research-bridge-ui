/** Made-up people and sessions for the preview pages. */

import { ApiError } from "@/core/errors/ApiError";
import type { OpenInvitation, PeopleData, SecurityData, Session } from "./accounts";

export const SERVER_SESSION: Session = { mode: "server", needs_setup: false };
export const PERSONAL_SESSION: Session = { mode: "personal", needs_setup: false };

export const TOO_MANY = new ApiError("tooMany", "Too many tries. Wait 15 minutes and try again.", {
  requestId: "req-example",
});

export const WRONG = new ApiError("signedOut", "The email or password is not right.", {
  requestId: "req-example",
});

export const SAMPLE_INVITATION: Extract<OpenInvitation, { state: "open" }> = {
  state: "open",
  name: "Tom Becker",
  role: "member",
  expires_at: "2027-01-07T12:00:00Z",
  invited_by: "Asha Rao",
};

export const SAMPLE_PEOPLE: PeopleData = {
  mode: "server",
  me: { id: "p1", role: "owner" },
  people: [
    {
      id: "p1",
      name: "Asha Rao",
      email: "asha@example.org",
      role: "owner",
      joined_at: "2026-10-02T09:00:00Z",
      last_seen_at: "2026-12-31T13:00:00Z",
    },
    {
      id: "p2",
      name: "Tom Becker",
      email: "tom@example.org",
      role: "member",
      joined_at: "2026-11-12T09:00:00Z",
      last_seen_at: null,
    },
  ],
  invitations: [
    {
      id: "i1",
      name: "Mei Chen",
      role: "member",
      created_at: "2026-12-31T10:00:00Z",
      expires_at: "2027-01-07T10:00:00Z",
    },
  ],
};

export const SAMPLE_SECURITY: SecurityData = {
  mode: "server",
  sessions: [
    {
      id: "s1",
      created_at: "2026-12-30T08:00:00Z",
      last_seen_at: "2026-12-31T13:00:00Z",
      expires_at: "2027-01-29T08:00:00Z",
      current: true,
    },
    {
      id: "s2",
      created_at: "2026-12-20T20:14:00Z",
      last_seen_at: "2026-12-28T07:00:00Z",
      expires_at: "2027-01-19T20:14:00Z",
      current: false,
    },
  ],
};

/** An invitation with everything the server may add. */
export const FULL_INVITATION: Extract<OpenInvitation, { state: "open" }> = {
  ...SAMPLE_INVITATION,
  role: "guest",
  invited_by_email: "asha@example.org",
  sent_at: "2026-12-31T10:00:00Z",
  project: "Long documents with less memory",
  message: "Could you read the comparison and the main claim before our meeting?",
  will_see: "The dossier: question, papers, comparison, evidence, decisions and claims",
  can: "Read, and comment on any item",
  cannot: "Edit, see other projects, or see the budget",
};

export const FULL_PEOPLE: PeopleData = {
  ...SAMPLE_PEOPLE,
  has_narrow_roles: true,
  sends_email: true,
};

export const FULL_SECURITY: SecurityData = {
  ...SAMPLE_SECURITY,
  password_changed_at: "2026-10-02T09:00:00Z",
  second_step: { label: "An app on your phone", is_on: true },
  sessions: SAMPLE_SECURITY.sessions.map((session, index) => ({
    ...session,
    device: index === 0 ? "Laptop, Firefox" : "Phone, app",
    place: "Pune, India",
  })),
  access_log: [
    { id: "a1", at: "2026-12-30T14:44:00Z", what: "New sign-in", from: "Windows computer" },
    { id: "a2", at: "2026-12-30T08:32:00Z", what: "Run 7 corrected", from: "Laptop" },
  ],
};
