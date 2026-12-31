/** Every state that the server can report, with the one word, icon and colour shown for it. */

import type { Tone } from "@/components/data/Tag";
import type { IconName } from "@/components/icons/Icon";

export type Look = [word: string, icon: IconName, tone?: Tone];

export const STATE_LOOKS = {
  ticket: {
    todo: ["To do", "circle"],
    in_progress: ["In progress", "circleDot", "blue"],
    review: ["Review", "eye", "waiting"],
    done: ["Done", "circleCheck", "green"],
    blocked: ["Blocked", "octagonAlert", "red"],
    waiting: ["Waiting for another ticket", "hourglass"],
    ready: ["Ready", "circlePlay", "green"],
  },
  sprint: {
    ready: ["Ready", "circlePlay", "green"],
    waiting: ["Waiting", "hourglass"],
    started: ["Started", "circleDot", "blue"],
    done: ["Done", "circleCheck", "green"],
    blocked: ["Blocked", "octagonAlert", "red"],
  },
  sprintDates: {
    planned: ["Planned", "calendar"],
    active: ["Active", "circleDot", "blue"],
    finished: ["Finished", "circleCheck", "green"],
  },
  epic: {
    not_started: ["Not started", "circle"],
    in_progress: ["In progress", "circleDot", "blue"],
    done: ["Done", "circleCheck", "green"],
    stopped: ["Stopped", "circleStop"],
  },
  project: {
    active: ["Active", "circleDot", "blue"],
    archived: ["Archived", "circleStop"],
    deleted: ["Deleted", "circleSlash", "red"],
  },
  question: {
    open: ["Open", "circleQuestion", "blue"],
    answered: ["Answered", "circleCheck", "green"],
    dropped: ["Dropped", "circleSlash"],
  },
  hypothesis: {
    untested: ["Untested", "circleDashed"],
    supported: ["Supported", "circleCheck", "green"],
    not_supported: ["Not supported", "circleX", "red"],
    unclear: ["Unclear", "circleQuestion", "orange"],
  },
  idea: {
    new: ["New", "circleDashed"],
    chosen: ["Chosen", "circleCheck", "green"],
    planned: ["Planned", "calendar"],
    dropped: ["Dropped", "circleSlash"],
  },
  proposal: {
    not_tested: ["Not tested", "circleDashed"],
    weak: ["Weak", "circleDashedDot", "orange"],
    good: ["Good", "circleCheck", "green"],
  },
  decisionRecord: {
    proposed: ["Proposed", "circleDashed"],
    accepted: ["Accepted", "circleCheck", "green"],
    replaced: ["Replaced", "refresh"],
  },
  check: {
    not_checked: ["Not checked", "circleDashed"],
    checked: ["Checked", "circleCheck", "green"],
    outdated: ["Outdated", "refresh", "orange"],
  },
  paperDecision: {
    undecided: ["Undecided", "circleDashed"],
    included: ["Included", "circleCheck", "green"],
    excluded: ["Excluded", "circleMinus", "red"],
    deferred: ["Deferred", "clock", "orange"],
  },
  reading: {
    to_read: ["To read", "bookmark"],
    reading: ["Reading", "bookOpen", "blue"],
    read: ["Read", "bookCheck", "green"],
  },
  experiment: {
    planned: ["Planned", "calendar"],
    running: ["Running", "loader", "blue"],
    concluded: ["Concluded", "flag", "solid"],
  },
  outcome: {
    supports: ["Supports", "circleCheck", "green"],
    does_not_support: ["Does not support", "circleX", "red"],
    unclear: ["Unclear", "circleQuestion", "orange"],
    failed: ["Failed", "circleX", "red"],
  },
  run: {
    running: ["Running", "loader", "blue"],
    finished: ["Finished", "circleCheck", "green"],
    failed: ["Failed", "circleX", "red"],
    cancelled: ["Cancelled", "circleSlash"],
    corrected: ["Corrected", "penSquare", "orange"],
    no_news: ["No news", "unlink", "orange"],
    not_valid: ["Not valid", "circleSlash", "red"],
  },
  agentTask: {
    queued: ["Queued", "hourglass"],
    taken: ["Taken", "circlePlay", "blue"],
    asking: ["Asking", "circleQuestion", "waiting"],
    in_review: ["In review", "eye", "waiting"],
    approved: ["Approved", "circleCheck", "green"],
    sent_back: ["Sent back", "refresh", "orange"],
    no_news: ["No news", "unlink", "orange"],
  },
  proof: {
    supports: ["Supports", "circleCheck", "green"],
    partly_supports: ["Partly supports", "circleDashedDot", "orange"],
    speaks_against: ["Speaks against", "circleX", "red"],
  },
  claimFlag: {
    no_proof: ["No proof", "unlink", "red"],
    result_changed: ["Result changed", "refresh", "waiting"],
    paper_retracted: ["Paper retracted", "fileX", "red"],
    uncommitted_code: ["Uncommitted code", "branch", "orange"],
    code_version_not_known: ["Code version not known", "circleQuestion", "orange"],
    has_opposing_proof: ["Has opposing proof", "scale", "orange"],
    code_not_committed: ["Uncommitted code", "branch", "orange"],
    only_one_run: ["Rests on one run", "circleDashedDot", "orange"],
    reported_by_agent: ["Reported by an agent", "agent", "orange"],
    speaks_against: ["Has opposing proof", "scale", "orange"],
  },
  test: {
    passed: ["Passed", "check", "green"],
    failed: ["Failed", "circleX", "red"],
    running: ["Running", "loader", "blue"],
    not_run: ["Not run", "minus"],
    not_known: ["Not known", "circleQuestion", "uncertain"],
  },
  section: {
    not_started: ["Not started", "circle"],
    draft: ["Draft", "penSquare", "blue"],
    ready: ["Ready", "circlePlay", "green"],
  },
  manuscript: {
    writing: ["Writing", "penSquare", "blue"],
    sent: ["Sent", "send", "solid"],
    accepted: ["Accepted", "circleCheck", "green"],
    rejected: ["Rejected", "circleX", "red"],
  },
} satisfies Record<string, Record<string, Look>>;

export type StateKind = keyof typeof STATE_LOOKS;
