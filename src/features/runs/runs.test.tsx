import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CompareRunsView } from "./CompareRunsView";
import { RunView } from "./RunView";
import { CORRECTED_PAGE, NO_NEWS_PAGE, SAMPLE_COMPARE, SAMPLE_PAGE } from "./samples";

const LINKS = { repeat: "/r", files: "/f", conclude: "/c", flaggedClaims: "/claims" };

function show(value: typeof SAMPLE_PAGE, onCorrect = vi.fn(), onInvalidate = vi.fn()) {
  render(
    <RunView
      data={{ status: "ready", value }}
      links={LINKS}
      onCorrect={onCorrect}
      onInvalidate={onInvalidate}
    />,
  );
}

describe("runs", () => {
  it("leads from a run to its ticket, experiment, code, claims and reports", () => {
    show(SAMPLE_PAGE);
    for (const name of [
      "LDM-12 Try window sizes",
      "Window sizes · window 512",
      "a41c9e2 in GitHub",
      "Halves memory with a loss under one point",
      "Weekly report, 22 January",
    ]) {
      expect(screen.getByRole("link", { name })).toBeDefined();
    }
  });

  it("saves the counted score with its reason", async () => {
    const correct = vi.fn();
    const person = userEvent.setup();
    show(SAMPLE_PAGE, correct);
    await person.click(screen.getByRole("button", { name: "Save correction" }));
    expect(correct).toHaveBeenCalledWith({
      result: "Accuracy",
      value: 80.1,
      reason: "38 documents were counted twice",
    });
  });

  it("does not save a correction without a number", async () => {
    const correct = vi.fn();
    const person = userEvent.setup();
    show(SAMPLE_PAGE, correct);
    await person.clear(screen.getByLabelText("Accuracy"));
    await person.click(screen.getByRole("button", { name: "Save correction" }));
    expect(screen.getByRole("alert").textContent).toBe("Write the value as a number.");
    expect(correct).not.toHaveBeenCalled();
  });

  it("asks for a reason before a run is not valid", async () => {
    const invalidate = vi.fn();
    const person = userEvent.setup();
    show(SAMPLE_PAGE, vi.fn(), invalidate);
    await person.click(screen.getByRole("button", { name: "Not valid" }));
    await person.click(screen.getByRole("button", { name: "Mark as not valid" }));
    expect(invalidate).not.toHaveBeenCalled();
  });

  it("says that a number was corrected and keeps the old value", () => {
    show(CORRECTED_PAGE);
    expect(screen.getByText("Corrected")).toBeDefined();
    expect(screen.getByText("Accuracy changed from 81.4 to 80.1")).toBeDefined();
    expect(screen.getByText("Accuracy counted again by us")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Save correction" })).toBeNull();
    expect(screen.getByRole("button", { name: "Not valid" })).toBeDefined();
  });

  it("does not turn a non-http commit url into a link", () => {
    show({
      ...SAMPLE_PAGE,
      run: {
        ...SAMPLE_PAGE.run,
        commit: { sha: "a41c9e200000", url: "javascript:alert(1)" },
      },
    });
    expect(screen.queryByRole("link", { name: /a41c9e2/ })).toBeNull();
    expect(screen.getByText("a41c9e2")).toBeDefined();
  });

  it("says why a run without a commit or seed looks different", () => {
    show(NO_NEWS_PAGE);
    expect(screen.getByText("Nobody can repeat this run yet")).toBeDefined();
    expect(screen.getByText("No seed was recorded.")).toBeDefined();
    expect(screen.getByText("No news")).toBeDefined();
  });

  it("asks the server again when other runs are chosen, and lists what differs", async () => {
    const choose = vi.fn();
    const person = userEvent.setup();
    render(
      <CompareRunsView
        data={{ status: "ready", value: SAMPLE_COMPARE }}
        onChoose={choose}
        onExport={vi.fn()}
        hrefOf={() => "/run"}
        recordHref="/record"
      />,
    );
    await person.click(screen.getByRole("checkbox", { name: "Choose Run 8" }));
    expect(choose).toHaveBeenCalledWith(["r3", "r5", "r7"]);
    expect(screen.getByRole("checkbox", { name: "Choose Run 10" }).hasAttribute("disabled")).toBe(
      true,
    );
    await person.click(screen.getByRole("tab", { name: "What differs" }));
    const table = screen.getByRole("region", { name: "What differs" });
    expect(within(table).getByRole("columnheader", { name: "Run 5" })).toBeDefined();
  });
});
