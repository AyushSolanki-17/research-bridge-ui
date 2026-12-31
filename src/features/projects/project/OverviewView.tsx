"use client";

import Link from "next/link";
import { Button } from "@/components/actions/Button";
import { Tag } from "@/components/data/Tag";
import { LoadedView } from "@/components/feedback/LoadedView";
import { PageHeader, Section, Split } from "@/components/layout/Page";
import { Chain } from "@/components/records/Chain";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/useLoaded";
import type { ProjectOverview } from "../data/overview";
import { KIND_NAMES } from "../data/project";
import styles from "../projects.module.css";
import { AgentList, ItemSection, SprintProgress, WaitingList } from "./OverviewSections";

type OverviewViewProps = {
  data: Loaded<ProjectOverview>;
  onReport?: () => void;
  onPlan?: () => void;
};

/** One project at a glance, in the form that its kind has. */
export function OverviewView({ data, onReport, onPlan }: OverviewViewProps) {
  return (
    <LoadedView data={data} label="Loading the project…">
      {(overview) => (
        <>
          <PageHeader
            title={overview.name}
            meta={<Tag tone="solid">{KIND_NAMES[overview.kind]}</Tag>}
            summary={overview.goal}
            actions={
              <>
                {onReport && <Button onClick={onReport}>Report</Button>}
                {onPlan && <Button onClick={onPlan}>Plan with AI</Button>}
              </>
            }
          />
          <Trace overview={overview} />
          <Stats overview={overview} />
          <Split aside={<Aside overview={overview} />}>
            <Main overview={overview} />
          </Split>
        </>
      )}
    </LoadedView>
  );
}

/** The research question and the chain from it, for a project that has both halves. */
function Trace({ overview }: { overview: ProjectOverview }) {
  const { question, chain, kind } = overview;
  if (kind !== "both" || !question) return null;
  return (
    <Section title="Research question" isTitleHidden>
      <p className={styles.question}>
        Research question
        <Link href={question.href}>{question.title}</Link>
        <StateTag kind="question" state={question.state} />
      </p>
      <Chain steps={chain} />
    </Section>
  );
}

function Stats({ overview }: { overview: ProjectOverview }) {
  return (
    <div className={styles.stats}>
      {overview.stats.map((stat) => (
        <p key={stat.label} className={styles.stat}>
          {stat.label}
          <strong>{stat.value}</strong>
          {stat.detail}
        </p>
      ))}
    </div>
  );
}

function Main({ overview }: { overview: ProjectOverview }) {
  const hasResearch = overview.kind !== "engineering";
  const hasEngineering = overview.kind !== "research";
  return (
    <>
      <WaitingList waiting={overview.waiting} />
      {hasEngineering && (
        <>
          <SprintProgress sprint={overview.sprint} />
          {overview.uses_epics && <ItemSection title="Epics" items={overview.epics} />}
          <ItemSection title="Code and pull requests" items={overview.code} />
        </>
      )}
      {hasResearch && (
        <>
          <ItemSection title="Open questions" items={overview.questions} />
          <ItemSection title="Experiments" items={overview.experiments} />
          <ItemSection title="Claims" items={overview.claims} />
          <ItemSection title="Paper plan" items={overview.paper_plan} />
        </>
      )}
    </>
  );
}

function Aside({ overview }: { overview: ProjectOverview }) {
  return (
    <>
      <ItemSection title="Recent decisions" items={overview.decisions} />
      {overview.kind !== "research" && <AgentList agents={overview.agents} />}
      {overview.kind !== "engineering" && <ItemSection title="Papers" items={overview.papers} />}
    </>
  );
}
