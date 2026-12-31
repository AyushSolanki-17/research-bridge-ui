import { ApiError, type ErrorKind } from "./ApiError";

type Guide = {
  /** Used when the screen does not say what it was doing. */
  title: string;
  /** Whether the same request can work a moment later. */
  canRetry: boolean;
};

const GUIDE: Record<ErrorKind, Guide> = {
  unreachable: { title: "The server does not answer", canRetry: true },
  signedOut: { title: "You are signed out", canRetry: false },
  notAllowed: { title: "You cannot open this", canRetry: false },
  notFound: { title: "This is not here", canRetry: false },
  conflict: { title: "This cannot be done now", canRetry: false },
  invalid: { title: "Something needs a correction", canRetry: false },
  tooLarge: { title: "This is too large", canRetry: false },
  tooMany: { title: "Too many tries", canRetry: true },
  outsideService: { title: "Another service does not answer", canRetry: true },
  unavailable: { title: "The server is not ready", canRetry: true },
  ourFault: { title: "Something went wrong on our side", canRetry: true },
};

export type ErrorWords = {
  title: string;
  text: string;
  canRetry: boolean;
  /** For the person who looks for the cause. Empty when there is nothing to look up. */
  requestId: string;
};

/** Turns any error into words for a person. `title` says what the screen was trying to do. */
export function describeError(error: Error, title?: string): ErrorWords {
  if (!(error instanceof ApiError)) {
    // Its message is for programmers, such as "x is undefined".
    const text = "The fault is in our app, not in what you did. Try again, or load the page again.";
    return { title: title ?? GUIDE.ourFault.title, text, canRetry: true, requestId: "" };
  }
  const guide = GUIDE[error.kind];
  const wait = error.retryAfter ? ` You can try again in ${error.retryAfter} seconds.` : "";
  return {
    title: title ?? guide.title,
    text: `${error.message}${wait}`,
    canRetry: guide.canRetry,
    requestId: error.requestId,
  };
}
