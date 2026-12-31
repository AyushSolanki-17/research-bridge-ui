import { MutationCache, QueryClient } from "@tanstack/react-query";
import { ApiError, isUnreachable } from "@/core/errors/ApiError";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      /** Says what failed, in a popup. Leave it out when a form shows the error itself. */
      errorTitle?: string;
    };
  }
}

const RETRIES = 2;
const CHECK_AGAIN_MS = 5000;

type QueryClientOptions = {
  /** Called when a change with an `errorTitle` fails. */
  onActionFailed: (title: string, error: Error) => void;
  /** Tests turn this off, so that a failure shows at once. */
  isRepeating?: boolean;
};

/** Loads, keeps and refreshes server data for the whole app. Changes are never repeated. */
export function createQueryClient({ onActionFailed, isRepeating = true }: QueryClientOptions) {
  return new QueryClient({
    mutationCache: new MutationCache({
      onError: (error, _variables, _onMutateResult, mutation) => {
        const title = mutation.meta?.errorTitle;
        if (title) onActionFailed(title, error);
      },
    }),
    defaultOptions: {
      queries: {
        // The server is often on this computer, so being offline does not matter.
        networkMode: "always",
        retry: (failures, error) => isRepeating && failures < RETRIES && isPassing(error),
        // Finds out by itself that the server is back.
        refetchInterval: (query) => isUnreachable(query.state.error) && CHECK_AGAIN_MS,
      },
      mutations: { networkMode: "always", retry: false },
    },
  });
}

/** Whether trying again soon can help. An outside service has a daily allowance, so it is not. */
function isPassing(error: Error): boolean {
  return error instanceof ApiError && ["unreachable", "unavailable"].includes(error.kind);
}
