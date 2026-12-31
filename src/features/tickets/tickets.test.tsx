import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import type { Project } from "@/features/projects";
import type { Sprint } from "@/features/sprints";
import { fakeServer, refusal } from "@/testing/fakeServer";
import { renderApp } from "@/testing/renderApp";
import { findByKeys, placeTicket, type Ticket } from "./data/ticket";

const PROJECT: Project = {
  id: "p1",
  name: "Bridge",
  short_name: "RB",
  goal: "Finish it.",
  kind: "both",
  parts: ["research", "engineering"],
  milestones: [],
  next_deadline: null,
};

const SPRINT: Sprint = {
  id: "s1",
  title: "Foundation",
  goal: "",
  order: 1,
  status: "ready",
  waiting_for: [],
  needs: [],
  column: 0,
  ticket_count: 1,
  done_count: 0,
};

function ticket(number: number, fields: Partial<Ticket> = {}): Ticket {
  return {
    id: `t${number}`,
    project_id: "p1",
    key: `RB-${number}`,
    title: `Ticket ${number}`,
    description: "",
    side: "engineering",
    checks: ["It works"],
    state: "todo",
    state_since: "2026-12-22T12:00:00Z",
    priority: "normal",
    reason: "",
    needs: [],
    parent: null,
    subtasks: [],
    sprint: null,
    block: null,
    can_start: true,
    version: 3,
    ...fields,
  };
}

function boardOf(tickets: Ticket[] | (() => Ticket[])) {
  return {
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/sprints": [SPRINT],
    "GET /api/projects/p1/tickets": tickets,
  };
}

const column = (name: string) => screen.findByRole("region", { name });

test("a card shows its side, reason, block and what it needs, in words", async () => {
  const needed = { id: "t1", key: "RB-1", title: "Ticket 1", state: "todo" as const };
  const waiting = ticket(2, { needs: [needed], can_start: false, reason: "Reviewers asked" });
  const blocked = ticket(3, { side: "shared", block: { note: "No access", since: "" } });
  fakeServer(boardOf([ticket(1), waiting, blocked]));
  renderApp("/projects/p1/board");

  const [first, second, third] = within(await column("To do")).getAllByRole("listitem");
  expect(first?.textContent).toContain("Engineering");
  expect(first?.textContent).toContain("Can start now");
  expect(first?.textContent).toContain("No reason yet");
  expect(second?.textContent).toContain("Needs RB-1");
  expect(second?.textContent).toContain("Reviewers asked");
  expect(second?.textContent).not.toContain("Can start now");
  expect(third?.textContent).toContain("Shared");
  expect(third?.textContent).toContain("Blocked: No access");
});

test("the reason is not shown when research is off", async () => {
  const engineering: Project = { ...PROJECT, kind: "engineering", parts: ["engineering"] };
  fakeServer({ ...boardOf([ticket(1)]), "GET /api/projects/p1": engineering });
  renderApp("/projects/p1/board");

  await column("To do");
  expect(screen.queryByText("No reason yet")).toBeNull();
  const sides = within(screen.getByLabelText("Side")).getAllByRole("option");
  expect(sides.map((side) => side.textContent)).toEqual(["All sides", "Engineering", "Shared"]);
});

test("a button moves a ticket, keeps the focus on it and says so", async () => {
  let state: Ticket["state"] = "todo";
  const changes = fakeServer({
    ...boardOf(() => [ticket(1, { state })]),
    "POST /api/tickets/t1/move": () => {
      state = "in_progress";
      return ticket(1, { state });
    },
  });
  const person = renderApp("/projects/p1/board");

  await person.click(await screen.findByRole("button", { name: "Move RB-1 to In progress" }));

  expect(await screen.findByText("RB-1 is in In progress.")).toBeTruthy();
  const link = within(await column("In progress")).getByRole("link", { name: /RB-1/ });
  expect(document.activeElement).toBe(link);
  expect(changes[0]?.body).toEqual({ to: "in_progress", before: null, version: 3 });
});

test("the focus goes to the heading when a moved card leaves the filter", async () => {
  let tickets = [ticket(1)];
  fakeServer({
    ...boardOf([]),
    "GET /api/projects/p1/tickets?can_start=true": () => tickets,
    "POST /api/tickets/t1/move": () => {
      tickets = [];
      return ticket(1);
    },
  });
  const person = renderApp("/projects/p1/board?can_start=true");

  await person.click(await screen.findByRole("button", { name: "Move RB-1 to In progress" }));

  await screen.findByText("RB-1 is in In progress.");
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Board" }));
});

test("the buttons up and down name the ticket that comes after", async () => {
  const tickets = [ticket(1), ticket(2), ticket(3)];
  const changes = fakeServer({
    ...boardOf(tickets),
    "POST /api/tickets/t3/move": ticket(3),
    "POST /api/tickets/t1/move": ticket(1),
  });
  const person = renderApp("/projects/p1/board");

  await person.click(await screen.findByRole("button", { name: "Move RB-3 up" }));
  await screen.findByText("RB-3 is in To do.");
  await person.click(screen.getByRole("button", { name: "Move RB-1 down" }));
  await screen.findByText("RB-1 is in To do.");

  expect(changes.map((change) => change.body)).toMatchObject([{ before: "t2" }, { before: "t3" }]);
});

test("a refused card moves back with the server's message", async () => {
  const answer = Promise.withResolvers<Response>();
  fakeServer({
    ...boardOf([ticket(1)]),
    "POST /api/tickets/t1/move": () => answer.promise,
  });
  renderApp("/projects/p1/board");
  const card = within(await column("To do")).getByRole("listitem");
  const dataTransfer = { setData: () => undefined };

  fireEvent.dragStart(card, { dataTransfer });
  fireEvent.dragOver(await column("Done"), { dataTransfer });
  fireEvent.drop(await column("Done"), { dataTransfer });

  expect(within(await column("Done")).getByRole("listitem")).toBeTruthy();
  answer.resolve(refusal(409, "A ticket moves one step at a time."));
  expect((await screen.findByRole("alert")).textContent).toContain("one step at a time");
  await waitFor(async () =>
    expect(within(await column("To do")).getByRole("listitem")).toBeTruthy(),
  );
});

test("the side filter asks the server for that side only", async () => {
  fakeServer({
    ...boardOf([ticket(1), ticket(2, { side: "research" })]),
    "GET /api/projects/p1/tickets?side=research": [ticket(2, { side: "research" })],
  });
  const person = renderApp("/projects/p1/board");

  await person.selectOptions(await screen.findByLabelText("Side"), "Research");

  await waitFor(() => expect(screen.queryByRole("link", { name: /RB-1/ })).toBeNull());
  expect(await screen.findByRole("link", { name: /RB-2/ })).toBeTruthy();
  // The filter never leaves the screen, so the keyboard keeps its place.
  expect(document.activeElement).toBe(screen.getByLabelText("Side"));
});

test("a new ticket names what it needs by number", async () => {
  const changes = fakeServer({
    ...boardOf([ticket(1), ticket(2)]),
    "POST /api/projects/p1/tickets": ticket(3),
  });
  const person = renderApp("/projects/p1/board");
  await person.click(await screen.findByRole("button", { name: "New ticket" }));
  const form = within(screen.getByRole("dialog"));

  await person.type(form.getByLabelText("Title"), "Write the parser");
  await person.click(form.getByLabelText("Engineering"));
  await person.type(form.getByLabelText(/^Checks/), "It reads a file{enter}It refuses a wrong one");
  await person.selectOptions(form.getByLabelText("Sprint"), "Foundation");
  await person.type(form.getByLabelText(/^Needs/), "rb-1, RB-9");
  await person.click(form.getByRole("button", { name: "Add ticket" }));
  // The error stands at its field, and the keyboard goes there.
  expect(await form.findByText(/There is no ticket RB-9/)).toBeTruthy();
  expect(document.activeElement).toBe(form.getByLabelText(/^Needs/));
  expect(changes).toHaveLength(0);

  await person.clear(form.getByLabelText(/^Needs/));
  await person.type(form.getByLabelText(/^Needs/), "rb-1 RB-2");
  await person.click(form.getByRole("button", { name: "Add ticket" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(changes[0]?.body).toEqual({
    title: "Write the parser",
    description: "",
    side: "engineering",
    checks: ["It reads a file", "It refuses a wrong one"],
    priority: "normal",
    reason: "",
    needs: ["t1", "t2"],
    parent_id: null,
    sprint_id: "s1",
  });
});

test("an old edit is refused, and what was typed stays", async () => {
  const shown = { ...ticket(1), history: [] };
  const changes = fakeServer({
    ...boardOf([ticket(1)]),
    "GET /api/tickets/t1": shown,
    "PATCH /api/tickets/t1": refusal(409, "This ticket was changed meanwhile."),
  });
  const person = renderApp("/projects/p1/tickets/t1");
  await person.click(await screen.findByRole("button", { name: "Edit ticket" }));
  const form = within(screen.getByRole("dialog"));

  await person.type(form.getByLabelText("Title"), " again");
  await person.click(form.getByRole("button", { name: "Save ticket" }));

  expect((await form.findByRole("alert")).textContent).toContain("changed meanwhile");
  expect(form.getByLabelText<HTMLInputElement>("Title").value).toBe("Ticket 1 again");
  expect(changes[0]?.body).toMatchObject({ version: 3 });
});

test("the ticket's page shows its history, blocks it and unblocks it", async () => {
  let block: Ticket["block"] = null;
  const line = { at: "2026-12-22T12:00:00Z", person_id: "me", text: "Changed title" };
  const history = [{ ...line, changes: [{ field: "title", before: "Old", after: "Ticket 1" }] }];
  const changes = fakeServer({
    ...boardOf([]),
    "GET /api/tickets/t1": () => ({ ...ticket(1, { block }), history }),
    "POST /api/tickets/t1/block": () => {
      block = { note: "No access", since: "2026-12-22T12:00:00Z" };
      return ticket(1, { block });
    },
    "DELETE /api/tickets/t1/block?version=3": () => {
      block = null;
      return ticket(1);
    },
  });
  const person = renderApp("/projects/p1/tickets/t1");

  expect(await screen.findByText("Changed title")).toBeTruthy();
  expect(screen.getByText("Old")).toBeTruthy();
  await person.type(screen.getByLabelText("What blocks it?"), "No access");
  await person.click(screen.getByRole("button", { name: "Block" }));
  expect(await screen.findByText("Blocked: No access")).toBeTruthy();
  await person.click(screen.getByRole("button", { name: "Unblock" }));
  expect(await screen.findByLabelText("What blocks it?")).toBeTruthy();
  expect(changes[0]?.body).toEqual({ note: "No access", version: 3 });
});

test("what was typed stays when the server stops answering", async () => {
  let isDown = false;
  const whileUp = (answer: object) => () => {
    if (isDown) throw new TypeError("Failed to fetch");
    return answer;
  };
  fakeServer({
    "GET /api/tickets/t1": whileUp({ ...ticket(1), history: [] }),
    "GET /api/projects/p1": whileUp(PROJECT),
    "GET /api/projects/p1/sprints": whileUp([SPRINT]),
    "GET /api/projects/p1/tickets": whileUp([ticket(1)]),
    "PATCH /api/tickets/t1": whileUp(ticket(1)),
  });
  const person = renderApp("/projects/p1/tickets/t1");
  await person.click(await screen.findByRole("button", { name: "Edit ticket" }));
  await person.type(screen.getByLabelText("Description (optional)"), "Half a page");

  isDown = true;
  await person.click(screen.getByRole("button", { name: "Save ticket" }));

  expect((await screen.findByRole("alert")).textContent).toContain("cannot be reached");
  // Returning to the window loads the page again, which fails too.
  fireEvent(document, new Event("visibilitychange", { bubbles: true }));
  await new Promise((done) => setTimeout(done, 20));
  const description = screen.getByLabelText<HTMLTextAreaElement>("Description (optional)");
  expect(description.value).toBe("Half a page");
});

test("two checks with the same words are still shown right after an edit", async () => {
  let checks = ["same", "same", "other"];
  fakeServer({
    "GET /api/tickets/t1": () => ({ ...ticket(1, { checks }), history: [] }),
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/sprints": [],
    "PATCH /api/tickets/t1": () => {
      checks = ["other", "same"];
      return ticket(1, { checks });
    },
  });
  const person = renderApp("/projects/p1/tickets/t1");
  await person.click(await screen.findByRole("button", { name: "Edit ticket" }));

  await person.click(screen.getByRole("button", { name: "Save ticket" }));

  const details = screen.getByRole("region", { name: "What to do" });
  await waitFor(() => {
    const shown = within(details).getAllByRole("listitem");
    expect(shown.map((item) => item.textContent)).toEqual(["other", "same"]);
  });
});

test("a ticket is not shown under another project's address", async () => {
  fakeServer({
    "GET /api/tickets/t1": { ...ticket(1), history: [] },
    "GET /api/projects/p2": { ...PROJECT, id: "p2" },
    "GET /api/projects/p2/sprints": [],
  });
  renderApp("/projects/p2/tickets/t1");

  expect((await screen.findByRole("alert")).textContent).toContain("no such ticket");
});

test("a thousand tickets are placed and found without searching the list for each", () => {
  const many = Array.from({ length: 1000 }, (_, index) => ticket(index + 1));
  const last = many.at(-1) as Ticket;

  const moved = placeTicket(many, { ticket: last, to: "review", before: "t1" });
  expect(moved).toHaveLength(1000);
  expect(moved[0]).toMatchObject({ id: "t1000", state: "review" });

  const reads = vi.fn();
  const watched = many.map((each) => ({
    ...each,
    get key() {
      reads();
      return each.key;
    },
  }));
  const names = many.map((each) => each.key).join(" ");
  expect(findByKeys("needs", names, watched)).toHaveLength(1000);
  // Once for each ticket. A search for each name would read half a million.
  expect(reads).toHaveBeenCalledTimes(1000);
});
