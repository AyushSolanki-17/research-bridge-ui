import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { KeyFacts, Row, Rows } from "@/components/data/Rows";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Section, Split } from "@/components/layout/Page";
import { Chain } from "@/components/records/Chain";
import type { Loaded } from "@/core/api/useLoaded";
import { KeySection } from "@/features/keys/KeySection";
import type { KeyRequest, NewKey } from "@/features/keys/keys";
import type { ImportProps } from "./ImportFile";
import { type NotebookHost, RecordTabs } from "./RecordTabs";
import type { RecordData } from "./record";
import styles from "./runs.module.css";

export type ArrivedRun = { number: number; href: string };

type RecordRunViewProps = ImportProps & {
  data: Loaded<RecordData>;
  /** The run that has sent its first number. */
  arrived?: ArrivedRun | undefined;
  newKey?: NewKey | undefined;
  keyError?: Error | undefined;
  cancelHref: string;
  changeHref: string;
  addressGuideHref: string;
  onMakeKey: (request: KeyRequest) => void;
  onRevokeKey: (id: string) => void;
  onGetNotebook: (host: NotebookHost) => void;
};

/** How to send a run from wherever it runs, with the key for it, and word when it arrives. */
export function RecordRunView(props: RecordRunViewProps) {
  const { data, arrived, cancelHref } = props;
  return (
    <>
      <PageHeader
        title="Record a run"
        summary={
          data.status === "ready" && (
            <span className={styles.wrap}>
              {data.value.title} · for {data.value.target}
            </span>
          )
        }
        actions={
          <>
            <ButtonLink href={cancelHref}>Cancel</ButtonLink>
            {arrived && (
              <ButtonLink href={arrived.href} variant="primary">
                See the run
              </ButtonLink>
            )}
          </>
        }
      />
      {data.status === "ready" && data.value.chain && (
        <Chain steps={data.value.chain} current="run" />
      )}
      <LoadedView data={data} label="Loading what to record…">
        {(record) => <RecordPage {...props} record={record} />}
      </LoadedView>
    </>
  );
}

function RecordPage({ record, ...props }: RecordRunViewProps & { record: RecordData }) {
  const { preview, importError, onPreviewFile, onImport, onImportTracker } = props;
  return (
    <>
      <div className={styles.intro}>
        <span className={styles.noteTitle}>
          <Icon name="flask" /> You run the script. We record it.
        </span>
        <span>
          Research Bridge does not start programs on your computer or in the cloud. A few lines in
          your script send the numbers here.
        </span>
      </div>
      <Split
        aside={
          <>
            <KeySection
              keys={record.keys}
              serverAddress={record.server_address}
              newKey={props.newKey}
              error={props.keyError}
              onMakeKey={props.onMakeKey}
              onRevokeKey={props.onRevokeKey}
            />
            <RunCard record={record} changeHref={props.changeHref} />
            <Arrival arrived={props.arrived} />
            <WhatIsSent />
          </>
        }
      >
        <RecordTabs
          data={record}
          addressGuideHref={props.addressGuideHref}
          onGetNotebook={props.onGetNotebook}
          importing={{ preview, importError, onPreviewFile, onImport, onImportTracker }}
        />
      </Split>
    </>
  );
}

function RunCard({ record, changeHref }: { record: RecordData; changeHref: string }) {
  const facts = [...record.card, { name: "Seed", value: record.seed ?? "Not set" }];
  return (
    <Section title="Run card">
      <div className={styles.wrap}>
        <KeyFacts facts={facts} />
      </div>
      <ButtonLink href={changeHref} size="small">
        <Icon name="penSquare" />
        Change
      </ButtonLink>
    </Section>
  );
}

function Arrival({ arrived }: { arrived: ArrivedRun | undefined }) {
  return (
    <Section title={arrived ? "The run arrived" : "Waiting for the first number"}>
      <p role="status">
        {arrived ? (
          <Link href={arrived.href}>Open run {arrived.number}</Link>
        ) : (
          "This page changes by itself when your script starts."
        )}
      </p>
    </Section>
  );
}

function WhatIsSent() {
  return (
    <Section title="What is sent">
      <Rows>
        <Row title="Settings, numbers, commit and package names" />
        <Row title="Answers for each test document" detail="Only if you add the last line" />
      </Rows>
      <p className={styles.muted}>Never your code, your data or the model.</p>
    </Section>
  );
}
