import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, expect, test, vi } from "vitest";
import { PaperPage } from "./PaperPage";

const summary = {
  id: "W1",
  title: "First paper",
  year: null,
  authors: [],
  venue: null,
  cited_by_count: null,
  retracted: null,
  doi: null,
  source_url: "https://openalex.org/W1",
};
const paper = {
  ...summary,
  abstract: null,
  open_url: null,
  reference_ids: ["W2", "W3"],
  fetched_at: "2026-01-01T00:00:00Z",
};

function open(answers: Record<string, { status?: number; body: unknown }>) {
  vi.stubGlobal("fetch", async (url: string) => {
    const answer = answers[url];
    if (!answer) throw new Error(`The test has no answer for ${url}`);
    const { status = 200, body } = answer;
    return new Response(JSON.stringify(body), { status });
  });
  render(
    <MemoryRouter initialEntries={["/papers/W1"]}>
      <Routes>
        <Route path="/papers/:id" element={<PaperPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("says what is unknown and how many references are missing", async () => {
  open({
    "/api/papers/W1": { body: paper },
    "/api/papers/W1/references": {
      body: {
        total: 2,
        papers: [{ ...summary, id: "W2", title: "Second paper", cited_by_count: 0 }],
      },
    },
  });
  await screen.findByText("Second paper");
  screen.getByText("Authors unknown · Year unknown", { selector: ".byline" });
  screen.getByText("OpenAlex has no abstract for this paper.");
  screen.getByText("0 citations");
  screen.getByText(/^1 listed in the record could not be found/);
});

test("loads citing papers page by page", async () => {
  open({
    "/api/papers/W1": { body: paper },
    "/api/papers/W1/references": { body: { total: 0, papers: [] } },
    "/api/papers/W1/citations?page=1": {
      body: { total: 60, papers: [{ ...summary, id: "W4", title: "Citing one" }] },
    },
    "/api/papers/W1/citations?page=2": {
      body: { total: 60, papers: [{ ...summary, id: "W5", title: "Citing two" }] },
    },
  });
  fireEvent.click(await screen.findByRole("button", { name: /Papers that cite it/ }));
  await screen.findByText("Citing one");
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  await screen.findByText("Citing two");
  expect(screen.queryByText("Citing one")).toBeNull();
});

test("shows the server's error message", async () => {
  open({
    "/api/papers/W1": { status: 404, body: { detail: "OpenAlex has no paper with this ID." } },
    "/api/papers/W1/references": { status: 404, body: { detail: "x" } },
  });
  expect((await screen.findByRole("alert")).textContent).toBe(
    "OpenAlex has no paper with this ID.",
  );
});
