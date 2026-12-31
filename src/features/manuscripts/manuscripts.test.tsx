import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PaperPlanView } from "./PaperPlanView";
import { SAMPLE_PLAN } from "./samples";

describe("paper plan", () => {
  it("lists claims on one run before sending and links sections to their question", () => {
    render(
      <PaperPlanView data={{ status: "ready", value: SAMPLE_PLAN }} onEditSection={vi.fn()} />,
    );
    const before = screen.getByRole("region", { name: "Before sending" });
    expect(within(before).getByText("Rests on one run")).toBeDefined();
    expect(within(before).getByRole("link", { name: /Windows of 256/ })).toBeDefined();
    const sections = screen.getByRole("region", { name: "Sections" });
    expect(within(sections).getAllByRole("link", { name: /Does windowed/ })).toHaveLength(3);
    expect(document.body.textContent).not.toContain("%");
  });

  it("sets who writes a section, when it is due and its question", async () => {
    const save = vi.fn();
    const person = userEvent.setup();
    render(<PaperPlanView data={{ status: "ready", value: SAMPLE_PLAN }} onEditSection={save} />);
    await person.click(screen.getByRole("button", { name: "Edit 1 Introduction" }));
    await person.selectOptions(screen.getByRole("combobox", { name: "Who" }), "Tom Becker");
    await person.click(screen.getByRole("button", { name: "Save section" }));
    expect(save).toHaveBeenCalledWith("s1", {
      writer_id: "a2",
      due: "2027-02-20",
      question_id: null,
    });
  });
});
