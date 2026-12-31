import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DeleteSection } from "./DangerSections";
import { PreferencesView } from "./PreferencesView";
import { SAMPLE_PREFERENCES, SAMPLE_SETTINGS } from "./samples";

describe("settings", () => {
  it("deletes only after the short name is typed again", async () => {
    const remove = vi.fn();
    const person = userEvent.setup();
    render(<DeleteSection settings={SAMPLE_SETTINGS} onDelete={remove} />);
    await person.click(screen.getByRole("button", { name: "Delete project" }));
    const confirm = screen.getByRole("button", { name: "Delete for 30 days" });
    await person.type(screen.getByLabelText("Type LDM to delete"), "LD");
    expect(confirm.hasAttribute("disabled")).toBe(true);
    await person.type(screen.getByLabelText("Type LDM to delete"), "M");
    await person.click(confirm);
    expect(remove).toHaveBeenCalledWith("LDM");
  });

  it("saves the changed preferences", async () => {
    const save = vi.fn();
    const person = userEvent.setup();
    render(<PreferencesView data={{ status: "ready", value: SAMPLE_PREFERENCES }} onSave={save} />);
    await person.click(screen.getByRole("radio", { name: "Dark" }));
    await person.click(screen.getByRole("switch", { name: /Reduce movement/ }));
    await person.click(screen.getByRole("button", { name: "Save" }));
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ mode: "dark", has_less_movement: true }),
    );
  });
});
