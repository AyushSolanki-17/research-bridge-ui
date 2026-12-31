import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RecordView } from "./RecordView";
import type { DecisionRecord } from "./records";
import { PROPOSED_RECORD, REPLACED_RECORD } from "./samples";

function renderRecord(value: DecisionRecord) {
  const actions = { onAccept: vi.fn(), onSendBack: vi.fn(), onReplace: vi.fn() };
  render(<RecordView data={{ status: "ready", value }} listHref="/records" {...actions} />);
  return actions;
}

describe("a decision record", () => {
  it("waits for the person, and is sent back only with a comment", async () => {
    const person = userEvent.setup();
    const { onSendBack, onAccept } = renderRecord(PROPOSED_RECORD);
    expect(screen.getByRole("link", { name: "Use the LongForm dataset" })).toBeTruthy();
    await person.click(screen.getByRole("button", { name: "Send back" }));
    expect(onSendBack).not.toHaveBeenCalled();
    await person.click(screen.getByRole("button", { name: "Accept" }));
    expect(onAccept).toHaveBeenCalledWith("4", PROPOSED_RECORD.text);
  });

  it("offers no editing once it is replaced, and links the new one", () => {
    renderRecord(REPLACED_RECORD);
    expect(screen.queryByRole("button", { name: "Accept" })).toBeNull();
    expect(screen.getAllByRole("link", { name: "5 · Save results as plain files" })).toHaveLength(
      2,
    );
  });
});
