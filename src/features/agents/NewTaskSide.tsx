import { CopyBox } from "@/components/actions/CopyBox";
import { KeyFacts } from "@/components/data/Rows";
import { Section } from "@/components/layout/Page";
import { NEXT_TASK_WORDS } from "./agents";
import styles from "./agents.module.css";
import { chosenAttachments, leaving, type NewTask, type WorkChoice } from "./newTask";

/** How to hand it over, what leaves the app and what it costs. */
export function NewTaskSide({ choice, task }: { choice: WorkChoice; task: NewTask }) {
  return (
    <>
      <Section title="Then hand it over">
        <CopyBox label="After you add it, say this in your agent" text={NEXT_TASK_WORDS} />
        <CopyBox
          label="Or give this exact task to one agent"
          text={`Take task ${choice.reference} from Research Bridge`}
        />
      </Section>
      <Section title="What leaves Research Bridge">
        <KeyFacts facts={leaving(chosenAttachments(choice, task))} />
        <p className={styles.small}>
          The agent that takes the task, and the company behind it, can read these.
        </p>
      </Section>
      <Section title="Cost">
        <p>Paid through your own agent plan. We show use only if the agent reports it.</p>
      </Section>
    </>
  );
}
