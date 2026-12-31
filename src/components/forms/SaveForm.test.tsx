import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { z } from "zod";
import { ApiError, wrongField } from "@/core/errors/ApiError";
import { SelectField, TextAreaField, TextField } from "./Form";
import { SaveForm } from "./SaveForm";
import { useSaveForm } from "./useSaveForm";

const schema = z.object({ title: z.string().trim().min(1, "Give it a title."), note: z.string() });

function NoteForm({ onSave }: { onSave: (note: z.infer<typeof schema>) => Promise<unknown> }) {
  const form = useSaveForm({
    schema,
    startValues: { title: "", note: "" },
    onSave,
    isEmptiedAfterSaving: true,
  });
  return (
    <SaveForm form={form} action="Add note" errorTitle="We could not add the note">
      <TextField label="Title" {...form.field("title")} />
      <TextAreaField label="Note" hint="Markdown works." {...form.field("note")} />
    </SaveForm>
  );
}

const title = () => screen.getByLabelText<HTMLInputElement>("Title");
const add = () => screen.getByRole("button", { name: "Add note" });

test("a missing value is said at its field and nothing is sent", async () => {
  const onSave = vi.fn(async () => undefined);
  render(<NoteForm onSave={onSave} />);
  await userEvent.click(add());

  expect(await screen.findByText("Give it a title.")).toBeTruthy();
  expect(title().getAttribute("aria-invalid")).toBe("true");
  expect(document.activeElement).toBe(title());
  expect(onSave).not.toHaveBeenCalled();
});

test("a value that the server refuses is said at its field, and typed text stays", async () => {
  render(<NoteForm onSave={() => Promise.reject(wrongField("title", "This name is taken."))} />);
  await userEvent.type(title(), "Mine");
  await userEvent.click(add());

  expect(await screen.findByText("This name is taken.")).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(title().value).toBe("Mine");
});

test("an error for a field that is not here stands in the form", async () => {
  const error = new ApiError("invalid", "Check it.", {
    fields: [{ field: "elsewhere", message: "No." }],
  });
  render(<NoteForm onSave={() => Promise.reject(error)} />);
  await userEvent.type(title(), "Mine");
  await userEvent.click(add());
  expect((await screen.findByRole("alert")).textContent).toContain("Check it.");
});

test("two quick presses save once, and the form is then empty", async () => {
  const saving = Promise.withResolvers<void>();
  const onSave = vi.fn(() => saving.promise);
  render(<NoteForm onSave={onSave} />);
  await userEvent.type(title(), "Mine{Enter}{Enter}");
  expect(await screen.findByRole("button", { name: "Saving…" })).toHaveProperty("disabled", true);
  saving.resolve();
  await vi.waitFor(() => expect(title().value).toBe(""));
  expect(onSave).toHaveBeenCalledTimes(1);
});

test("every kind of field is joined to its hint", () => {
  render(
    <>
      <TextField label="One" hint="First hint" />
      <TextAreaField label="Two" hint="Second hint" />
      <SelectField label="Three" hint="Third hint" />
    </>,
  );
  for (const [label, hint] of [
    ["One", "First hint"],
    ["Two", "Second hint"],
    ["Three", "Third hint"],
  ] as const) {
    const id = screen.getByLabelText(label).getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(id)?.textContent).toBe(hint);
  }
});
