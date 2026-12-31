import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EpicListView } from "./EpicListView";
import { EpicView } from "./EpicView";
import { BIG_EPIC, SAMPLE_EPICS } from "./samples";

describe("epics", () => {
  it("explains epics that are turned off and offers no new one", () => {
    const off = { ...SAMPLE_EPICS, usesEpics: false };
    render(<EpicListView data={{ status: "ready", value: off }} onAdd={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Epics are turned off" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "New epic" })).toBeNull();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("keeps every one of 60 tickets reachable", () => {
    render(<EpicView data={{ status: "ready", value: BIG_EPIC }} />);
    expect(screen.getByText("LDM-1 and 59 more")).toBeDefined();
    expect(screen.getByRole("link", { name: /^LDM-60 / })).toBeDefined();
  });
});
