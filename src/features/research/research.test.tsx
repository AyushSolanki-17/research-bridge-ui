import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/errors/ApiError";
import { DecisionForm } from "./DecisionForm";
import { DecisionView } from "./DecisionView";
import { QuestionsView } from "./QuestionsView";
import { QuestionView } from "./QuestionView";
import { OPEN_PAGE, REPLACED_DECISION, SAMPLE_LIST, SAMPLE_PATHS } from "./samples";

const noActions = {
  onEdit: vi.fn(),
  onAnswer: vi.fn(),
  onDrop: vi.fn(),
  onAddHypothesis: vi.fn(),
  onChangeHypothesis: vi.fn(),
};

describe("research", () => {
  it("shows the claims and ideas of a question", () => {
    render(
      <QuestionView
        data={{ status: "ready", value: OPEN_PAGE }}
        paths={SAMPLE_PATHS}
        {...noActions}
      />,
    );
    const claims = screen.getByRole("region", { name: "Claims from this question" });
    expect(within(claims).getByRole("link", { name: /halves memory/ })).toBeDefined();
    const ideas = screen.getByRole("region", { name: "Ideas from this question" });
    expect(within(ideas).getByRole("link", { name: /Overlap/ })).toBeDefined();
  });

  it("does not record a decision without a reason", async () => {
    const save = vi.fn();
    const person = userEvent.setup();
    render(<DecisionForm questions={[]} onSave={save} onDone={vi.fn()} />);
    await person.type(screen.getByLabelText("Decision"), "Use LongForm");
    await person.click(screen.getByRole("button", { name: "Record decision" }));
    expect(screen.getByRole("alert").textContent).toBe("Write the reason first.");
    expect(save).not.toHaveBeenCalled();
  });

  it("keeps the words of a decision that could not be saved", async () => {
    const done = vi.fn();
    const person = userEvent.setup();
    const save = vi
      .fn()
      .mockRejectedValue(new ApiError("unavailable", "The server did not answer."));
    render(<DecisionForm questions={[]} onSave={save} onDone={done} />);
    await person.type(screen.getByLabelText("Decision"), "Use LongForm");
    await person.type(screen.getByLabelText("Reason"), "Open licence");
    await person.click(screen.getByRole("button", { name: "Record decision" }));
    expect(screen.getByRole("alert").textContent).toContain("The server did not answer.");
    expect(screen.getByDisplayValue("Open licence")).toBeDefined();
    expect(done).not.toHaveBeenCalled();
  });

  it("does not offer to replace a decision twice", () => {
    render(
      <DecisionView
        data={{ status: "ready", value: REPLACED_DECISION }}
        paths={SAMPLE_PATHS}
        onReplace={vi.fn()}
      />,
    );
    expect(screen.queryByRole("button", { name: "Replace this decision" })).toBeNull();
    expect(screen.getByRole("link", { name: "Use the LongForm dataset" })).toBeDefined();
  });

  it("does not show null when an answered or dropped question has no text", () => {
    const base = OPEN_PAGE.question;
    const questions = [
      { ...base, id: "q-ans", state: "answered" as const, answer: null },
      { ...base, id: "q-drop", state: "dropped" as const, dropped_because: null },
    ];
    render(
      <QuestionsView
        data={{ status: "ready", value: { ...SAMPLE_LIST, questions } }}
        paths={SAMPLE_PATHS}
        onAddQuestion={vi.fn()}
        onAddDecision={vi.fn()}
      />,
    );
    expect(document.body.textContent).not.toContain("Answered: null");
    expect(document.body.textContent).not.toContain("Dropped: null");
  });
});
