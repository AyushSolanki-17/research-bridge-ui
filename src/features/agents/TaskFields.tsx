import Link from "next/link";
import { Note } from "@/components/feedback/Messages";
import { Choice, FieldRow, SelectField, TextAreaField, TextField } from "@/components/forms/Form";
import { Section } from "@/components/layout/Page";
import { type AgentPlaces, ago, type Connection } from "./agents";
import styles from "./agents.module.css";
import { chosenAttachments, LIMITS, type NewTask, type WorkChoice } from "./newTask";

type Change = (part: Partial<NewTask>) => void;

type WhatFieldsProps = {
  choices: WorkChoice[];
  choice: WorkChoice;
  onChoose: (choiceId: string) => void;
};

export function WhatFields({ choices, choice, onChoose }: WhatFieldsProps) {
  return (
    <Section title="What">
      <SelectField
        label="Ticket or sprint"
        value={choice.id}
        onChange={(event) => onChoose(event.target.value)}
      >
        {choices.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </SelectField>
      <FieldRow>
        <TextAreaField label="Goal" rows={3} readOnly value={choice.goal} />
        <TextAreaField label="Done when" rows={3} readOnly value={choice.done_when} />
      </FieldRow>
    </Section>
  );
}

type WhereFieldsProps = { repositories: string[]; task: NewTask; onChange: Change };

export function WhereFields({ repositories, task, onChange }: WhereFieldsProps) {
  return (
    <Section title="Where">
      <FieldRow>
        <SelectField
          label="Repository"
          value={task.repository ?? ""}
          onChange={(event) => onChange({ repository: event.target.value || null })}
        >
          {repositories.map((repository) => (
            <option key={repository} value={repository}>
              {repository}
            </option>
          ))}
          <option value="">No repository</option>
        </SelectField>
        <TextField
          label="Branch name"
          value={task.branch}
          onChange={(event) => onChange({ branch: event.target.value })}
        />
      </FieldRow>
    </Section>
  );
}

type AttachmentsProps = {
  choice: WorkChoice;
  task: NewTask;
  places: AgentPlaces;
  onChange: Change;
};

export function Attachments({ choice, task, places, onChange }: AttachmentsProps) {
  const chosen = chosenAttachments(choice, task);
  const leftOut = choice.attachments.filter((item) => !task.attachments.includes(item.id));
  const words = chosen.reduce((total, item) => total + item.words, 0);
  const toggle = (id: string, isOn: boolean) => {
    const others = task.attachments.filter((item) => item !== id);
    onChange({ attachments: isOn ? [...others, id] : others });
  };
  return (
    <Section title="What to attach">
      <div className={styles.choices}>
        {choice.attachments.map((item) => (
          <Choice
            key={item.id}
            type="checkbox"
            checked={task.attachments.includes(item.id)}
            onChange={(event) => toggle(item.id, event.target.checked)}
            label={
              <span className={styles.stacked}>
                <span>{item.label}</span>
                {item.detail && <small>{item.detail}</small>}
              </span>
            }
          />
        ))}
      </div>
      <p className={styles.small} role="status">
        {`${chosen.length} things chosen, about ${words.toLocaleString("en")} words. `}
        {`The other ${choice.other_artifacts} artifacts are not sent. `}
        More text costs more, and it does not make an agent better.
      </p>
      {leftOut.length > 0 && (
        <p className={styles.small}>Left out: {leftOut.map((item) => item.label).join("; ")}.</p>
      )}
      {places.artifacts && (
        <Link href={places.artifacts}>See the other {choice.other_artifacts}</Link>
      )}
    </Section>
  );
}

type WhoTakesProps = { agents: Connection[]; task: NewTask; now: Date; onChange: Change };

export function WhoTakes({ agents, task, now, onChange }: WhoTakesProps) {
  const options = [
    { value: null, name: "First that asks", detail: "Any connected agent" },
    ...agents.map((agent) => ({
      value: agent.agent,
      name: agent.agent,
      detail: agent.last_used_at ? `Used ${ago(agent.last_used_at, now)}` : "Never used",
    })),
  ];
  return (
    <Section title="Who takes it">
      <div className={styles.takers}>
        {options.map((option) => (
          <div key={option.name} className={styles.taker}>
            <Choice
              type="radio"
              name="for_agent"
              checked={task.for_agent === option.value}
              onChange={() => onChange({ for_agent: option.value })}
              label={
                <span className={styles.stacked}>
                  <b>{option.name}</b>
                  <small>{option.detail}</small>
                </span>
              }
            />
          </div>
        ))}
      </div>
      {agents.length === 0 && <Note>No agent is connected yet. The task waits until one is.</Note>}
    </Section>
  );
}

export function LimitChoices({ task, onChange }: { task: NewTask; onChange: Change }) {
  return (
    <Section title="Rules for the agent">
      <div className={styles.choices}>
        {LIMITS.map((limit) => (
          <Choice
            key={limit.id}
            type="checkbox"
            checked={task.limits[limit.id]}
            onChange={(event) =>
              onChange({ limits: { ...task.limits, [limit.id]: event.target.checked } })
            }
            label={limit.label}
          />
        ))}
      </div>
      <p className={styles.small}>
        These are written instructions. What an agent can really do on your computer is set in the
        agent itself.
      </p>
    </Section>
  );
}
