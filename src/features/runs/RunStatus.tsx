import { Tag, type Tone } from "@/components/data/Tag";
import type { IconName } from "@/components/icons/Icon";
import { StateTag } from "@/components/records/StateTag";
import { isCorrected, type NumberSource, type Run, SOURCE_WORDS } from "./runs";

/** The state of a run. A finished run with a replaced number says "Corrected". */
export function RunState({ run }: { run: Run }) {
  return <StateTag kind="run" state={isCorrected(run) ? "corrected" : run.state} />;
}

const SOURCE_LOOKS: Record<NumberSource, [icon: IconName, tone: Tone]> = {
  counted_again: ["check", "green"],
  sent_by_script: ["code", "uncertain"],
  reported_by_agent: ["agent", "uncertain"],
  typed_by_person: ["penSquare", "uncertain"],
};

/** Where a number came from, in words. `subject` names the number, such as "Accuracy". */
export function SourceTag({ source, subject }: { source: NumberSource; subject?: string }) {
  const [icon, tone] = SOURCE_LOOKS[source];
  const words = SOURCE_WORDS[source];
  const text = subject ? `${subject} ${words}` : words.charAt(0).toUpperCase() + words.slice(1);
  return (
    <Tag tone={tone} icon={icon}>
      {text}
    </Tag>
  );
}
