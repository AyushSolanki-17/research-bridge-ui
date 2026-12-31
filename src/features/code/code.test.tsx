import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CodeView } from "./CodeView";
import { checkWords } from "./code";
import { STALE_CODE } from "./samples";

describe("code", () => {
  it("says when GitHub is not answering, and leads from a commit to its runs", () => {
    render(
      <CodeView
        data={{ status: "ready", value: STALE_CODE }}
        steps={[]}
        onRefresh={vi.fn()}
        onConnect={vi.fn()}
      />,
    );
    expect(screen.getByRole("status").textContent).toMatch(/GitHub is not answering/);
    expect(screen.getByRole("link", { name: "Run 7" })).toBeTruthy();
    expect(screen.getByText("Not known")).toBeTruthy();
    expect(screen.getByText("Failed: 1 of 14")).toBeTruthy();
  });

  it("never words no answer as passed", () => {
    expect(checkWords({ state: "not_known", passed: 9, failed: 0 })).toBe("Not known");
  });
});
