/** Made-up people and sessions for the preview pages. */

import { RequestError } from "@/lib/request";
import type { OpenInvitation, PeopleData, SecurityData, Session } from "./accounts";

export const SERVER_SESSION: Session = { mode: "server", needs_setup: false };
export const PERSONAL_SESSION: Session = { mode: "personal", needs_setup: false };

export const TOO_MANY = new RequestError(
  "Too many tries. Wait 15 minutes and try again.",
  429,
  "req-example",
);

export const WRONG = new RequestError("The email or password is not right.", 401, "req-example");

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
