import { screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { fakeServer } from "@/testing/fakeServer";
import { renderApp } from "@/testing/renderApp";
import type { Home, HomeItem } from "../data/home";

const EMPTY: Home = { needs_decision: [], blocked: [], due: [], recent: [] };

function item(fields: Partial<HomeItem>): HomeItem {
  return {
    kind: "review",
    project: { id: "p1", short_name: "RB", name: "Bridge" },
    title: "RB-1 Write the parser",
    text: "Ready for your review",
    date: "2026-12-22T12:00:00Z",
    ticket_id: "t1",
    ...fields,
  };
}

const list = (name: string) => screen.findByRole("region", { name });

test("each list shows the server's words, and each item opens its ticket or project", async () => {
  const milestone = { kind: "milestone", title: "Submit", text: "Overdue by 2 days" };
  fakeServer({
    "GET /api/home": {
      ...EMPTY,
      needs_decision: [item({}), item({ kind: "new", ticket_id: "t2", text: "An agent asks" })],
      blocked: [item({ kind: "blocked", text: "No access" })],
      due: [item({ ...milestone, date: "2026-12-20", ticket_id: null })],
    },
  });
  renderApp("/");

  const decisions = within(await list("Needs a decision"));
  expect(decisions.getByText("Ready for your review")).toBeTruthy();
  expect(decisions.getByText("An agent asks")).toBeTruthy();
  const links = decisions.getAllByRole("link").map((link) => link.getAttribute("href"));
  expect(links).toEqual(["/projects/p1/tickets/t1", "/projects/p1/tickets/t2"]);

  expect(within(await list("Blocked")).getByText("No access")).toBeTruthy();
  const due = within(await list("Due"));
  expect(due.getByText("Overdue by 2 days")).toBeTruthy();
  expect(due.getByRole("link", { name: "Submit" }).getAttribute("href")).toBe("/projects/p1");
});

test("empty lists say that nothing waits", async () => {
  fakeServer({ "GET /api/home": EMPTY });
  renderApp("/");

  expect(await screen.findByText("Nothing waits for you.")).toBeTruthy();
  expect(screen.getByText("Nothing is blocked.")).toBeTruthy();
  expect(screen.getByText("No deadline is near.")).toBeTruthy();
});
