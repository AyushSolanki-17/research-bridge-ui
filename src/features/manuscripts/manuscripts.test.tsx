import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PaperPlanView } from "./PaperPlanView";
import { SAMPLE_PLAN } from "./samples";

describe("paper plan", () => {
  it("lists claims on one run before sending and links sections to their question", () => {
    render(<PaperPlanView data={{ status: "ready", value: SAMPLE_PLAN }} />);
    const before = screen.getByRole("region", { name: "Before sending" });
    expect(within(before).getByText("Rests on one run")).toBeDefined();
    expect(within(before).getByRole("link", { name: /Windows of 256/ })).toBeDefined();
    const sections = screen.getByRole("region", { name: "Sections" });
    expect(within(sections).getAllByRole("link", { name: /Does windowed/ })).toHaveLength(3);
    expect(document.body.textContent).not.toContain("%");
  });
});
