import Link from "next/link";
import { Note } from "@/components/ui/Messages";
import { Section } from "@/components/ui/Page";
import { KeyFacts, Row, Rows } from "@/components/ui/Rows";
import screen from "@/components/ui/screen.module.css";
import { Tag } from "@/components/ui/Tag";
import { countsOf, type SprintDetail } from "./plan";

export function SprintDetailSide({ sprint }: { sprint: SprintDetail }) {
  return (
    <>
      <Section title="Counts">
        <ul className={`${screen.counts} ${screen.compact}`}>
          {countsOf(sprint.tickets).map(({ label, count }) => (
            <li key={label}>
              <b>{count}</b>
              {label}
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Parts and branches">
        {sprint.parts.length === 0 && <Note>The parts are set when the sprint starts.</Note>}
        {sprint.parts.length > 0 && (
          <KeyFacts
            facts={sprint.parts.map((part) => ({
              name: part.name,
              value: <code>{part.branch}</code>,
            }))}
          />
        )}
      </Section>
      <Section title="Pull requests">
        <Rows>
          {sprint.pulls.map((pull) => (
            <Row
              key={`${pull.repository} ${pull.label}`}
              title={
                pull.href ? (
                  <Link href={pull.href}>{`${pull.repository} · ${pull.label}`}</Link>
                ) : (
                  pull.repository
                )
              }
              detail={pull.detail}
              end={pull.state && <Tag>{pull.state === "open" ? "Open" : "Merged"}</Tag>}
            />
          ))}
        </Rows>
        <p>One for each repository in each part of this sprint.</p>
      </Section>
      <Section title="Needs and frees">
        <KeyFacts
          facts={[
            { name: "Needs", value: sprint.needs.join(", ") || "Nothing" },
            { name: "Frees", value: sprint.frees.join(", ") || "Nothing" },
          ]}
        />
      </Section>
    </>
  );
}
