import { ButtonLink } from "@/components/actions/Button";
import { CopyBox } from "@/components/actions/CopyBox";
import { Choice, SelectField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { Section } from "@/components/layout/Page";
import { formatDay, formatMoment } from "@/core/dates";
import { type AgentPlaces, PERMISSIONS, type Permission } from "./agents";
import styles from "./agents.module.css";
import { AGENT_NAMES, type Grant, type ProjectChoice, type Setup } from "./connect";

export function RunStep({ setup }: { setup: Setup }) {
  const name = AGENT_NAMES[setup.agent];
  return (
    <Section title={name} isTitleHidden>
      {setup.command && (
        <>
          <CopyBox label="1 · Run this in a terminal" text={setup.command} />
          <p className={styles.small}>{setup.text}</p>
        </>
      )}
      {!setup.command && setup.file && (
        <CopyBox label={`1 · Add this to ${setup.file}`} text={setup.text} />
      )}
      {!setup.command && !setup.file && <p className={styles.long}>{setup.text}</p>}
      <p className={styles.small}>Checked on {formatDay(setup.checked_on)}.</p>
    </Section>
  );
}

type GrantStepProps = {
  projects: ProjectChoice[];
  grant: Grant;
  onChange: (grant: Grant) => void;
};

export function GrantStep({ projects, grant, onChange }: GrantStepProps) {
  const toggle = (id: Permission, isOn: boolean) => {
    const others = grant.permissions.filter((permission) => permission !== id);
    onChange({ ...grant, permissions: isOn ? [...others, id] : others });
  };
  return (
    <Section title="2 · Choose what it may do">
      <div className={styles.choices}>
        {PERMISSIONS.map((permission) => (
          <Choice
            key={permission.id}
            type="checkbox"
            checked={grant.permissions.includes(permission.id)}
            onChange={(event) => toggle(permission.id, event.target.checked)}
            label={
              <span className={styles.stacked}>
                <span>{permission.label}</span>
                {"hint" in permission && <small>{permission.hint}</small>}
              </span>
            }
          />
        ))}
      </div>
      <p className={styles.small}>
        No agent can mark work Done or accept a claim. Only a person can.
      </p>
      <SelectField
        label="Projects"
        value={grant.projects_id}
        onChange={(event) => onChange({ ...grant, projects_id: event.target.value })}
      >
        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.label}
          </option>
        ))}
      </SelectField>
    </Section>
  );
}

export function TestStep({ setup, places }: { setup: Setup; places: AgentPlaces }) {
  const name = AGENT_NAMES[setup.agent];
  const computer = setup.computer ? ` on ${setup.computer}` : "";
  return (
    <Section title="3 · Test">
      <p>
        Say this in the agent: <b>Say hello to Research Bridge</b>
      </p>
      {setup.last_called_at ? (
        <div role="status" className={`${styles.note} ${styles.good}`}>
          <Icon name="circleCheck" size={16} />
          <div>
            <b>Connected</b>
            <span>{`${name}${computer} answered ${formatMoment(setup.last_called_at)}.`}</span>
            <ButtonLink href={places.newTask} size="small">
              Queue a first task
            </ButtonLink>
          </div>
        </div>
      ) : (
        <div role="status" className={styles.note}>
          <Icon name="hourglass" size={16} />
          <div>
            <b>Waiting for the first call</b>
            <span>{name} has not called yet.</span>
          </div>
        </div>
      )}
    </Section>
  );
}
