"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/actions/Button";
import { cx } from "@/components/cx";
import { Icon, type IconName } from "@/components/icons/Icon";
import { PageHeader } from "@/components/layout/Page";
import type { ProjectKind } from "@/features/projects/data/project";
import styles from "./start.module.css";

const CHOICES: { kind: ProjectKind; title: string; text: string; icon: IconName }[] = [
  {
    kind: "engineering",
    title: "Engineering",
    text: "Tickets, sprints, coding agents and approvals. No research screens.",
    icon: "code",
  },
  {
    kind: "research",
    title: "Research",
    text: "Questions, papers, evidence, experiments and claims.",
    icon: "flask",
  },
  {
    kind: "both",
    title: "Both",
    text: "Research and code in one project, linked to each other.",
    icon: "scale",
  },
];

type StartViewProps = {
  onChoose: (kind: ProjectKind) => void;
  /** Left out when there is no sample project to open. */
  onOpenSample?: () => void;
};

/** The first screen: what the person wants to do, which decides the screens they see. */
export function StartView({ onChoose, onOpenSample }: StartViewProps) {
  return (
    <>
      <PageHeader
        title="What do you want to do?"
        summary="This decides which screens you see. You can change it later, and nothing is lost."
      />
      <div className={styles.choices}>
        {CHOICES.map((choice) => (
          <button
            key={choice.kind}
            type="button"
            className={cx(styles.choice, choice.kind === "both" && styles.suggested)}
            onClick={() => onChoose(choice.kind)}
          >
            <ChoiceBody icon={choice.icon} title={choice.title} text={choice.text} />
          </button>
        ))}
        <div className={cx(styles.choice, styles.later)}>
          <ChoiceBody
            icon="bookOpen"
            title="Learn"
            text="Courses, tests and revision built from papers."
          >
            <strong>Not ready yet</strong>
          </ChoiceBody>
        </div>
      </div>
      {onOpenSample && (
        <section className={styles.sample} aria-label="Or look around first">
          <h2>Or look around first</h2>
          <p>
            A sample project with papers, tickets, runs and one claim. It works without AI and costs
            nothing.
          </p>
          <Button onClick={onOpenSample}>Open the sample project</Button>
        </section>
      )}
    </>
  );
}

type ChoiceBodyProps = { icon: IconName; title: string; text: string; children?: ReactNode };

function ChoiceBody({ icon, title, text, children }: ChoiceBodyProps) {
  return (
    <>
      <Icon name={icon} size={18} />
      <strong>{title}</strong>
      <span className={styles.text}>{text}</span>
      {children}
    </>
  );
}
