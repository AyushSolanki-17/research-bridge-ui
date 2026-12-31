import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ConcludeView } from "./ConcludeView";
import { ExperimentListView } from "./ExperimentListView";
import { SAMPLE_CONCLUDE, SAMPLE_NEXT, SAMPLE_ROWS } from "./samples";

function conclude(onSave: () => Promise<void>) {
  render(
    <ConcludeView
      data={{ status: "ready", value: SAMPLE_CONCLUDE }}
      backHref="/back"
      next={SAMPLE_NEXT}
      onSave={onSave}
    />,
  );
}

describe("experiments", () => {
  it("chooses no outcome and keeps the hypothesis until the person does", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const person = userEvent.setup();
    conclude(save);
    for (const radio of screen.getAllByRole("radio")) {
      expect((radio as HTMLInputElement).checked).toBe(false);
    }
    await person.click(screen.getByRole("button", { name: "Save conclusion" }));
    expect(screen.getByRole("alert").textContent).toBe("Choose an outcome first.");
    await person.click(screen.getByRole("radio", { name: "Unclear" }));
    await person.type(screen.getByLabelText("In my words"), "Too close to call");
    await person.click(screen.getByRole("button", { name: "Save conclusion" }));
    expect(save).toHaveBeenCalledWith({
      outcome: "unclear",
      conclusion: "Too close to call",
      based_on: ["r5", "r7"],
    });
  });

  it("says how sure a result is and offers three next steps once saved", async () => {
    const person = userEvent.setup();
    conclude(vi.fn().mockResolvedValue(undefined));
    expect(screen.getByText("Only one run, 95% interval 78.8 to 81.3")).toBeDefined();
    expect(screen.getByText("3 runs, range 81.9 to 82.5")).toBeDefined();
    await person.click(screen.getByRole("radio", { name: "Unclear" }));
    await person.type(screen.getByLabelText("In my words"), "Too close");
    await person.click(screen.getByRole("button", { name: "Save conclusion" }));
    for (const name of ["Write a claim", "Answer the question", "Keep an idea"]) {
      expect(screen.getByRole("link", { name })).toBeDefined();
    }
  });

  it("keeps failed experiments in the list and finds them by outcome", async () => {
    const person = userEvent.setup();
    render(<ExperimentListView data={{ status: "ready", value: SAMPLE_ROWS }} planHref="/plan" />);
    expect(screen.getByRole("link", { name: "Full attention at 32k" })).toBeDefined();
    await person.click(screen.getByRole("button", { name: "Filter by outcome" }));
    await person.click(screen.getByRole("menuitem", { name: "Failed" }));
    expect(screen.getByRole("status").textContent).toBe("1 experiment");
    expect(screen.queryByRole("link", { name: "Window sizes" })).toBeNull();
  });
});
