import { useMutation, useQuery } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import PageCrash from "@/app/error";
import { ApiError } from "@/core/errors/ApiError";
import { AppProviders } from "./AppProviders";
import { ServerBanner } from "./ServerBanner";

afterEach(() => vi.useRealTimers());

function MoveButton({ onMove }: { onMove: () => Promise<unknown> }) {
  const move = useMutation({ mutationFn: onMove, meta: { errorTitle: "We could not move it" } });
  return (
    <button type="button" onClick={() => move.mutate()}>
      Move
    </button>
  );
}

test("a refused quick action opens a popup that stays, and is not sent again", async () => {
  const onMove = vi.fn(() => Promise.reject(new ApiError("unavailable", "It is starting.")));
  render(
    <AppProviders>
      <MoveButton onMove={onMove} />
    </AppProviders>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Move" }));

  const popup = await screen.findByRole("alert");
  expect(popup.textContent).toContain("We could not move it");
  expect(popup.textContent).toContain("It is starting.");
  expect(onMove).toHaveBeenCalledTimes(1);
  await userEvent.click(screen.getByRole("button", { name: "Close: We could not move it" }));
  expect(screen.queryByRole("alert")).toBeNull();
});

function Reader({ read }: { read: () => Promise<string> }) {
  const { data } = useQuery({ queryKey: ["it"], queryFn: read });
  return (
    <>
      <ServerBanner />
      <p>{data}</p>
    </>
  );
}

test("the bar says that the server is off, and leaves by itself when it is back", async () => {
  vi.useFakeTimers();
  let isOff = true;
  const read = async () => {
    if (isOff) throw new ApiError("unreachable", "Off.");
    return "The answer";
  };
  render(
    <AppProviders isRepeating={false}>
      <Reader read={read} />
    </AppProviders>,
  );
  await act(() => vi.advanceTimersByTimeAsync(10));
  expect(screen.getByText(/does not answer/)).toBeTruthy();

  isOff = false;
  await act(() => vi.advanceTimersByTimeAsync(6000));
  expect(screen.queryByText(/does not answer/)).toBeNull();
  expect(screen.getByText("The answer")).toBeTruthy();
});

test("a crashed page says so without technical words, and can be tried again", async () => {
  const retry = vi.fn();
  render(<PageCrash error={new Error("x is undefined")} retry={retry} />);
  expect(screen.getByRole("heading", { name: "This page stopped working" })).toBeTruthy();
  expect(document.body.textContent).not.toContain("undefined");
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(retry).toHaveBeenCalled();
});
