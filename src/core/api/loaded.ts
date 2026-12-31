/** What a screen knows about data that comes from the server. */

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query";
import { isServerFailure } from "@/core/errors/ApiError";

export type Loaded<Value> =
  | { status: "loading" }
  | { status: "failed"; error: Error; retry?: () => void }
  | { status: "ready"; value: Value };

/** Loads a value for a view. It is shared: two parts that ask for the same key load it once. */
export function useLoadedQuery<Value>(options: UseQueryOptions<Value>): Loaded<Value> {
  return toLoaded(useQuery(options));
}

/**
 * Keeps a loaded value on screen when loading it again fails, so nothing typed there is lost.
 * A refusal, such as "not found", replaces it.
 */
function toLoaded<Value>(query: UseQueryResult<Value>): Loaded<Value> {
  const { data, error, refetch } = query;
  if (error && (data === undefined || !isServerFailure(error))) {
    return { status: "failed", error, retry: () => void refetch() };
  }
  return data === undefined ? { status: "loading" } : { status: "ready", value: data };
}

type Values<Parts> = {
  [Name in keyof Parts]: Parts[Name] extends Loaded<infer Value> ? Value : never;
};

/** Joins several loaded values into one: ready when all are, failed when one is. */
export function joinLoaded<Parts extends Record<string, Loaded<unknown>>>(
  parts: Parts,
): Loaded<Values<Parts>> {
  const values: Record<string, unknown> = {};
  let isLoading = false;
  for (const [name, part] of Object.entries(parts)) {
    if (part.status === "failed") return part;
    if (part.status === "loading") isLoading = true;
    else values[name] = part.value;
  }
  // The loop gave every name its own value, which the compiler cannot follow.
  return isLoading ? { status: "loading" } : { status: "ready", value: values as Values<Parts> };
}
