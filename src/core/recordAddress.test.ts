import { describe, expect, it } from "vitest";
import { recordAddress } from "./recordAddress";

describe("recordAddress", () => {
  it("maps every routed record kind to its project address", () => {
    expect(recordAddress("p1", "question", "q1")).toBe("/projects/p1/questions/q1");
    expect(recordAddress("p1", "decision", "d1")).toBe("/projects/p1/decisions/d1");
    expect(recordAddress("p1", "paper", "pp1")).toBe("/projects/p1/papers/pp1");
    expect(recordAddress("p1", "experiment", "e1")).toBe("/projects/p1/experiments/e1");
    expect(recordAddress("p1", "claim", "c1")).toBe("/projects/p1/claims/c1");
    expect(recordAddress("p1", "ticket", "t1")).toBe("/projects/p1/tickets/t1");
    expect(recordAddress("p1", "epic", "ep1")).toBe("/projects/p1/epics/ep1");
    expect(recordAddress("p1", "section", "s1")).toBe("/projects/p1/paper-plan");
  });

  it("returns undefined for kinds without a screen yet so they do not become broken links", () => {
    expect(recordAddress("p1", "run", "r1")).toBeUndefined();
    expect(recordAddress("p1", "idea", "i1")).toBeUndefined();
    expect(recordAddress("p1", "course", "co1")).toBeUndefined();
    expect(recordAddress("p1", "artifact", "a1")).toBeUndefined();
  });
});
