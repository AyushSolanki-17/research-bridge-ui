import { Button, ButtonLink } from "@/components/actions/Button";
import { type Column, DataTable } from "@/components/data/DataTable";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { Section } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import styles from "./artifacts.module.css";
import type { Guideline, Template } from "./templates";

type TemplateListProps = {
  templates: Template[];
  openId: string | undefined;
  addHref: string;
  onOpen: (templateId: string) => void;
  onEdit: (templateId: string) => void;
};

function usedWords(used: number): string {
  if (used === 0) return "Not yet";
  return used === 1 ? "1 time" : `${used} times`;
}

export function TemplateList({ templates, openId, addHref, onOpen, onEdit }: TemplateListProps) {
  const columns: Column<Template>[] = [
    {
      heading: "Template",
      cell: (item) => (
        <button
          type="button"
          className={styles.name}
          aria-pressed={item.id === openId}
          onClick={() => onOpen(item.id)}
        >
          {item.name}
        </button>
      ),
    },
    { heading: "Must have", cell: (item) => item.must_have.join(", ") },
    { heading: "Used", cell: (item) => usedWords(item.used) },
    {
      heading: "Actions",
      isHeadingHidden: true,
      cell: (item) => (
        <span className={styles.pairOfButtons}>
          <ButtonLink href={addHref} size="small" aria-label={`Use ${item.name}`}>
            Use
          </ButtonLink>
          <Button size="small" aria-label={`Edit ${item.name}`} onClick={() => onEdit(item.id)}>
            Edit
          </Button>
        </span>
      ),
    },
  ];
  return (
    <Section title="Templates" isTitleHidden>
      {templates.length === 0 && <Note>There is no template yet. Make one, or bring them in.</Note>}
      {templates.length > 0 && (
        <DataTable
          label="Templates"
          items={templates}
          columns={columns}
          keyOf={(item) => item.id}
        />
      )}
      <p className={styles.small}>
        An artifact with a missing part is saved, and the missing part is shown. It is never filled
        with a guess.
      </p>
    </Section>
  );
}

type GuidelineListProps = {
  guidelines: Guideline[];
  onEdit: (guidelineId: string) => void;
  onNew: () => void;
};

export function GuidelineList({ guidelines, onEdit, onNew }: GuidelineListProps) {
  const columns: Column<Guideline>[] = [
    { heading: "Guideline", cell: (item) => <b>{item.name}</b> },
    { heading: "Says", cell: (item) => item.text },
    { heading: "Agents get it when", cell: (item) => item.given_when },
    {
      heading: "Actions",
      isHeadingHidden: true,
      cell: (item) => (
        <Button size="small" aria-label={`Edit ${item.name}`} onClick={() => onEdit(item.id)}>
          Edit
        </Button>
      ),
    },
  ];
  return (
    <Section title="Guidelines" isTitleHidden>
      {guidelines.length === 0 && <Note>There is no guideline yet.</Note>}
      {guidelines.length > 0 && (
        <DataTable
          label="Guidelines"
          items={guidelines}
          columns={columns}
          keyOf={(item) => item.id}
        />
      )}
      <Button size="small" onClick={onNew}>
        <Icon name="plus" size={15} />
        Write a guideline
      </Button>
      <div className={styles.note}>
        <div>
          <b className={screen.track}>
            <Icon name="bulb" size={14} />
            Keep guidelines short
          </b>
          <span>
            Write only what an agent cannot find in the code. Long lists cost more and do not give
            better work.
          </span>
        </div>
      </div>
    </Section>
  );
}
