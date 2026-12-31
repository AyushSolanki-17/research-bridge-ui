"use client";

import Link from "next/link";
import { Button, ButtonLink } from "@/components/actions/Button";
import { Menu, type MenuItem } from "@/components/actions/Menu";
import { type Column, DataTable } from "@/components/data/DataTable";
import { Tag } from "@/components/data/Tag";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { ButtonRow } from "@/components/layout/Bars";
import { PageHeader, Section } from "@/components/layout/Page";
import { Tabs } from "@/components/layout/Tabs";
import type { Loaded } from "@/core/api/loaded";
import { formatDay } from "@/core/dates";
import {
  KIND_NAMES,
  type ListedProject,
  type ProjectList,
  type ProjectListState,
  type QuietProject,
} from "../data/project";
import styles from "../projects.module.css";

export type ProjectListActions = {
  onArchive: (id: string) => void;
  onUnarchive: (id: string) => void;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
  onContinue: (id: string) => void;
  onLeaveQuiet: (id: string) => void;
};

type ProjectListViewProps = ProjectListActions & { data: Loaded<ProjectList> };

const STATE_TABS: { state: ProjectListState; label: string }[] = [
  { state: "active", label: "Active" },
  { state: "archived", label: "Archived" },
  { state: "deleted", label: "Deleted" },
];

/** Every project, split into active, archived and deleted. */
export function ProjectListView({ data, ...actions }: ProjectListViewProps) {
  return (
    <>
      <PageHeader
        title="Projects"
        actions={
          <ButtonLink variant="primary" href="/projects/new">
            New project
          </ButtonLink>
        }
      />
      <LoadedView data={data} label="Loading projects…">
        {(list) => <ProjectTabs list={list} actions={actions} />}
      </LoadedView>
    </>
  );
}

function ProjectTabs({ list, actions }: { list: ProjectList; actions: ProjectListActions }) {
  if (list.projects.length === 0) {
    return (
      <EmptyState
        title="There are no projects yet"
        action={<ButtonLink href="/projects/new">New project</ButtonLink>}
      >
        Start one with a name and the goal you want to reach.
      </EmptyState>
    );
  }
  return (
    <>
      <Tabs
        label="Projects by state"
        tabs={STATE_TABS.map(({ state, label }) => {
          const projects = list.projects.filter((project) => project.state === state);
          return {
            id: state,
            label,
            count: projects.length,
            content: <ProjectTable projects={projects} label={label} actions={actions} />,
          };
        })}
      />
      {list.quiet && <QuietNote quiet={list.quiet} actions={actions} />}
    </>
  );
}

function menuOf(project: ListedProject, actions: ProjectListActions): MenuItem[] {
  const remove = { label: "Delete", onChoose: () => actions.onDelete(project.id) };
  if (project.state === "active") {
    return [{ label: "Archive", onChoose: () => actions.onArchive(project.id) }, remove];
  }
  if (project.state === "archived") {
    return [{ label: "Bring back", onChoose: () => actions.onUnarchive(project.id) }, remove];
  }
  return [{ label: "Restore", onChoose: () => actions.onRestore(project.id) }];
}

function columnsOf(actions: ProjectListActions): Column<ListedProject>[] {
  return [
    { heading: "Project", cell: (project) => <ProjectName project={project} /> },
    { heading: "Type", cell: (project) => KIND_NAMES[project.kind] },
    { heading: "Goal", cell: (project) => <span className={styles.goal}>{project.goal}</span> },
    { heading: "Next deadline", cell: (project) => <NextDeadline project={project} /> },
    { heading: "Waiting for me", cell: (project) => <WaitingCount project={project} /> },
    {
      heading: "Actions",
      cell: (project) => (
        <Menu
          label="More"
          name={`More for ${project.short_name}`}
          items={menuOf(project, actions)}
        />
      ),
    },
  ];
}

type ProjectTableProps = {
  projects: ListedProject[];
  label: string;
  actions: ProjectListActions;
};

function ProjectTable({ projects, label, actions }: ProjectTableProps) {
  if (projects.length === 0) return <EmptyState title={`No ${label.toLowerCase()} projects`} />;
  return (
    <DataTable
      label={`${label} projects`}
      items={projects}
      keyOf={(project) => project.id}
      columns={columnsOf(actions)}
    />
  );
}

function ProjectName({ project }: { project: ListedProject }) {
  return (
    <>
      <Link href={`/projects/${project.id}`} className={styles.name}>
        {project.name}
      </Link>
      <span className={styles.quiet}>{project.short_name}</span>
    </>
  );
}

function NextDeadline({ project }: { project: ListedProject }) {
  const deadline = project.next_deadline;
  if (!deadline?.due_on) return <>No deadline</>;
  return (
    <>
      {deadline.name}
      <span className={styles.quiet}>{formatDay(deadline.due_on)}</span>
    </>
  );
}

function WaitingCount({ project }: { project: ListedProject }) {
  return (
    <>
      <strong>{project.waiting_count}</strong>
      {project.stalled_since && (
        <span className={styles.quiet}>
          <Tag tone="orange" icon="clock">
            Stalled: nothing since {project.stalled_since}
          </Tag>
        </span>
      )}
    </>
  );
}

function QuietNote({ quiet, actions }: { quiet: QuietProject; actions: ProjectListActions }) {
  return (
    <Section title={`${quiet.name} has been quiet for ${quiet.days} days`}>
      <p>Its last open item is “{quiet.last_open_item}”.</p>
      <ButtonRow>
        <Button size="small" onClick={() => actions.onContinue(quiet.id)}>
          Continue
        </Button>
        <Button size="small" onClick={() => actions.onArchive(quiet.id)}>
          Archive it
        </Button>
        <Button size="small" onClick={() => actions.onLeaveQuiet(quiet.id)}>
          Leave it
        </Button>
      </ButtonRow>
    </Section>
  );
}
