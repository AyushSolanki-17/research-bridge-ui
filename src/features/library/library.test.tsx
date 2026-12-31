import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PaperListView } from "./PaperListView";
import { PaperView } from "./PaperView";
import { SAMPLE_PAPER, SAMPLE_PAPERS } from "./samples";

describe("papers", () => {
  it("says when a licence is not known and adds a paper by its DOI", async () => {
    const add = vi.fn();
    const person = userEvent.setup();
    render(<PaperListView data={{ status: "ready", value: SAMPLE_PAPERS }} onAdd={add} />);
    expect(screen.getByRole("cell", { name: "Licence not known" })).toBeDefined();
    await person.click(screen.getByRole("button", { name: "Add a paper" }));
    await person.type(screen.getByRole("textbox", { name: "DOI" }), " 10.1/x ");
    await person.click(screen.getByRole("button", { name: "Add to library" }));
    expect(add).toHaveBeenCalledWith("10.1/x");
  });

  it("names how many notes go with a removed paper", async () => {
    const remove = vi.fn();
    const person = userEvent.setup();
    render(
      <PaperView
        data={{ status: "ready", value: SAMPLE_PAPER }}
        onAddNote={vi.fn()}
        onLinkQuestion={vi.fn()}
        onRemove={remove}
      />,
    );
    expect(screen.getByRole("link", { name: "LDM-13" })).toBeDefined();
    await person.click(screen.getByRole("button", { name: "Remove paper" }));
    expect(screen.getByText("4 notes on it are removed with it.")).toBeDefined();
    await person.click(screen.getByRole("button", { name: "Remove paper and 4 notes" }));
    expect(remove).toHaveBeenCalled();
  });
});
