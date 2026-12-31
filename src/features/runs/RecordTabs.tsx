import Link from "next/link";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/actions/Button";
import { CopyBox } from "@/components/actions/CopyBox";
import { Row, Rows } from "@/components/data/Rows";
import { Icon } from "@/components/icons/Icon";
import { ButtonRow } from "@/components/layout/Bars";
import { Section } from "@/components/layout/Page";
import { Tabs } from "@/components/layout/Tabs";
import { isThisComputerOnly } from "@/features/keys";
import { ImportFile, type ImportProps } from "./ImportFile";
import { agentSentence, type RecordData, scriptLines } from "./record";
import styles from "./runs.module.css";

export type NotebookHost = "colab" | "kaggle";

type RecordTabsProps = {
  data: RecordData;
  /** Opens the guide to giving the server an address on the internet. */
  addressGuideHref: string;
  onGetNotebook: (host: NotebookHost) => void;
  importing: ImportProps;
};

/** The ways to send a run: a script, a notebook, an agent, or a file of results. */
export function RecordTabs({ data, ...rest }: RecordTabsProps) {
  const notebook = (host: NotebookHost) => <Notebook host={host} data={data} {...rest} />;
  return (
    <Tabs
      label="Where the run comes from"
      tabs={[
        { id: "script", label: "My script", content: <Script data={data} /> },
        { id: "colab", label: "Colab", content: notebook("colab") },
        { id: "kaggle", label: "Kaggle", content: notebook("kaggle") },
        { id: "agent", label: "My agent", content: <Agent target={data.target} /> },
        {
          id: "results",
          label: "I already have results",
          content: <Results importing={rest.importing} />,
        },
      ]}
    />
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Section title={title} isTitleHidden>
      {children}
    </Section>
  );
}

function Script({ data }: { data: RecordData }) {
  return (
    <Panel title="My script">
      <p>Add these lines. They work on a laptop, a lab server or a cloud machine.</p>
      <CopyBox label="Lines for your script" text={scriptLines(data.target, data.seed)} />
      <p className={styles.muted}>
        Training goes on if the network is down. The numbers wait on disk and are sent later.
      </p>
    </Panel>
  );
}

const NOTEBOOKS = {
  colab: {
    name: "Colab",
    secrets: "Colab’s Secrets",
    also: {
      title: "Colab chooses the graphics card",
      detail: "It can differ each time, so we save which one you got",
    },
  },
  kaggle: {
    name: "Kaggle",
    secrets: "Kaggle’s Secrets",
    also: {
      title: "Turn internet on for the notebook",
      detail: "Without it, bring in the run file afterwards",
    },
  },
};

type NotebookProps = Omit<RecordTabsProps, "data"> & { host: NotebookHost; data: RecordData };

function Notebook({ host, data, addressGuideHref, onGetNotebook, importing }: NotebookProps) {
  const { name, secrets, also } = NOTEBOOKS[host];
  return (
    <Panel title={name}>
      {isThisComputerOnly(data.server_address) && (
        <Unreachable name={name} addressGuideHref={addressGuideHref} importing={importing} />
      )}
      <p>
        We make a notebook with these lines, the settings and the seed. You press Run in {name}.
      </p>
      <Button onClick={() => onGetNotebook(host)}>
        <Icon name="download" />
        Get the notebook
      </Button>
      <Rows>
        <Row
          title={`Put the key in ${secrets}, not in the notebook`}
          detail="Anyone who sees the notebook could read it"
        />
        <Row title={also.title} detail={also.detail} />
      </Rows>
    </Panel>
  );
}

type UnreachableProps = { name: string; addressGuideHref: string; importing: ImportProps };

function Unreachable({ name, addressGuideHref, importing }: UnreachableProps) {
  const [isBringing, setIsBringing] = useState(false);
  return (
    <div className={styles.unreachable}>
      <p>
        <strong>{name} cannot reach localhost.</strong> There, localhost means its own computer, not
        yours. Choose one of two ways.
      </p>
      <ButtonRow>
        <Link href={addressGuideHref}>Set up an address</Link>
        <Button size="small" aria-expanded={isBringing} onClick={() => setIsBringing(!isBringing)}>
          Bring in a run file
        </Button>
      </ButtonRow>
      {isBringing && <ImportFile {...importing} />}
    </div>
  );
}

function Agent({ target }: { target: string }) {
  return (
    <Panel title="My agent">
      <p>Say this in any connected agent:</p>
      <CopyBox label="Sentence for your agent" text={agentSentence(target)} />
      <p className={styles.muted}>It uses the same lines and your own computer or cloud account.</p>
    </Panel>
  );
}

function Results({ importing }: { importing: ImportProps }) {
  return (
    <Panel title="I already have results">
      <p>Bring in a run file from a computer without a connection, or a results file.</p>
      <ImportFile {...importing} />
    </Panel>
  );
}
