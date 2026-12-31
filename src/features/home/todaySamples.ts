/** A made-up day, for the preview page and tests. */

import type { TodayData } from "./today";

const HREF = "/preview/home/today";

export const SAMPLE_TODAY: TodayData = {
  name: "Asha",
  has_projects: true,
  decisions: [
    {
      id: "d1",
      kind: "question",
      area: "engineering",
      title: "The memory test fails on 32k tokens. Lower the batch size to 2, or skip that length?",
      detail: "Lowering keeps the 32k result but takes about twice as long.",
      waiting: "Claude Code waits 40 minutes · LDM-14",
      href: "/preview/agents/question",
      options: [
        { id: "lower", label: "Lower it to 2" },
        { id: "skip", label: "Skip 32k" },
      ],
    },
    {
      id: "d2",
      kind: "review",
      area: "engineering",
      title: "Review “Add windowed attention”",
      detail: "LDM-12 · Claude Code finished · 1 of 14 checks failed",
      waiting: null,
      href: "/preview/reviews/review",
      options: [],
    },
    {
      id: "d5",
      kind: "permission",
      area: "engineering",
      title: "Allow Codex to install one package",
      detail: "WEB-7 · Add a publications page · uses the network",
      waiting: null,
      href: HREF,
      options: [],
    },
    {
      id: "d3",
      kind: "claim",
      area: "research",
      title: "Check a claim: the result behind it changed",
      detail: "Accuracy went from 81.4 to 80.1 in Run 7",
      waiting: null,
      href: HREF,
      options: [],
    },
    {
      id: "d4",
      kind: "suggestion",
      area: "research",
      title: "4 suggested table cells for the comparison",
      detail: "From “Sparse Reading at Scale”",
      waiting: null,
      href: HREF,
      options: [],
    },
  ],
  blocked: [
    {
      id: "b1",
      title: "LDM-14 Write the memory test",
      href: HREF,
      detail: "Blocked by an agent’s question",
      state: "Blocked",
    },
  ],
  next: [
    {
      id: "n1",
      title: "WEB · Redirect the old links",
      href: HREF,
      detail: "WEB-8 · ready, nobody yet",
      state: null,
    },
  ],
  due: [
    {
      id: "u1",
      title: "Revise “Attention cost”",
      href: HREF,
      detail: "Due yesterday",
      state: "1 day late",
    },
  ],
  running: [
    {
      id: "r1",
      title: "Run 9, window 1024",
      href: HREF,
      detail: "Lab workstation · last signal 1 minute ago",
      state: "Running",
    },
  ],
  recent: [
    { id: "x1", title: "Where Windows Fail", href: HREF },
    { id: "x2", title: "Use LongForm", href: HREF },
  ],
};

export const FIRST_DAY: TodayData = {
  name: "Asha",
  has_projects: false,
  decisions: [],
  blocked: [],
  next: [],
  due: [],
  running: [],
  recent: [],
};
