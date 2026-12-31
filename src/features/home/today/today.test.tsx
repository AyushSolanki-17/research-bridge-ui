import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SAMPLE_TODAY } from "../data/todaySamples";
import { TodayView } from "./TodayView";

const data = { status: "ready", value: SAMPLE_TODAY } as const;

describe("today", () => {
  it("shows the decisions in the server's order and answers the first one", async () => {
    const answer = vi.fn();
    const person = userEvent.setup();
    render(<TodayView data={data} onAnswer={answer} />);
    const rows = screen.getAllByRole("link", { name: /^(Review “|Check a claim|4 suggested)/ });
    expect(rows.map((row) => row.textContent?.slice(0, 5))).toEqual(["Revie", "Check", "4 sug"]);
    await person.click(screen.getByRole("button", { name: "Skip 32k" }));
    expect(answer).toHaveBeenCalledWith("d1", "skip");
  });

  it("can show only research", async () => {
    const person = userEvent.setup();
    render(<TodayView data={data} onAnswer={vi.fn()} />);
    await person.click(screen.getByRole("button", { name: "Research" }));
    expect(screen.queryByRole("button", { name: "Skip 32k" })).toBeNull();
    expect(screen.getByText("First, 1 of 2")).toBeTruthy();
  });
});
