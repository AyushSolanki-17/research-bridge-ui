import type { ReactNode } from "react";

/** Words that are only read out, for something that the eye sees in another way. */
export function VisuallyHidden({ children }: { children: ReactNode }) {
  return <span className="visuallyHidden">{children}</span>;
}
