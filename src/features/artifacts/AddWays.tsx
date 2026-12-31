import { Button } from "@/components/actions/Button";
import { CopyBox } from "@/components/actions/CopyBox";
import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Choice, FieldRow, SelectField, TextField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { Section } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import type { AddData } from "./add";
import styles from "./artifacts.module.css";
import type { Draft } from "./draft";

type WayProps = {
  data: AddData;
  draft: Draft;
  onChange: (part: Partial<Draft>) => void;
  onLook: (repository: string, path: string) => void;
};

const STEPS = [
  ["1 · It gets the template and the guideline", "get_template, get_guidelines"],
  ["2 · It sends the file", "save_artifact"],
  ["3 · We check it", "Passwords and keys, then the required parts"],
  ["4 · You see it here as a suggestion", "Sending it again makes a new version"],
];

export function AgentWay({ data, draft }: WayProps) {
  const ticket = data.tickets.find((item) => item.id === draft.ticket_id);
  const forTicket = ticket ? ` for ${ticket.label.split(" ")[0]}` : "";
  return (
    <Section title="My agent sends it" isTitleHidden>
      <p>Works for anything your agent made: a web page, report, diagram or image.</p>
      <CopyBox
        label="Say this in any connected agent"
        text={`Save this report to Research Bridge${forTicket}`}
      />
      <h3>What happens</h3>
      <Rows>
        {STEPS.map(([title, detail]) => (
          <Row key={title} title={title} detail={detail} />
        ))}
      </Rows>
    </Section>
  );
}

export function GithubWay({ data, draft, onChange, onLook }: WayProps) {
  const toggle = (path: string, isOn: boolean) => {
    const others = draft.paths.filter((item) => item !== path);
    onChange({ paths: isOn ? [...others, path] : others });
  };
  return (
    <Section title="From GitHub" isTitleHidden>
      <p>We show the file and follow its changes. GitHub keeps the original.</p>
      <FieldRow>
        <SelectField
          label="Repository"
          value={draft.repository}
          onChange={(event) => onChange({ repository: event.target.value })}
        >
          {data.repositories.map((repository) => (
            <option key={repository} value={repository}>
              {repository}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Folder or file"
          value={draft.path}
          onChange={(event) => onChange({ path: event.target.value })}
        />
      </FieldRow>
      <Button size="small" onClick={() => onLook(draft.repository, draft.path)}>
        Look there
      </Button>
      {data.found.length === 0 && <Note>Nothing was found there.</Note>}
      {data.found.map((item) => (
        <Choice
          key={item.path}
          type="checkbox"
          checked={draft.paths.includes(item.path)}
          onChange={(event) => toggle(item.path, event.target.checked)}
          label={
            <span className={styles.stacked}>
              <code>{item.path}</code>
              <small>{item.detail}</small>
            </span>
          }
        />
      ))}
    </Section>
  );
}

export function UploadWay({ draft, onChange }: WayProps) {
  return (
    <Section title="Upload a file" isTitleHidden>
      <p>Markdown, web page, PDF, image or diagram. Up to 20 MB.</p>
      <label className={styles.upload}>
        <Icon name="uploadTray" size={15} />
        Choose a file
        <input
          type="file"
          onChange={(event) => onChange({ file: event.target.files?.[0] ?? null })}
        />
      </label>
      {draft.file && <p className={styles.small}>Chosen: {draft.file.name}</p>}
    </Section>
  );
}

export function LinkWay({ draft, onChange }: WayProps) {
  return (
    <Section title="A link" isTitleHidden>
      <p>For a page in Claude, Notion or Figma. We save only its name and address.</p>
      <TextField
        label="Address"
        type="url"
        placeholder="https://"
        value={draft.address}
        onChange={(event) => onChange({ address: event.target.value })}
      />
      <div className={styles.note}>
        <div>
          <b className={screen.track}>
            <Icon name="link" size={14} />
            We cannot read most of these pages
          </b>
          <span>
            Claude has no open way for other apps to read an artifact. To keep its content here, ask
            the agent that made it to send it, or upload the file.
          </span>
        </div>
      </div>
    </Section>
  );
}
