import Link from "next/link";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { Note } from "@/components/feedback/Messages";
import { Section } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import type { Commit, Repository } from "./code";

/** Each commit with the runs that used it, so a result leads to its code and back. */
export function CommitList({ commits }: { commits: Commit[] }) {
  return (
    <Section title="Commits and their runs">
      {commits.length === 0 && <Note>No commit is linked to a ticket yet.</Note>}
      {commits.length > 0 && (
        <Rows>
          {commits.map((commit) => (
            <Row
              key={commit.sha}
              title={<Link href={commit.href}>{commit.message}</Link>}
              detail={
                <>
                  <code>{commit.sha.slice(0, 7)}</code> · {commit.repository}
                </>
              }
              end={
                <span className={screen.buttons}>
                  {commit.runs.length === 0 && <span className={screen.small}>No runs</span>}
                  {commit.runs.map((run) => (
                    <Link key={run.id} href={run.href}>
                      {run.name}
                    </Link>
                  ))}
                </span>
              }
            />
          ))}
        </Rows>
      )}
    </Section>
  );
}

export function RepositoryList({ repositories }: { repositories: Repository[] }) {
  return (
    <Section title="Repositories">
      {repositories.length === 0 && <Note>No repository is connected yet.</Note>}
      {repositories.length > 0 && (
        <Rows>
          {repositories.map((repository) => (
            <Row
              key={repository.id}
              title={<code>{repository.name}</code>}
              detail={repository.detail}
              end={<Tag>{repository.access === "write" ? "Read and write" : "Read only"}</Tag>}
            />
          ))}
        </Rows>
      )}
    </Section>
  );
}
