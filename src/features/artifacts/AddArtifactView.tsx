"use client";

import { type FormEvent, useId, useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Split } from "@/components/layout/Page";
import { Tabs } from "@/components/layout/Tabs";
import type { Loaded } from "@/core/api/useLoaded";
import { AboutSide } from "./AboutSide";
import { AgentWay, GithubWay, LinkWay, UploadWay } from "./AddWays";
import type { AddData, NewArtifact, Refusal, Way } from "./add";
import styles from "./artifacts.module.css";
import { type Draft, readArtifact, startingDraft } from "./draft";

type AddArtifactViewProps = {
  data: Loaded<AddData>;
  listHref: string;
  onAdd: (artifact: NewArtifact) => void;
  /** Asks what is in a repository and folder. */
  onLook: (repository: string, path: string) => void;
  refusal?: Refusal | undefined;
};

/** Add something that an agent sends, that GitHub keeps, that is uploaded or that is linked. */
export function AddArtifactView({ data, listHref, ...rest }: AddArtifactViewProps) {
  const formId = useId();
  const [way, setWay] = useState<Way>("agent");
  return (
    <>
      <PageHeader
        title="Add an artifact"
        crumbs={[{ label: "Artifacts", href: listHref }, { label: "Add" }]}
        actions={
          <>
            <ButtonLink href={listHref}>Cancel</ButtonLink>
            {data.status === "ready" && (
              // An agent sends its own file, so there is nothing to add by hand there.
              <Button type="submit" form={formId} variant="primary" disabled={way === "agent"}>
                <Icon name="plus" size={15} />
                Add
              </Button>
            )}
          </>
        }
      />
      <LoadedView data={data} label="Loading…">
        {(value) => <AddForm id={formId} data={value} way={way} onWay={setWay} {...rest} />}
      </LoadedView>
    </>
  );
}

type AddFormProps = Pick<AddArtifactViewProps, "onAdd" | "onLook" | "refusal"> & {
  id: string;
  data: AddData;
  way: Way;
  onWay: (way: Way) => void;
};

const WAYS: Way[] = ["agent", "github", "upload", "link"];

function AddForm({ id, data, way, onWay, onAdd, onLook, refusal }: AddFormProps) {
  const [draft, setDraft] = useState(() => startingDraft(data));
  const [problem, setProblem] = useState("");
  const change = (part: Partial<Draft>) => {
    setDraft({ ...draft, ...part });
    setProblem("");
  };

  function add(event: FormEvent) {
    event.preventDefault();
    const artifact = readArtifact(way, draft);
    if (typeof artifact === "string") setProblem(artifact);
    else onAdd(artifact);
  }

  const parts = { data, draft, onChange: change, onLook };
  const tabs = [
    { id: "agent", label: "My agent sends it", content: <AgentWay {...parts} /> },
    { id: "github", label: "From GitHub", content: <GithubWay {...parts} /> },
    { id: "upload", label: "Upload a file", content: <UploadWay {...parts} /> },
    { id: "link", label: "A link", content: <LinkWay {...parts} /> },
  ];
  return (
    <Split aside={<AboutSide data={data} draft={draft} onChange={change} />}>
      {refusal && <RefusalNote refusal={refusal} />}
      <form id={id} onSubmit={add} noValidate>
        <Tabs
          label="How to add it"
          tabs={tabs}
          onChoose={(chosen) => {
            const found = WAYS.find((item) => item === chosen);
            if (found) onWay(found);
            setProblem("");
          }}
        />
        {problem && (
          <p role="alert" className={styles.problem}>
            {problem}
          </p>
        )}
      </form>
    </Split>
  );
}

function RefusalNote({ refusal }: { refusal: Refusal }) {
  return (
    <div role="alert" className={`${styles.note} ${styles.bad}`}>
      <Icon name="warning" size={16} />
      <div>
        <b>{`${refusal.file} was not saved`}</b>
        <span>
          {`Line ${refusal.line} holds what looks like ${refusal.secret_kind}. Take it out, then send the file again. If it was real, change it where it is used.`}
        </span>
      </div>
    </div>
  );
}
