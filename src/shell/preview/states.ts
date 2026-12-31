import { ApiError } from "@/core/errors/ApiError";

/** The loading and failed values that every screen preview shows. */

export const LOADING = { status: "loading" } as const;

export const FAILED = {
  status: "failed",
  error: new ApiError("unavailable", "We could not load this. Nothing is lost. Try again."),
} as const;

export const LONG_TEXT =
  "A very long name that goes on and on without a natural place to break, such as LongFormDocumentsWithWindowedAttentionAndSparseReading".repeat(
    2,
  );
