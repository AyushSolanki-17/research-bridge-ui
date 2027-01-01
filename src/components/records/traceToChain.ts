/** Converts server trace steps into `Chain` steps, keeping extended items visible. */

import type { TraceStep } from "@/core/recordLinks";
import type { ExtendedChainItem, Step, StepKind } from "./Chain";

const VALID_STEPS: ReadonlySet<string> = new Set<StepKind>([
  "question",
  "paper",
  "decision",
  "ticket",
  "agent_work",
  "experiment",
  "run",
  "result",
  "claim",
  "section",
]);

export function traceStepsToChain(
  steps: TraceStep[],
  hrefOf: (kind: string, id: string) => string | undefined,
): Step[] {
  return steps
    .filter((step) => VALID_STEPS.has(step.step))
    .map((step) => {
      const kind = step.step as StepKind;
      const direct = step.items.find((item) => !item.extended);
      const extendedItems: ExtendedChainItem[] = step.items
        .filter((item) => item.extended)
        .map((item) => {
          const href = hrefOf(item.kind, item.id);
          return href
            ? { id: item.id, title: item.title, href }
            : { id: item.id, title: item.title };
        });
      const directHref = direct ? hrefOf(direct.kind, direct.id) : undefined;
      return {
        kind,
        ...(direct && directHref ? { record: { title: direct.title, href: directHref } } : {}),
        ...(extendedItems.length > 0 ? { extended: extendedItems } : {}),
      };
    });
}
