/** The one error that the server connection raises. Screens decide by `kind`, never by a status. */

export type ErrorKind =
  | "unreachable"
  | "signedOut"
  | "notAllowed"
  | "notFound"
  | "conflict"
  | "invalid"
  | "tooLarge"
  | "tooMany"
  | "outsideService"
  | "unavailable"
  | "ourFault";

/** One wrong value, with the name of its field in the form. */
export type FieldProblem = { field: string; message: string };

type ApiErrorDetails = {
  /** The server's fixed word for this error, such as `ticket_version_conflict`. */
  code?: string | undefined;
  /** Finds every log line of the request on the server. */
  requestId?: string | undefined;
  fields?: FieldProblem[] | undefined;
  /** Seconds to wait before the next try. */
  retryAfter?: number | undefined;
};

export class ApiError extends Error {
  override readonly name = "ApiError";
  readonly code: string;
  readonly requestId: string;
  readonly fields: FieldProblem[];
  readonly retryAfter: number | undefined;

  /** The message is a sentence that can be shown to a person. */
  constructor(
    readonly kind: ErrorKind,
    message: string,
    { code = "", requestId = "", fields = [], retryAfter }: ApiErrorDetails = {},
  ) {
    super(message);
    this.code = code;
    this.requestId = requestId;
    this.fields = fields;
    this.retryAfter = retryAfter;
  }
}

/** A value that this app already knows to be wrong. The form shows it beside its field. */
export function wrongField(field: string, message: string): ApiError {
  return new ApiError("invalid", message, { fields: [{ field, message }] });
}

const KIND_OF_STATUS: Record<number, ErrorKind> = {
  400: "invalid",
  401: "signedOut",
  403: "notAllowed",
  404: "notFound",
  409: "conflict",
  413: "tooLarge",
  422: "invalid",
  429: "tooMany",
  502: "outsideService",
  503: "unavailable",
  504: "outsideService",
};

export function kindOfStatus(status: number): ErrorKind {
  return KIND_OF_STATUS[status] ?? "ourFault";
}

const PASSING: ReadonlySet<ErrorKind> = new Set([
  "unreachable",
  "unavailable",
  "outsideService",
  "ourFault",
]);

/** Whether the server failed. A refusal, such as "not found", says something new instead. */
export function isServerFailure(error: Error): boolean {
  return error instanceof ApiError && PASSING.has(error.kind);
}

export function isUnreachable(error: unknown): boolean {
  return error instanceof ApiError && error.kind === "unreachable";
}
