/** Made-up code, for the preview page and tests. */

import type { CodeData } from "./code";

const HREF = "/preview/code/pulls";
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const ticket = (key: string, state: "in_progress" | "review" | "done") => ({
  key,
  href: HREF,
  state,
});

export const SAMPLE_CODE: CodeData = {
  pulls: [
    {
      id: "p31",
      number: 31,
      title: "Add windowed attention",
      href: HREF,
      branch: "windowed-attention",
      into: "main",
      ticket: ticket("LDM-12", "review"),
      checks: { state: "failed", passed: 13, failed: 1 },
      code_state: "open",
    },
    {
      id: "p32",
      number: 32,
      title: "Memory test",
      href: HREF,
      branch: "memory-test",
      into: "main",
      ticket: ticket("LDM-14", "in_progress"),
      checks: { state: "running", passed: 0, failed: 0 },
      code_state: "draft",
    },
    {
      id: "p28",
      number: 28,
      title: "Load LongForm",
      href: HREF,
      branch: "load-data",
      into: "main",
      ticket: ticket("LDM-11", "done"),
      checks: { state: "passed", passed: 9, failed: 0 },
      code_state: "merged",
    },
    {
      id: "p29",
      number: 29,
      title: "Log memory per step",
      href: HREF,
      branch: "memory-log",
      into: "main",
      ticket: null,
      checks: { state: "not_known", passed: 0, failed: 0 },
      code_state: "merged",
    },
  ],
  repositories: [
    { id: "r1", name: "ldm-code", detail: "4 branches · last commit today", access: "write" },
    { id: "r2", name: "ldm-paper", detail: "1 branch · last commit 18 Dec", access: "read" },
  ],
  commits: [
    {
      sha: "a41c9e2f00",
      message: "Add window path to attention",
      href: HREF,
      repository: "ldm-code",
      runs: [
        { id: "r7", name: "Run 7", href: HREF },
        { id: "r9", name: "Run 9", href: HREF },
      ],
    },
    {
      sha: "e93fa40b00",
      message: "Test short documents",
      href: HREF,
      repository: "ldm-code",
      runs: [],
    },
  ],
  answered_at: ago(2),
  is_stale: false,
};

export const STALE_CODE: CodeData = { ...SAMPLE_CODE, answered_at: ago(200), is_stale: true };
