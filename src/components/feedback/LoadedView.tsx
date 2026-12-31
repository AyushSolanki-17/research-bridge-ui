import type { ReactNode } from "react";
import type { Loaded } from "@/core/api/useLoaded";
import { ErrorMessage } from "./Messages";
import { Skeleton } from "./Skeleton";

type LoadedViewProps<Value> = {
  data: Loaded<Value>;
  /** What is loading, such as "Loading projects…". */
  label: string;
  children: (value: Value) => ReactNode;
};

/** Shows the loading and failed states of a screen, and the screen once its data is there. */
export function LoadedView<Value>({ data, label, children }: LoadedViewProps<Value>) {
  if (data.status === "loading") return <Skeleton label={label} />;
  if (data.status === "failed") return <ErrorMessage error={data.error} />;
  return children(data.value);
}
