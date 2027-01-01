"use client";

import { type FormEvent, useId, useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Choice, ChoiceGroup, Form, TextAreaField, TextField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Section, Split } from "@/components/layout/Page";
import { formatDay } from "@/core/dates";
import {
  KIND_NAMES,
  type MilestoneDetails,
  type ProjectDraft,
  type ProjectKind,
  shownParts,
} from "../data/project";
import styles from "../projects.module.css";
import { KindArt } from "./KindArt";

const TYPES: { kind: ProjectKind; text: string }[] = [
  { kind: "engineering", text: "For code only. Example: a lab website." },
  {
    kind: "research",
    text: "For reading, evidence and experiments. Example: a literature review.",
  },
  {
    kind: "both",
    text: "For research that also needs code. Example: test a method and publish it.",
  },
];

type NewProjectFormViewProps = {
  initialKind?: ProjectKind;
  onCreate: (draft: ProjectDraft) => void;
  isSaving?: boolean;
  error?: Error | undefined;
};

/** A new project: its kind, what it is about and its milestones. */
export function NewProjectFormView(props: NewProjectFormViewProps) {
  const { initialKind = "both", onCreate, isSaving, error } = props;
  const [kind, setKind] = useState<ProjectKind>(initialKind);
  const [milestones, setMilestones] = useState<MilestoneDetails[]>([]);

  const formId = useId();

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onCreate({
      kind,
      milestones,
      name: String(form.get("name")),
      short_name: String(form.get("short_name")).toUpperCase(),
      goal: String(form.get("goal")),
    });
  }

  return (
    <>
      <PageHeader
        title="New project"
        crumbs={[{ label: "Projects", href: "/projects" }]}
        actions={
          <>
            <ButtonLink href="/projects">Cancel</ButtonLink>
            <Button type="submit" form={formId} variant="primary" disabled={isSaving}>
              {isSaving ? "Creating…" : "Create project"}
            </Button>
          </>
        }
      />
      {error && <ErrorPanel error={error} />}
      <Split aside={<ShownParts kind={kind} />}>
        <Section title="Type">
          <TypeChoice kind={kind} onChoose={setKind} />
        </Section>
        <Section title="About it">
          <Form id={formId} onSubmit={create}>
            <About />
          </Form>
        </Section>
        <Section title="Milestones">
          <MilestoneList milestones={milestones} onChange={setMilestones} />
        </Section>
      </Split>
    </>
  );
}

function TypeChoice({ kind, onChoose }: { kind: ProjectKind; onChoose: (k: ProjectKind) => void }) {
  return (
    <>
      <ChoiceGroup legend="What it is for">
        <div className={styles.types}>
          {TYPES.map((type) => (
            <Choice
              key={type.kind}
              type="radio"
              name="kind"
              checked={kind === type.kind}
              onChange={() => onChoose(type.kind)}
              label={
                <>
                  <KindArt kind={type.kind} />
                  <strong>{type.kind === "both" ? "Both" : KIND_NAMES[type.kind]}</strong>
                  <span className={styles.quiet}>{type.text}</span>
                </>
              }
            />
          ))}
        </div>
      </ChoiceGroup>
      <p className={styles.quiet}>
        You can change this later. Turning a half off hides its screens and keeps its data.
      </p>
    </>
  );
}

function About() {
  return (
    <>
      <TextField label="Name" name="name" required maxLength={200} autoComplete="off" />
      <TextField
        label="Short name"
        hint="2 to 5 letters, used in ticket numbers"
        name="short_name"
        required
        pattern="[A-Za-z]{2,5}"
        maxLength={5}
        autoComplete="off"
      />
      <TextAreaField label="Goal, in one sentence" name="goal" required rows={2} maxLength={5000} />
    </>
  );
}

type MilestoneListProps = {
  milestones: MilestoneDetails[];
  onChange: (milestones: MilestoneDetails[]) => void;
};

function MilestoneList({ milestones, onChange }: MilestoneListProps) {
  const [name, setName] = useState("");
  const [dueOn, setDueOn] = useState("");

  function add() {
    if (!name.trim()) return;
    onChange([...milestones, { name: name.trim(), due_on: dueOn || null }]);
    setName("");
    setDueOn("");
  }

  return (
    <>
      <Rows>
        {milestones.map((milestone, index) => (
          <Row
            // biome-ignore lint/suspicious/noArrayIndexKey: two milestones can be named alike
            key={index}
            title={milestone.name}
            detail={milestone.due_on ? formatDay(milestone.due_on) : "No date"}
            end={
              <Button
                size="small"
                aria-label={`Remove ${milestone.name}`}
                onClick={() => onChange(milestones.filter((_, at) => at !== index))}
              >
                Remove
              </Button>
            }
          />
        ))}
      </Rows>
      <div className={styles.milestones}>
        <TextField label="Milestone" value={name} onChange={(e) => setName(e.target.value)} />
        <TextField
          label="Date"
          type="date"
          value={dueOn}
          onChange={(e) => setDueOn(e.target.value)}
        />
        <Button onClick={add}>
          <Icon name="plus" />
          Add a milestone
        </Button>
      </div>
    </>
  );
}

function ShownParts({ kind }: { kind: ProjectKind }) {
  return (
    <Section title="This project will show">
      <Rows>
        {shownParts(kind).map((part) => (
          <Row key={part} title={part} />
        ))}
      </Rows>
    </Section>
  );
}
