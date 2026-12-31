import { useEffect, useState } from "react";

export type Answer<Value> = { data?: Value; error?: Error };

/**
 * Loads once for each `load`. Unlike `useLoaded`, it does not load again when the tab is opened
 * again, because every request here spends some of the paper source's daily allowance.
 */
export function useAnswer<Value>(
  load: ((signal: AbortSignal) => Promise<Value>) | null,
): Answer<Value> {
  const [state, setState] = useState<Answer<Value> & { load?: typeof load }>({});
  useEffect(() => {
    if (!load) return;
    const abort = new AbortController();
    load(abort.signal).then(
      (data) => !abort.signal.aborted && setState({ load, data }),
      (error: Error) => !abort.signal.aborted && setState({ load, error }),
    );
    return () => abort.abort();
  }, [load]);
  // Never show the previous answer while the next one loads.
  return state.load === load ? state : {};
}
