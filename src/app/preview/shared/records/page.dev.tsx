"use client";

import { useState } from "react";
import { DataTable } from "@/components/data/DataTable";
import { KeyFacts, Row, Rows } from "@/components/data/Rows";
import { PageHeader, Section } from "@/components/layout/Page";
import { SidePanel } from "@/components/layout/SidePanel";
import { PreviewPage, Sample } from "@/components/preview/Preview";
import { Chain, type Step } from "@/components/records/Chain";
import { LinkedRecords } from "@/components/records/LinkedRecords";
import { StateTag } from "@/components/records/StateTag";

const HERE = "/preview/shared/records";

const step = (kind: Step["kind"], title: string): Step => ({
  kind,
  record: { title, href: HERE },
});

const FULL: Step[] = [
  step("question", "Windowed attention above 16k"),
  step("decision", "Use the LongForm dataset"),
  step("ticket", "LDM-12"),
  step("agent_work", "2 tries"),
  step("experiment", "Window sizes"),
  step("run", "Run 7"),
  step("result", "Accuracy 80.1"),
  step("claim", "Halves memory"),
  step("section", "4 Results"),
];

const SHORT: Step[] = [
  step("question", "Windowed attention above 16k"),
  { kind: "decision" },
  step("ticket", "LDM-15"),
  { kind: "agent_work" },
];

export default function RecordsPreview() {
  const [added, setAdded] = useState(0);
  return (
    <PreviewPage title="Lists, links and the chain">
      <Sample title="Page header">
        <div>
          <PageHeader
            title="Run 7"
            crumbs={[{ label: "Projects", href: HERE }, { label: "Experiments" }]}
            meta={<StateTag kind="run" state="finished" />}
            summary="Window sizes · window 512"
          />
        </div>
      </Sample>
      <Sample title="Chain">
        <Chain steps={FULL} current="run" />
        <Chain steps={SHORT} current="ticket" />
      </Sample>
      <Sample title="Linked records">
        <LinkedRecords
          onAdd={() => setAdded(added + 1)}
          groups={[
            {
              kind: "Tickets",
              records: [
                {
                  id: "t1",
                  title: "LDM-11 Load the LongForm dataset",
                  href: HERE,
                  end: <StateTag kind="ticket" state="done" />,
                },
              ],
            },
            {
              kind: "Experiments",
              records: [{ id: "e1", title: "Window sizes", href: HERE, detail: "5 runs" }],
            },
          ]}
        />
        <LinkedRecords title="Used by" groups={[]} />
        <p>Pressed “Add a link” {added} times.</p>
      </Sample>
      <Sample title="Side panel">
        <div>
          <SidePanel label="Details">
            <Section title="To repeat it">
              <KeyFacts
                facts={[
                  { name: "Commit", value: <code>a41c9e2</code> },
                  { name: "Seed", value: 42 },
                  { name: "Cost", value: "Not known" },
                ]}
              />
            </Section>
          </SidePanel>
        </div>
      </Sample>
      <Sample title="Rows and table">
        <Rows>
          <Row
            title="results.json"
            detail="2 KB · sent by the script"
            end={<StateTag kind="test" state="passed" />}
          />
          <Row title={"An-unbroken-name-".repeat(8)} />
        </Rows>
        <DataTable
          label="Runs"
          items={[{ run: "Run 7", accuracy: "80.1", memory: "11.2 GB" }]}
          keyOf={(item) => item.run}
          columns={[
            { heading: "Run", cell: (item) => item.run },
            { heading: "Accuracy", cell: (item) => item.accuracy },
            { heading: "Memory", cell: (item) => item.memory },
          ]}
        />
      </Sample>
    </PreviewPage>
  );
}
