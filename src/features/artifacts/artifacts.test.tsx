import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AddArtifactView } from "./AddArtifactView";
import { ArtifactsView } from "./ArtifactsView";
import { ArtifactView } from "./ArtifactView";
import { type ArtifactDetail, NO_FILTERS } from "./artifacts";
import {
  SAMPLE_ADD,
  SAMPLE_ARTIFACT_PLACES,
  SAMPLE_DETAIL,
  SAMPLE_LIST,
  SAMPLE_REFUSAL,
  SAMPLE_TEMPLATES,
} from "./samples";
import { TemplatesView } from "./TemplatesView";

function renderArtifact(value: ArtifactDetail) {
  const compare = vi.fn();
  render(
    <ArtifactView
      data={{ status: "ready", value }}
      places={SAMPLE_ARTIFACT_PLACES}
      onDownload={vi.fn()}
      onSaveToGithub={vi.fn()}
      onAccept={vi.fn()}
      onRefuse={vi.fn()}
      onStillRight={vi.fn()}
      onCompare={compare}
      onReaders={vi.fn()}
    />,
  );
  return { compare };
}

describe("artifacts", () => {
  it("says what is wrong with an artifact in words, with a next step", () => {
    render(
      <ArtifactsView
        data={{ status: "ready", value: SAMPLE_LIST }}
        filters={NO_FILTERS}
        places={SAMPLE_ARTIFACT_PLACES}
        onFilter={vi.fn()}
        onPage={vi.fn()}
        onStillRight={vi.fn()}
      />,
    );
    expect(screen.getByText("May be out of date")).toBeTruthy();
    expect(screen.getByText("Missing: What follows")).toBeTruthy();
    expect(screen.getByRole("button", { name: "It is still right" })).toBeTruthy();
  });

  it("runs an agent's page in a frame that cannot reach the app", () => {
    renderArtifact(SAMPLE_DETAIL);
    const frame = screen.getByTitle("Memory report, window 512");
    expect(frame.getAttribute("sandbox")).toBe("allow-scripts");
    expect(screen.getByText(/This page was made by an agent/)).toBeTruthy();
  });

  it("shows the claims and code that use it, and compares an older version", async () => {
    const person = userEvent.setup();
    const { compare } = renderArtifact(SAMPLE_DETAIL);
    expect(screen.getByRole("link", { name: "Window 512 halves memory use" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "model/attention.py" })).toBeTruthy();
    await person.click(screen.getByRole("button", { name: "Compare version 1" }));
    expect(compare).toHaveBeenCalledWith("report", 1);
  });
});

describe("add an artifact", () => {
  function renderAdd() {
    const add = vi.fn();
    render(
      <AddArtifactView
        data={{ status: "ready", value: SAMPLE_ADD }}
        listHref="/preview/artifacts/list"
        onAdd={add}
        onLook={vi.fn()}
        refusal={SAMPLE_REFUSAL}
      />,
    );
    return add;
  }

  it("says which line holds a secret, and never the value", () => {
    renderAdd();
    expect(screen.getByRole("alert").textContent).toContain(
      "Line 12 holds what looks like an API key",
    );
  });

  it("adds a link only with an address", async () => {
    const person = userEvent.setup();
    const add = renderAdd();
    expect(screen.getByRole("button", { name: "Add" })).toHaveProperty("disabled", true);
    await person.click(screen.getByRole("tab", { name: "A link" }));
    await person.click(screen.getByRole("button", { name: "Add" }));
    expect(add).not.toHaveBeenCalled();
    await person.type(screen.getByLabelText("Address"), "https://example.org/page");
    await person.click(screen.getByRole("button", { name: "Add" }));
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({ way: "link", address: "https://example.org/page" }),
    );
  });
});

describe("templates", () => {
  it("shows what each must have and how often it was used", () => {
    render(
      <TemplatesView
        data={{ status: "ready", value: SAMPLE_TEMPLATES }}
        addHref="/preview/artifacts/add"
        agentsHref="/preview/agents/connections"
        onBringIn={vi.fn()}
        onNewTemplate={vi.fn()}
        onEditTemplate={vi.fn()}
        onNewGuideline={vi.fn()}
        onEditGuideline={vi.fn()}
      />,
    );
    expect(screen.getByText("Goal, What is not included, How we know it is done")).toBeTruthy();
    expect(screen.getByText("5 times")).toBeTruthy();
    expect(screen.getAllByText("Not yet")).toHaveLength(2);
  });
});
