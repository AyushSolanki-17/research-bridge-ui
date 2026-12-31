import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BackupView } from "./BackupView";
import { InvitationView } from "./InvitationView";
import { PeopleView } from "./PeopleView";
import { SignInView } from "./SignInView";
import { SAMPLE_PEOPLE, SERVER_SESSION, TOO_MANY } from "./samples";

const actions = () => ({
  onInvite: vi.fn(),
  onCancelInvitation: vi.fn(),
  onChangeRole: vi.fn(),
  onRemove: vi.fn(),
});

describe("accounts", () => {
  it("shows the server's message and names the command for a forgotten password", async () => {
    const person = userEvent.setup();
    render(
      <SignInView
        data={{ status: "ready", value: SERVER_SESSION }}
        error={TOO_MANY}
        onSignIn={vi.fn()}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("Too many tries");
    await person.click(screen.getByRole("button", { name: "Forgot your password?" }));
    expect(screen.getByText("make reset-password email=you@example.org")).toBeDefined();
  });

  it("says why an ended invitation cannot be used", () => {
    render(
      <InvitationView
        data={{ status: "ready", value: { state: "expired" } }}
        signInHref="/sign-in"
        onAccept={vi.fn()}
      />,
    );
    expect(screen.getByText("This invitation has ended.")).toBeDefined();
    expect(screen.queryByLabelText("Choose a password")).toBeNull();
  });

  it("removes a person only after the warning", async () => {
    const given = actions();
    const person = userEvent.setup();
    render(<PeopleView data={{ status: "ready", value: SAMPLE_PEOPLE }} {...given} />);
    await person.click(screen.getByRole("button", { name: "Remove Tom Becker" }));
    expect(given.onRemove).not.toHaveBeenCalled();
    const dialog = screen.getByRole("dialog", { name: "Remove Tom Becker?" });
    await person.click(within(dialog).getByRole("button", { name: "Remove Tom Becker" }));
    expect(given.onRemove).toHaveBeenCalledWith("p2");
  });

  it("offers no way to remove or demote the last owner", () => {
    const value = { ...SAMPLE_PEOPLE, people: SAMPLE_PEOPLE.people.slice(0, 1) };
    render(<PeopleView data={{ status: "ready", value }} {...actions()} />);
    expect(screen.queryByRole("button", { name: "Remove Asha Rao" })).toBeNull();
    expect(screen.queryByRole("combobox", { name: "Role of Asha Rao" })).toBeNull();
    expect(screen.getByText(/The last owner cannot be removed/)).toBeDefined();
  });

  it("says that people are off in personal mode", () => {
    const value = { ...SAMPLE_PEOPLE, mode: "personal" as const };
    render(<PeopleView data={{ status: "ready", value }} {...actions()} />);
    expect(screen.getByText("People are off in personal mode")).toBeDefined();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("shows the other ways in only when something is behind them", () => {
    const data = { status: "ready" as const, value: SERVER_SESSION };
    const { rerender } = render(<SignInView data={data} onSignIn={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Continue with Google" })).toBeNull();
    rerender(<SignInView data={data} onSignIn={vi.fn()} onProvider={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Continue with Google" })).toBeDefined();
  });

  it("asks before a backup replaces newer work", async () => {
    const onRestore = vi.fn();
    const person = userEvent.setup();
    const backup = { id: "b1", at: "2026-12-19T21:14:00Z", size: "1 GB", contains: "Everything" };
    render(
      <BackupView data={{ status: "ready", value: { backups: [backup] } }} onRestore={onRestore} />,
    );
    await person.click(screen.getByRole("button", { name: /Restore the backup from/ }));
    expect(onRestore).not.toHaveBeenCalled();
    await person.click(screen.getByRole("button", { name: "Restore" }));
    expect(onRestore).toHaveBeenCalledWith("b1", true);
  });
});
