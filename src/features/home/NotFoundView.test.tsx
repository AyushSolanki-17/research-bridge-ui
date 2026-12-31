import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { fakeServer, refusal } from "@/testing/fakeServer";
import { renderApp } from "@/testing/renderApp";

test("an unknown address says so and leads back", async () => {
  fakeServer({});
  renderApp("/nothing/here");
  expect(await screen.findByRole("heading", { name: "There is no page here" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Open your projects" })).toBeTruthy();
});

test("a server error is shown with its request ID", async () => {
  fakeServer({ "GET /api/projects": refusal(503, "The database does not answer.") });
  renderApp("/projects");
  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toContain("The database does not answer.");
  expect(alert.textContent).toContain("request-1");
});
