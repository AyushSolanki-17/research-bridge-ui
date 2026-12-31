import { screen, waitFor, within } from "@testing-library/react";
import { expect, test } from "vitest";
import type { Project } from "@/features/projects";
import { fakeServer } from "@/testing/fakeServer";
import { renderApp } from "@/testing/renderApp";
import type { Sprint } from "./data/sprint";
import { stagesOf } from "./data/stages";

function sprint(id: string, column: number, needs: string[], fields: Partial<Sprint> = {}): Sprint {
  return {
    id,
    title: `Sprint ${id}`,
    goal: "",
    order: 1,
    status: "ready",
    waiting_for: [],
    needs,
    column,
    ticket_count: 4,
    done_count: 1,
    ...fields,
  };
}

const PROJECT: Project = {
  id: "p1",
  name: "Bridge",
  short_name: "RB",
  goal: "Ship it.",
  kind: "both",
  parts: ["research", "engineering"],
  milestones: [],
  next_deadline: null,
};

const BASE = sprint("base", 0, [], { status: "started" });
const NEXT = sprint("next", 1, ["base"], {
  order: 2,
  status: "waiting",
  waiting_for: ["Sprint base"],
});

test("the diagram and the list say which sprints can start", async () => {
  fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/sprints": [BASE, NEXT],
  });
  renderApp("/projects/p1/sprints");

  const diagram = await screen.findByRole("region", { name: "Order of the sprints" });
  expect(within(diagram).getByRole("link", { name: /Sprint next/ }).textContent).toContain(
    "Waits for Sprint base",
  );
  const list = screen.getByRole("region", { name: "The same as a list" });
  const [first, second] = within(list).getAllByRole("listitem");
  expect(first?.textContent).toContain("Started. 1 of 4 tickets are done.");
  expect(second?.textContent).toContain("Waits for Sprint base");
});

test("a sprint is added, changed and moved earlier", async () => {
  const changes = fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/sprints": [BASE, NEXT],
    "POST /api/projects/p1/sprints": BASE,
    "PATCH /api/sprints/next": NEXT,
  });
  const person = renderApp("/projects/p1/sprints");

  await person.click(await screen.findByRole("button", { name: "New sprint" }));
  await person.type(screen.getByLabelText("Title"), "Polish");
  await person.click(screen.getByRole("button", { name: "Add sprint" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  await person.click(screen.getByRole("button", { name: "Edit Sprint next" }));
  await person.type(screen.getByLabelText("Goal (optional)"), "Ship");
  await person.click(screen.getByRole("button", { name: "Save sprint" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  await person.click(screen.getByRole("button", { name: "Move Sprint next earlier" }));
  await waitFor(() => expect(changes).toHaveLength(3));
  expect(changes.map((change) => change.body)).toEqual([
    { title: "Polish", goal: "" },
    { title: "Sprint next", goal: "Ship" },
    { order: 1 },
  ]);
});

test("sprints of one time step share a stage, and stages stand in order", () => {
  const stages = stagesOf([sprint("end", 2, ["next"]), BASE, NEXT, sprint("side", 1, ["base"])]);
  expect(stages.map((stage) => stage.sprints.map((each) => each.id))).toEqual([
    ["base"],
    ["next", "side"],
    ["end"],
  ]);
});
