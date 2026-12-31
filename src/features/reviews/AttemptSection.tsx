import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { DataTable } from "@/components/data/DataTable";
import { KeyFacts } from "@/components/data/Rows";
import { Tag, type Tone } from "@/components/data/Tag";
import { Section } from "@/components/layout/Page";
import { formatMoment } from "@/core/dates";
import { usageFacts } from "@/core/usage";
import { NotDone } from "./ReviewMain";
import { type Attempt, changedWords, checksHeadline, type ReviewPlaces } from "./reviews";
import styles from "./reviews.module.css";

export const ATTEMPT_WORDS: Record<Attempt["state"], [word: string, tone: Tone]> = {
  running: ["Running", "blue"],
  review: ["In review", "waiting"],
  approved: ["Approved", "green"],
  sent_back: ["Sent back", "orange"],
  stopped: ["Stopped", "red"],
};

function facts(attempt: Attempt) {
  const checks =
    attempt.checks.length === 0 ? "None reported" : checksHeadline(attempt.checks).text;
  return [
    { heading: "Agent", value: attempt.agent },
    { heading: "Model", value: attempt.model ?? "Not reported" },
    { heading: "Branch", value: <code>{attempt.branch}</code> },
    { heading: "Commits", value: String(attempt.commits.length) },
    { heading: "Checks", value: checks },
    ...usageFacts(attempt.usage).map(({ name, value }) => ({ heading: name, value })),
  ];
}

type AttemptSectionProps = { attempt: Attempt; number: number; places: ReviewPlaces };

export function AttemptSection({ attempt, number, places }: AttemptSectionProps) {
  const [word, tone] = ATTEMPT_WORDS[attempt.state];
  const title = `Try ${number} · ${formatMoment(attempt.started_at)}`;
  const columns = facts(attempt).map(({ heading, value }) => ({ heading, cell: () => value }));
  return (
    <Section
      title={title}
      actions={
        <span className={styles.by}>
          <Tag tone={tone}>{word}</Tag>
          {attempt.state === "stopped" && places.steps && (
            <ButtonLink href={places.steps} size="small">
              See steps
            </ButtonLink>
          )}
          {attempt.state === "review" && (
            <ButtonLink href={places.review} size="small" variant="primary">
              Review
            </ButtonLink>
          )}
        </span>
      }
    >
      <NotDone items={attempt.not_done} />
      <p className={styles.text}>{attempt.summary}</p>
      <DataTable
        label={`Facts of try ${number}`}
        items={[attempt]}
        columns={columns}
        keyOf={(item) => item.id}
      />
      <div className={styles.boxed}>
        <h3>Problems and files</h3>
        <KeyFacts
          facts={[
            { name: "Problems", value: attempt.problems.join(" ") || "None reported" },
            { name: "Files", value: changedWords(attempt.files) },
            {
              name: "Runs",
              value: <Links items={attempt.runs.map((run) => [run.name, run.href])} />,
            },
            {
              name: "Pull request",
              value: (
                <Links
                  items={attempt.pull_requests.map((item) => [
                    `#${item.number} ${item.title}`,
                    item.href,
                  ])}
                />
              ),
            },
            {
              name: "Commits",
              value: (
                <Links
                  items={attempt.commits.map((item) => [
                    `${item.sha.slice(0, 7)} ${item.message}`,
                    item.href,
                  ])}
                />
              ),
            },
            {
              name: "Artifacts",
              value: <Links items={attempt.artifacts.map((item) => [item.title, item.href])} />,
            },
          ]}
        />
      </div>
    </Section>
  );
}

function Links({ items }: { items: string[][] }) {
  if (items.length === 0) return "None";
  return (
    <ul className={styles.links}>
      {items.map(([label = "", href = ""]) => (
        <li key={href + label}>
          <Link href={href}>{label}</Link>
        </li>
      ))}
    </ul>
  );
}
