import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { countsOf, placeOf } from "./data/plan";
import { SAMPLE_FINISHING, SAMPLE_SPRINT } from "./data/planSamples";
import { FinishSprintView } from "./sprint/FinishSprintView";

describe("finishing a sprint", () => {
  it("asks where each unfinished ticket goes", async () => {
    const finish = vi.fn();
    const person = userEvent.setup();
    render(
      <FinishSprintView
        data={{ status: "ready", value: SAMPLE_FINISHING }}
        backHref="/sprint"
        onFinish={finish}
      />,
    );
    expect(screen.getByText(/Say where the other 3 go/)).toBeTruthy();
    await person.selectOptions(screen.getByLabelText("Move LDM-15 to"), "s3");
    await person.click(screen.getByRole("button", { name: "Finish sprint" }));
    expect(finish).toHaveBeenCalledWith("s2", { "LDM-14": "", "LDM-15": "s3", "LDM-16": "" });
  });
});

describe("sprint numbers", () => {
  it("counts a blocked ticket as in progress", () => {
    expect(countsOf(SAMPLE_SPRINT.tickets).map((item) => item.count)).toEqual([2, 1, 1, 2]);
  });

  it("places a day between the first and the last", () => {
    expect(placeOf("2027-01-02", "2027-01-01", "2027-01-03")).toBe(50);
    expect(placeOf("2027-01-01", "2027-01-01", "2027-01-01")).toBe(0);
  });
});
