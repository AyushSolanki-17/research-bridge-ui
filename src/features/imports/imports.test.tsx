import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ImportView } from "./ImportView";
import { SAMPLE_IMPORT } from "./samples";

describe("import", () => {
  it("keeps what the person changed unless they say otherwise", async () => {
    const save = vi.fn();
    const person = userEvent.setup();
    render(
      <ImportView
        data={{ status: "ready", value: SAMPLE_IMPORT }}
        source="github"
        cancelHref="/back"
        onSource={vi.fn()}
        onFix={vi.fn()}
        onImport={save}
      />,
    );
    await person.selectOptions(screen.getByLabelText("Do with Load long documents"), "update");
    await person.click(screen.getByRole("button", { name: "Import 199 items" }));
    expect(save).toHaveBeenCalledWith({ 1: "add", 2: "update", 3: "skip", 4: "skip", 5: "skip" });
  });
});
