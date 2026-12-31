/** What the screen that records a run shows, and the code it gives the person to copy. */

import type { Step } from "@/components/records/Chain";

import type { ScriptKey } from "@/features/keys/keys";

export type RecordData = {
  /** The way from the question to the paper, when the server gives it. */
  chain?: Step[];
  /** The ticket or experiment that the run belongs to, such as "LDM-13". */
  target: string;
  /** What is recorded, such as the experiment and the setting. */
  title: string;
  /** The settings the run should use, in the order to show them. */
  card: { name: string; value: string }[];
  seed: number | null;
  server_address: string;
  keys: ScriptKey[];
};

export type ImportColumnRole = "setting" | "result" | "leave_out";

export type ImportRow = { line: number | null; name: string };

/** The answer of `POST /projects/{id}/runs/import?preview=true`, which saves nothing. */
export type ImportPreview = {
  /** The columns of a `.csv` or `.jsonl` file. A run file has none. */
  columns: string[];
  new: ImportRow[];
  already_here: ImportRow[];
  problems: { line: number; message: string }[];
};

export function scriptLines(target: string, seed: number | null): string {
  const seedPart = seed === null ? "" : `, seed=${seed}`;
  return `# once: pip install research-bridge
import research_bridge as rb

with rb.start(${JSON.stringify(target)}, config=cfg${seedPart}) as run:
    for step, batch in enumerate(data):
        loss = train(batch)
        run.log({"loss": loss}, step=step)
    run.predictions(ids, predicted, expected)`;
}

export function agentSentence(target: string): string {
  return `Take ${target} from Research Bridge, run it, and send the results`;
}
