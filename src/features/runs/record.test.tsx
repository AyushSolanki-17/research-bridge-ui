import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { daysFrom, KEY_DAYS, keyEnd } from "@/features/keys/keys";
import { ENDING_KEY } from "@/features/keys/samples";
import { RecordRunView } from "./RecordRunView";
import type { RecordData } from "./record";
import { SAMPLE_IMPORT, SAMPLE_RECORD } from "./samples";

function show(record: RecordData, extra: Partial<Parameters<typeof RecordRunView>[0]> = {}) {
  render(
    <RecordRunView
      data={{ status: "ready", value: record }}
      cancelHref="/c"
      changeHref="/change"
      addressGuideHref="/guide"
      onMakeKey={vi.fn()}
      onRevokeKey={vi.fn()}
      onGetNotebook={vi.fn()}
      onPreviewFile={vi.fn()}
      onImport={vi.fn()}
      {...extra}
    />,
  );
}

describe("recording a run", () => {
  it("makes a key in place, with a name and an end date", async () => {
    const make = vi.fn();
    const person = userEvent.setup();
    show({ ...SAMPLE_RECORD, keys: [] }, { onMakeKey: make });
    await person.click(screen.getByRole("button", { name: "Make a key" }));
    await person.click(screen.getByRole("button", { name: "Make the key" }));
    expect(make).not.toHaveBeenCalled();
    await person.type(screen.getByLabelText("Name"), "Laptop");
    await person.click(screen.getByRole("button", { name: "Make the key" }));
    expect(make).toHaveBeenCalledWith({
      name: "Laptop",
      ends_on: daysFrom(new Date(), KEY_DAYS),
    });
  });

  it("says when a key ends soon or has ended", () => {
    show({ ...SAMPLE_RECORD, keys: [ENDING_KEY] });
    expect(screen.getByText("Ends soon")).toBeDefined();
    expect(screen.getByRole("button", { name: `Cancel key ${ENDING_KEY.name}` })).toBeDefined();
    expect(keyEnd("2020-01-01", new Date())).toBe("ended");
  });

  it("says that Colab cannot reach localhost and offers two ways", async () => {
    const person = userEvent.setup();
    show({ ...SAMPLE_RECORD, server_address: "http://localhost:8000" });
    await person.click(screen.getByRole("tab", { name: "Colab" }));
    expect(screen.getByText("Colab cannot reach localhost.")).toBeDefined();
    expect(screen.getByRole("link", { name: "Set up an address" })).toBeDefined();
    await person.click(screen.getByRole("button", { name: "Bring in a run file" }));
    expect(screen.getByLabelText(/File: a run file/)).toBeDefined();
  });

  it("changes from waiting to a link when the run arrives", () => {
    show(SAMPLE_RECORD, { arrived: { number: 14, href: "/runs/14" } });
    expect(screen.getByRole("link", { name: "Open run 14" })).toBeDefined();
    expect(screen.queryByText("Waiting for the first number")).toBeNull();
  });

  it("shows a file's preview and brings it in once each column has a role", async () => {
    const bring = vi.fn();
    const person = userEvent.setup();
    show(SAMPLE_RECORD, { preview: SAMPLE_IMPORT, onImport: bring });
    await person.click(screen.getByRole("tab", { name: "I already have results" }));
    const file = new File(["a"], "results.csv");
    await person.upload(screen.getByLabelText(/File: a run file/), file);
    expect(screen.getByText("Line 4: The accuracy is not a number.")).toBeDefined();
    const button = screen.getByRole("button", { name: "Bring in 1 new" });
    expect(button.hasAttribute("disabled")).toBe(true);
    await person.selectOptions(screen.getByLabelText("window_size"), "setting");
    await person.selectOptions(screen.getByLabelText("accuracy"), "result");
    await person.click(button);
    expect(bring).toHaveBeenCalledWith(file, { window_size: "setting", accuracy: "result" });
  });
});
