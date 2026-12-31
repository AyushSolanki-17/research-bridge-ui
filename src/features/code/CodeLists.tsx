import Link from "next/link";
import { Note } from "@/components/ui/Messages";
import { Section } from "@/components/ui/Page";
import { Row, Rows } from "@/components/ui/Rows";
import screen from "@/components/ui/screen.module.css";
import { Tag } from "@/components/ui/Tag";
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
