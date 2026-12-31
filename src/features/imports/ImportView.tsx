"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { type Column, DataTable } from "@/components/data/DataTable";
import { Tag } from "@/components/data/Tag";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { SelectField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { FilterBar } from "@/components/layout/Bars";
import { PageHeader } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import type { Loaded } from "@/core/api/loaded";
import {
  type Choice,
  choiceOf,
  choicesFor,
  FOUND_WORDS,
  type ImportItem,
  type ImportPreview,
  type Source,
  savedCount,
} from "./imports";

type ImportViewProps = {
  data: Loaded<ImportPreview>;
  source: Source;
  cancelHref: string;
  onSource: (source: Source) => void;
  onImport: (choices: Record<string, Choice>) => void;
  /** Opens an item with a problem, to put it right. */
  onFix: (itemId: string) => void;
};

/** A preview of an import. Nothing is saved until the person confirms. */
export function ImportView({ data, ...rest }: ImportViewProps) {
  return (
    <LoadedView data={data} label="Reading what there is to import…">
      {(preview) => <Preview preview={preview} {...rest} />}
    </LoadedView>
  );
}

type PreviewProps = Omit<ImportViewProps, "data"> & { preview: ImportPreview };

const SOURCES: [Source, string][] = [
  ["zotero", "Zotero"],
  ["github", "GitHub Issues"],
  ["file", "Backlog file"],
  ["ris", "RIS"],
  ["bibtex", "BibTeX"],
  ["free_app", "Free app"],
];

function Preview({ preview, source, cancelHref, onSource, onImport, onFix }: PreviewProps) {
  const [chosen, setChosen] = useState<Record<string, Choice>>({});
  const count = savedCount(preview, chosen);
  const submit = () =>
    onImport(Object.fromEntries(preview.items.map((item) => [item.id, choiceOf(item, chosen)])));
  return (
    <>
      <PageHeader
        title="Import"
        summary="Nothing is saved until you confirm."
        actions={
          <>
            <ButtonLink href={cancelHref}>Cancel</ButtonLink>
            <Button variant="primary" disabled={count === 0} onClick={submit}>
              {`Import ${count} items`}
            </Button>
          </>
        }
      />
      <FilterBar>
        {SOURCES.map(([value, label]) => (
          <Button
            key={value}
            size="small"
            variant={source === value ? "primary" : "default"}
            aria-pressed={source === value}
            onClick={() => onSource(value)}
          >
            {label}
          </Button>
        ))}
      </FilterBar>
      <ul className={screen.counts}>
        {Object.entries(preview.counts).map(([found, number]) => (
          <li key={found}>
            <b>{number}</b>
            {Object.entries(FOUND_WORDS).find(([key]) => key === found)?.[1].count}
          </li>
        ))}
      </ul>
      {preview.items.length === 0 && <Note>There is nothing to import there.</Note>}
      {preview.items.length > 0 && (
        <DataTable
          label="What was found"
          items={preview.items}
          columns={columns(chosen, (id, choice) => setChosen({ ...chosen, [id]: choice }), onFix)}
          keyOf={(item) => item.id}
        />
      )}
      {preview.counts.problem > 0 && (
        <p className={screen.note}>
          Items with a problem are skipped. You can fix them and import again.
        </p>
      )}
    </>
  );
}

function columns(
  chosen: Record<string, Choice>,
  onChoose: (id: string, choice: Choice) => void,
  onFix: (id: string) => void,
): Column<ImportItem>[] {
  return [
    {
      heading: "Item",
      cell: (item) => (
        <span className={screen.stacked}>
          <b>{item.title}</b>
          <small>{item.detail}</small>
        </span>
      ),
    },
    {
      heading: "What we found",
      cell: (item) => (
        <span className={screen.stacked}>
          <Tag tone={item.found === "problem" || item.found === "duplicate" ? "orange" : "plain"}>
            {FOUND_WORDS[item.found].word}
          </Tag>
          {item.note && <small>{item.note}</small>}
        </span>
      ),
    },
    {
      heading: "What to do",
      cell: (item) => {
        const choices = choicesFor(item.found);
        if (choices.length === 0) {
          if (item.found !== "problem") return "Nothing to do";
          return <Problem item={item} onFix={onFix} onSkip={(id) => onChoose(id, "skip")} />;
        }
        return (
          <div className={`${screen.stacked} ${screen.quietLabel}`}>
            <SelectField
              label={`Do with ${item.title}`}
              value={choiceOf(item, chosen)}
              onChange={(event) => {
                const next = choices.find(([value]) => value === event.target.value);
                if (next) onChoose(item.id, next[0]);
              }}
            >
              {choices.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectField>
            {item.compare_href && (
              <ButtonLink href={item.compare_href} size="small">
                <Icon name="copy" size={14} />
                Compare the two
              </ButtonLink>
            )}
          </div>
        );
      },
    },
  ];
}

type ProblemProps = {
  item: ImportItem;
  onFix: (id: string) => void;
  onSkip: (id: string) => void;
};

/** An item that cannot be saved as it is. Skipped unless it is put right. */
function Problem({ item, onFix, onSkip }: ProblemProps) {
  return (
    <span className={screen.buttons}>
      <Button size="small" onClick={() => onFix(item.id)} aria-label={`Fix ${item.title}`}>
        Fix
      </Button>
      <Button size="small" onClick={() => onSkip(item.id)} aria-label={`Skip ${item.title}`}>
        Skip
      </Button>
    </span>
  );
}
