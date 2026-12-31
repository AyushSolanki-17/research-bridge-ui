import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QuestionView } from "./QuestionView";
import { SAMPLE_PLACES } from "./samples";
import { TaskView } from "./TaskView";
import { SAMPLE_QUESTION, SAMPLE_TASK } from "./taskSamples";

describe("a running task", () => {
  it("links its ticket and attachments, and sends a message", async () => {
    const message = vi.fn();
    const person = userEvent.setup();
    render(
      <TaskView
        data={{ status: "ready", value: SAMPLE_TASK }}
        places={SAMPLE_PLACES}
        onTakeBack={vi.fn()}
        onMessage={message}
      />,
    );
    expect(screen.getByRole("link", { name: "WEB-6" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Note: the menu on small screens" })).toBeTruthy();
    expect(screen.getByText("Reported by the agent")).toBeTruthy();
    await person.type(screen.getByLabelText("Message to the agent"), "Keep it open when wide");
    await person.click(screen.getByRole("button", { name: "Leave message" }));
    expect(message).toHaveBeenCalledWith("t2", "Keep it open when wide");
  });
});

describe("a question", () => {
  it("sends the person's own words instead of a suggested answer", async () => {
    const answer = vi.fn();
    const person = userEvent.setup();
    render(
      <QuestionView
        data={{ status: "ready", value: SAMPLE_QUESTION }}
        places={SAMPLE_PLACES}
        onAnswer={answer}
        onTakeBack={vi.fn()}
      />,
    );
    const send = screen.getByRole("button", { name: "Send answer" });
    expect(send.hasAttribute("disabled")).toBe(true);
    await person.click(screen.getByRole("radio", { name: /^Skip 32k/ }));
    await person.type(screen.getByLabelText("Or say something else"), "Try 3");
    await person.click(send);
    expect(answer).toHaveBeenCalledWith("q1", "Try 3");
  });
});
