import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ActivityView } from "./ActivityView";
import { NO_FILTERS } from "./activity";
import { mayWords } from "./agents";
import { ConnectionsView } from "./ConnectionsView";
import { ConnectView } from "./ConnectView";
import { NewTaskView } from "./NewTaskView";
import { QueueView } from "./QueueView";
import {
  EMPTY_QUEUE,
  SAMPLE_ACTIVITY,
  SAMPLE_CONNECT,
  SAMPLE_CONNECTED,
  SAMPLE_NEW_TASK,
  SAMPLE_PLACES,
  SAMPLE_QUEUE,
} from "./samples";

const ready = <Value,>(value: Value) => ({ status: "ready", value }) as const;

function renderQueue(queue = SAMPLE_QUEUE) {
  const queueAgain = vi.fn();
  render(
    <QueueView
      data={ready(queue)}
      places={SAMPLE_PLACES}
      onQueueAgain={queueAgain}
      onMakeWait={vi.fn()}
      onIgnore={vi.fn()}
    />,
  );
  return { queueAgain };
}

describe("agent queue", () => {
  it("shows what waits for the person before the tasks", () => {
    renderQueue();
    const waiting = screen.getByRole("region", { name: "Waiting for me" });
    const tasks = screen.getByRole("region", { name: "Tasks" });
    expect(within(waiting).getByText("Lower the batch size, or skip 32k?")).toBeTruthy();
    expect(waiting.compareDocumentPosition(tasks) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText(/never starts a program/)).toBeTruthy();
  });

  it("offers to queue a task without news again", async () => {
    const person = userEvent.setup();
    const { queueAgain } = renderQueue();
    await person.click(screen.getByRole("button", { name: "Queue again: LDM-19" }));
    expect(queueAgain).toHaveBeenCalledWith("t5");
  });

  it("narrows the tasks to one state", async () => {
    const person = userEvent.setup();
    renderQueue();
    await person.click(screen.getByRole("button", { name: "Filter by state" }));
    await person.click(screen.getByRole("menuitem", { name: "Queued" }));
    expect(screen.getByText("2 of 9 tasks")).toBeTruthy();
  });

  it("says that an empty queue is empty", () => {
    renderQueue(EMPTY_QUEUE);
    expect(screen.getByRole("heading", { name: "The queue is empty" })).toBeTruthy();
  });
});

describe("queue a task", () => {
  it("says what is sent and left out, and queues what was chosen", async () => {
    const queue = vi.fn();
    const person = userEvent.setup();
    render(<NewTaskView data={ready(SAMPLE_NEW_TASK)} places={SAMPLE_PLACES} onQueue={queue} />);
    expect(screen.getByText(/4 things chosen, about 1,900 words/)).toBeTruthy();
    expect(screen.getByText(/^Left out: Paper/)).toBeTruthy();
    await person.click(screen.getByRole("checkbox", { name: /^Paper:/ }));
    await person.click(screen.getByRole("radio", { name: /Codex/ }));
    await person.click(screen.getByRole("button", { name: "Add to queue" }));
    expect(queue).toHaveBeenCalledWith(
      expect.objectContaining({
        choice_id: "s1",
        for_agent: "Codex",
        attachments: ["a1", "a2", "a3", "a4", "a5"],
      }),
    );
  });
});

describe("connect an agent", () => {
  it("gives each agent its command and says whether it has called", async () => {
    const make = vi.fn();
    const person = userEvent.setup();
    render(<ConnectView data={ready(SAMPLE_CONNECT)} places={SAMPLE_PLACES} onMakeToken={make} />);
    expect(screen.getByText("Connected")).toBeTruthy();
    await person.click(screen.getByRole("tab", { name: "Codex" }));
    expect(screen.getByText("Waiting for the first call")).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Copy: 1 · Run/ })).toBeTruthy();
    await person.click(screen.getByRole("button", { name: "Make a token" }));
    expect(make).toHaveBeenCalledWith("codex", expect.objectContaining({ projects_id: "both" }));
  });
});

describe("connected agents", () => {
  it("warns about a token that ends soon and disconnects an agent", async () => {
    const disconnect = vi.fn();
    const person = userEvent.setup();
    render(
      <ConnectionsView
        data={ready(SAMPLE_CONNECTED)}
        places={SAMPLE_PLACES}
        onAllow={vi.fn()}
        onDisconnect={disconnect}
        onNewToken={vi.fn()}
      />,
    );
    expect(screen.getByText("Antigravity’s token ends in 3 days")).toBeTruthy();
    expect(screen.getByText("Mark work Done")).toBeTruthy();
    await person.click(screen.getByRole("button", { name: /^Disconnect Codex/ }));
    expect(disconnect).toHaveBeenCalledWith("c2");
    await person.click(screen.getByRole("button", { name: "Cursor" }));
    expect(screen.getByRole("heading", { name: "Cursor may" })).toBeTruthy();
  });

  it("sums up what an agent may do", () => {
    expect(mayWords(["read_work"])).toBe("Read only");
    expect(mayWords(["read_work", "take_tasks", "report"])).toBe("Read, take tasks, report");
    expect(mayWords([])).toBe("Nothing");
  });
});

describe("activity log", () => {
  it("says why a call was refused and asks the server for another page", async () => {
    const turn = vi.fn();
    const person = userEvent.setup();
    render(
      <ActivityView
        data={ready(SAMPLE_ACTIVITY)}
        filters={NO_FILTERS}
        places={SAMPLE_PLACES}
        onFilter={vi.fn()}
        onPage={turn}
        onExport={vi.fn()}
      />,
    );
    expect(screen.getByText("Refused: only a person")).toBeTruthy();
    await person.click(screen.getByRole("button", { name: "Next" }));
    expect(turn).toHaveBeenCalledWith(7);
  });
});
