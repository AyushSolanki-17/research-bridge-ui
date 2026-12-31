import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { usageFacts } from "@/core/usage";
import { ReviewView } from "./ReviewView";
import { checksHeadline, type ReviewData } from "./reviews";
import { CLEAN_REVIEW, SAMPLE_RECORD, SAMPLE_REVIEW, SAMPLE_REVIEW_PLACES } from "./samples";
import { WorkRecordView } from "./WorkRecordView";

function renderReview(value: ReviewData) {
  const review = vi.fn();
  render(
    <ReviewView
      data={{ status: "ready", value }}
      places={SAMPLE_REVIEW_PLACES}
      onReview={review}
    />,
  );
  return review;
}

describe("review", () => {
  it("shows what was not done before the summary, and marks the agent's words", () => {
    renderReview(SAMPLE_REVIEW);
    const notDone = screen.getByText("Did not run the long documents.");
    const summary = screen.getByText(/^I added a window size setting/);
    expect(
      notDone.compareDocumentPosition(summary) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByText("Reported by the agent")).toBeTruthy();
    expect(screen.getByText("1 of 3 checks failed")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Approve anyway" })).toBeTruthy();
  });

  it("sends back only with a comment, and with the version it saw", async () => {
    const person = userEvent.setup();
    const review = renderReview(SAMPLE_REVIEW);
    await person.click(screen.getByRole("button", { name: "Send back" }));
    expect(review).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toMatch(/Write a comment/);
    await person.type(screen.getByLabelText("Comment for the agent"), "Find the 0.3");
    await person.click(screen.getByRole("button", { name: "Send back" }));
    expect(review).toHaveBeenCalledWith({
      decision: "send_back",
      comment: "Find the 0.3",
      version: 4,
    });
  });

  it("approves clean work", async () => {
    const person = userEvent.setup();
    const review = renderReview(CLEAN_REVIEW);
    await person.click(screen.getByRole("button", { name: "Approve" }));
    expect(review).toHaveBeenCalledWith({ decision: "approve", comment: "", version: 4 });
  });

  it("says in words when checks are missing or not run", () => {
    expect(checksHeadline([]).text).toBe("No checks were reported");
    expect(checksHeadline([{ name: "a", result: "not_run", note: null }]).text).toBe(
      "1 of 1 checks were not run",
    );
  });
});

describe("work record", () => {
  it("leads from each try to its runs, pull request, commits and artifacts", () => {
    render(
      <WorkRecordView
        data={{ status: "ready", value: SAMPLE_RECORD }}
        places={SAMPLE_REVIEW_PLACES}
        onExport={vi.fn()}
      />,
    );
    for (const name of [
      "Run 7, window 512",
      "#14 Add windowed attention",
      "a41c9e2 Add window path to attention",
      "Memory report, window 512",
    ]) {
      expect(screen.getByRole("link", { name })).toBeTruthy();
    }
    expect(screen.getByText("2 tries")).toBeTruthy();
  });

  it("says 'at least' when a number is missing, and never zero", () => {
    const values = SAMPLE_RECORD.attempts.map((attempt) => usageFacts(attempt.usage)[1]?.value);
    expect(values).toEqual(["Not reported", "at least 214,000"]);
  });
});
