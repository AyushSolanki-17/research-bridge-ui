import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { recordAddress } from "@/core/recordAddress";
import { LinkedRecords } from "./LinkedRecords";

describe("LinkedRecords", () => {
  it("renders unrouted linked records as plain text and keeps Add a link", () => {
    const onAdd = vi.fn();
    render(
      <LinkedRecords
        groups={[
          {
            kind: "run",
            records: [{ id: "r1", title: "Run 42", href: recordAddress("p1", "run", "r1") }],
          },
          {
            kind: "question",
            records: [
              { id: "q1", title: "Main question", href: recordAddress("p1", "question", "q1") },
            ],
          },
        ]}
        onAdd={onAdd}
      />,
    );
    expect(screen.getByText("Run 42")).toBeDefined();
    expect(screen.queryByRole("link", { name: "Run 42" })).toBeNull();
    expect(screen.getByRole("link", { name: "Main question" }).getAttribute("href")).toBe(
      "/projects/p1/questions/q1",
    );
    expect(screen.getByRole("button", { name: "Add a link" })).toBeDefined();
  });

  it("shows Add a link even when there are no linked records yet", () => {
    render(<LinkedRecords groups={[]} onAdd={vi.fn()} />);
    expect(screen.getByText("Nothing is linked yet.")).toBeDefined();
    expect(screen.getByRole("button", { name: "Add a link" })).toBeDefined();
  });
});
