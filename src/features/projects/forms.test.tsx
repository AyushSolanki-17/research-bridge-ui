import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StartView } from "@/features/start/StartView";
import { menuGroups } from "@/shell/menuGroups";
import { samplePlaces } from "@/shell/samples";
import type { ProjectKind } from "./data/project";
import { SAMPLE_OVERVIEWS } from "./data/samples";
import { NewProjectFormView } from "./new/NewProjectFormView";
import { OverviewView } from "./project/OverviewView";

function titlesOf(kind: ProjectKind) {
  render(<OverviewView data={{ status: "ready", value: SAMPLE_OVERVIEWS[kind] }} />);
  return screen.getAllByRole("region").map((region) => region.getAttribute("aria-label"));
}

describe("first start and project kinds", () => {
  it("offers three kinds and says that learning is not ready", async () => {
    const choose = vi.fn();
    render(<StartView onChoose={choose} />);
    expect(screen.getByText("Not ready yet")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Learn/ })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /Engineering/ }));
    expect(choose).toHaveBeenCalledWith("engineering");
  });

  it("lists what the chosen kind will show while the person chooses", async () => {
    render(<NewProjectFormView onCreate={vi.fn()} />);
    expect(screen.getByText("Experiments and runs")).toBeTruthy();
    await userEvent.click(screen.getByRole("radio", { name: /For code only/ }));
    expect(screen.queryByText("Experiments and runs")).toBeNull();
    expect(screen.getByText("Agents, repositories, pull requests, docs")).toBeTruthy();
  });

  it("creates a project with its milestones", async () => {
    const create = vi.fn();
    const person = userEvent.setup();
    render(<NewProjectFormView initialKind="research" onCreate={create} />);
    await person.type(screen.getByLabelText("Name"), "Review");
    await person.type(screen.getByLabelText("Short name"), "lrr");
    await person.type(screen.getByLabelText("Goal, in one sentence"), "Read.");
    await person.type(screen.getByLabelText("Milestone"), "Papers chosen");
    await person.click(screen.getByRole("button", { name: "Add a milestone" }));
    await person.click(screen.getByRole("button", { name: "Create project" }));
    expect(create).toHaveBeenCalledWith({
      kind: "research",
      name: "Review",
      short_name: "LRR",
      goal: "Read.",
      milestones: [{ name: "Papers chosen", due_on: null }],
    });
  });

  it("shows an engineering project no research screens", () => {
    const titles = titlesOf("engineering");
    expect(titles).toContain("Epics");
    expect(titles).not.toContain("Claims");
    expect(titles).not.toContain("Papers");
  });

  it("shows a research project no engineering screens", () => {
    const titles = titlesOf("research");
    expect(titles).toContain("Paper plan");
    expect(titles).not.toContain("Agents");
    expect(titles).not.toContain("Epics");
  });

  it("keeps the menu groups in one order and leaves out empty ones", () => {
    const names = (parts: ("research" | "engineering")[]) =>
      menuGroups(samplePlaces(), parts).map((group) => group.name);
    expect(names(["research", "engineering"])).toEqual([
      "Plan",
      "Research",
      "Engineering",
      "Project",
    ]);
    expect(names(["engineering"])).toEqual(["Plan", "Engineering", "Project"]);
    expect(menuGroups(samplePlaces().slice(0, 1), ["research"])).toHaveLength(1);
  });
});
