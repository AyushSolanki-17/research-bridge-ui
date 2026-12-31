import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ClaimView } from "./ClaimView";
import { FLAG_ADVICE } from "./claims";
import { EVERY_FLAG_CLAIM, SAMPLE_CLAIM } from "./samples";

const actions = {
  onEdit: vi.fn(),
  onMarkOpposing: vi.fn(),
  onLinkOpposing: vi.fn(),
};

describe("claims", () => {
  it("says for every flag what is wrong and what to do", () => {
    render(
      <ClaimView
        data={{ status: "ready", value: EVERY_FLAG_CLAIM }}
        onCheck={vi.fn()}
        {...actions}
      />,
    );
    for (const advice of Object.values(FLAG_ADVICE)) {
      expect(screen.getByText(advice)).toBeDefined();
    }
  });

  it("shows the old and new value and checks the changed proof again", async () => {
    const check = vi.fn();
    const person = userEvent.setup();
    render(
      <ClaimView data={{ status: "ready", value: SAMPLE_CLAIM }} onCheck={check} {...actions} />,
    );
    expect(screen.getByRole("cell", { name: "81.4" })).toBeDefined();
    expect(screen.getByRole("cell", { name: "80.1" })).toBeDefined();
    await person.click(screen.getByRole("button", { name: "Check again" }));
    expect(check).toHaveBeenCalledWith(["p1"]);
  });
});
