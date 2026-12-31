import Link from "next/link";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { Note } from "@/components/feedback/Messages";
import { PageHeader, Section } from "@/components/layout/Page";
import type { TodayData, TodayLine } from "../data/today";
import styles from "./today.module.css";

function Lines({ lines, whenEmpty }: { lines: TodayLine[]; whenEmpty: string }) {
  if (lines.length === 0) return <Note>{whenEmpty}</Note>;
  return (
    <Rows>
      {lines.map((line) => (
        <Row
          key={line.id}
          title={<Link href={line.href}>{line.title}</Link>}
          detail={line.detail}
          end={line.state && <Tag>{line.state}</Tag>}
        />
      ))}
    </Rows>
  );
}

export function TodayLists({ today }: { today: TodayData }) {
  return (
    <div className={styles.pair}>
      <Section title="Blocked" icon="octagonAlert">
        <Lines lines={today.blocked} whenEmpty="Nothing is blocked." />
      </Section>
      <Section title="Next in each project">
        <Lines lines={today.next} whenEmpty="No project has a next ticket." />
      </Section>
    </div>
  );
}

export function TodayAside({ today }: { today: TodayData }) {
  return (
    <>
      <Section title="Due and overdue" icon="calendarDays">
        <Lines lines={today.due} whenEmpty="No deadline is near." />
      </Section>
      <Section
        title="Running now"
        icon="loader"
        actions={
          <span className={styles.meta} aria-disabled="true" title="Not built yet">
            All
          </span>
        }
      >
        <Lines lines={today.running} whenEmpty="Nothing is running." />
      </Section>
      <Section title="Recent">
        {today.recent.length === 0 && <Note>You have not opened anything yet.</Note>}
        <ul className={styles.recent}>
          {today.recent.map((item) => (
            <li key={item.id}>
              <Link href={item.href}>{item.title}</Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

const KINDS = [
  ["Engineering", "Tickets, sprints and coding agents.", "Example: a lab website"],
  ["Research", "Papers, evidence, experiments and claims.", "Example: a literature review"],
  [
    "Research and Engineering",
    "Papers and code in one project, linked to each other.",
    "Example: test a method and publish it",
  ],
];

/** The first day: there is nothing to decide, only a project to start. */
export function Welcome({ name }: { name: string }) {
  return (
    <>
      <PageHeader title={`Welcome, ${name}`} summary="Nothing needs you yet." />
      <Section title="Start your first project">
        <p className={styles.meta}>
          Choose what you want to do. You can change it later, and nothing is lost.
        </p>
        <div className={styles.kinds}>
          {KINDS.map(([title = "", text, example]) => (
            <Link key={title} href="/projects/new" className={styles.kind}>
              <b>{title}</b>
              <span>{text}</span>
              <small>{example}</small>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
