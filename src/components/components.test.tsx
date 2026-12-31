import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CopyBox } from "@/components/actions/CopyBox";
import { Menu } from "@/components/actions/Menu";
import { DataTable } from "@/components/data/DataTable";
import { ReasonBox } from "@/components/forms/ReasonBox";
import { Tabs } from "@/components/layout/Tabs";
import { Chain } from "@/components/records/Chain";
import { LinkedRecords } from "@/components/records/LinkedRecords";
import { MadeBy } from "@/components/records/MadeBy";
import { SourceChip } from "@/components/records/SourceChip";
import { StateTag } from "@/components/records/StateTag";

describe("shared parts", () => {
  it("names a state in words", () => {
    render(<StateTag kind="proof" state="partly_supports" />);
    expect(screen.getByText("Partly supports")).toBeTruthy();
  });

  it("opens the exact place of a source", () => {
    render(<SourceChip source={{ kind: "paper", paper: "Silva", page: 4, href: "/p#4" }} />);
    expect(screen.getByRole("link", { name: "Silva, p. 4" }).getAttribute("href")).toBe("/p#4");
  });

  it("says where the chain has a gap", () => {
    render(
      <Chain
        steps={[{ kind: "question", record: { title: "Why?", href: "/q" } }, { kind: "decision" }]}
      />,
    );
    expect(screen.getByRole("link", { name: "Why?" })).toBeTruthy();
    expect(screen.getByText("Not recorded")).toBeTruthy();
  });

  it("says that nothing is linked, and offers to add a link", async () => {
    const add = vi.fn();
    render(<LinkedRecords groups={[]} onAdd={add} />);
    expect(screen.getByText("Nothing is linked yet.")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Add a link" }));
    expect(add).toHaveBeenCalled();
  });

  it("moves between tabs with the arrow keys", async () => {
    const person = userEvent.setup();
    render(
      <Tabs
        label="Parts"
        tabs={[
          { id: "a", label: "Record", content: "The record" },
          { id: "b", label: "Checks", content: "The checks" },
        ]}
      />,
    );
    await person.click(screen.getByRole("tab", { name: "Record" }));
    await person.keyboard("{ArrowRight}");
    expect(screen.getByRole("tabpanel").textContent).toBe("The checks");
  });

  it("chooses from a menu with the keyboard and gives the focus back", async () => {
    const choose = vi.fn();
    const person = userEvent.setup();
    render(
      <Menu
        label="More"
        items={[
          { label: "First", onChoose: vi.fn() },
          { label: "Second", onChoose: choose },
        ]}
      />,
    );
    await person.click(screen.getByRole("button", { name: "More" }));
    await person.keyboard("{ArrowDown}{Enter}");
    expect(choose).toHaveBeenCalled();
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "More" }));
  });

  it("closes a menu with Escape", async () => {
    const person = userEvent.setup();
    render(<Menu label="More" items={[{ label: "First", onChoose: vi.fn() }]} />);
    await person.click(screen.getByRole("button", { name: "More" }));
    await person.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("does not send an empty reason", async () => {
    const save = vi.fn();
    const person = userEvent.setup();
    render(<ReasonBox confirm="Drop" onSave={save} />);
    await person.click(screen.getByRole("button", { name: "Drop" }));
    expect(screen.getByRole("alert").textContent).toBe("Write the reason first.");
    await person.type(screen.getByLabelText("Reason"), " Too broad ");
    await person.click(screen.getByRole("button", { name: "Drop" }));
    expect(save).toHaveBeenCalledWith("Too broad");
  });

  it("copies the text and says so", async () => {
    const person = userEvent.setup();
    render(<CopyBox label="Command" text="make try" />);
    await person.click(screen.getByRole("button", { name: "Copy: Command" }));
    expect(await navigator.clipboard.readText()).toBe("make try");
    expect(screen.getByRole("status").textContent).toBe("Copied.");
  });

  it("always shows a word for who made something", () => {
    render(<MadeBy maker={{ by: "ai", model: "claude-sonnet" }} />);
    expect(screen.getByText("Made by AI · claude-sonnet")).toBeTruthy();
  });

  it("lets keyboard users focus a scrollable data table", () => {
    render(
      <DataTable
        label="Runs"
        items={[{ id: "1", name: "Run 7" }]}
        columns={[{ heading: "Run", cell: (item) => item.name }]}
        keyOf={(item) => item.id}
      />,
    );
    expect(screen.getByRole("region", { name: "Runs" }).getAttribute("tabindex")).toBe("0");
  });
});
