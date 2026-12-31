import type { ReactNode } from "react";
import type { Loaded } from "@/core/api/loaded";
import { ApiError } from "@/core/errors/ApiError";
import { ErrorPanel } from "./ErrorPanel";
import { PageError, type WayOut } from "./PageProblem";
import { Skeleton } from "./Skeleton";

type LoadedViewProps<Value> = {
  data: Loaded<Value>;
  /** What is loading, such as "Loading projects…". */
  label: string;
  /** What to say when it fails, such as "We could not load the projects". */
  errorTitle?: string;
  /** Set it when this fills the page. A missing record then gets the whole page and this way out. */
  wayOut?: WayOut;
  children: (value: Value) => ReactNode;
};

/** Shows the loading and failed states of a screen, and the screen once its data is there. */
export function LoadedView<Value>(props: LoadedViewProps<Value>) {
  const { data, label, errorTitle, wayOut, children } = props;
  if (data.status === "loading") return <Skeleton label={label} />;
  if (data.status === "ready") return children(data.value);
  if (wayOut && isAboutThePage(data.error)) return <PageError error={data.error} wayOut={wayOut} />;
  return <ErrorPanel error={data.error} title={errorTitle} onRetry={data.retry} />;
}

function isAboutThePage(error: Error): boolean {
  return error instanceof ApiError && (error.kind === "notFound" || error.kind === "notAllowed");
}
