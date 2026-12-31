import { useCallback, useEffect, useState } from "react";
import { RequestError } from "./request";

export type Loaded<Value> =
  { status: "loading" } | { status: "failed"; error: Error } | { status: "ready"; value: Value };

type Load<Value> = (signal: AbortSignal) => Promise<Value>;

/**
 * Loads a value when the screen opens, for another `load`, and when the person returns to the
 * window. Wrap `load` in `useCallback`.
 * `reload` keeps the old value on screen while it waits, and also when the server does not answer.
 * So nothing that the person typed on the screen is lost. `replace` shows a newer value at once.
 */
export function useLoaded<Value>(load: Load<Value>) {
  const [answer, setAnswer] = useState<{ load: Load<Value>; state: Loaded<Value> }>();
  const [round, setRound] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `round` is how `reload` starts this again
  useEffect(() => {
    const leaving = new AbortController();
    load(leaving.signal)
      .then((value) => {
        if (!leaving.signal.aborted) setAnswer({ load, state: { status: "ready", value } });
      })
      .catch((error: Error) => {
        // Leaving the page cancels the request, which is not a failure.
        if (leaving.signal.aborted) return;
        setAnswer((current) => {
          const isShown = current?.load === load && current.state.status === "ready";
          if (isShown && isNoAnswer(error)) return current;
          return { load, state: { status: "failed", error } };
        });
      });
    return () => leaving.abort();
  }, [load, round]);

  useEffect(() => {
    // Another window, or an agent, may have changed something meanwhile.
    function reloadWhenSeen() {
      if (document.visibilityState === "visible") setRound((current) => current + 1);
    }
    document.addEventListener("visibilitychange", reloadWhenSeen);
    return () => document.removeEventListener("visibilitychange", reloadWhenSeen);
  }, []);

  const reload = useCallback(() => setRound((current) => current + 1), []);
  const replace = useCallback(
    (value: Value) =>
      setAnswer((current) => {
        // The person went on to another record while this value was on its way.
        if (current && current.load !== load) return current;
        return { load, state: { status: "ready", value } };
      }),
    [load],
  );
  // An answer for another record must never show under this one's address.
  const state: Loaded<Value> = answer?.load === load ? answer.state : { status: "loading" };
  return { state, reload, replace };
}

/** Whether the server was not there or broke. A refusal, such as 404, says something new. */
function isNoAnswer(error: Error): boolean {
  return error instanceof RequestError && (error.status === 0 || error.status >= 500);
}
