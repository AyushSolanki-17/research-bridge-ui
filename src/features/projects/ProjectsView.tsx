"use client";

import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { ErrorMessage, Loading, Note } from "@/components/ui/Messages";
import { PageHeader } from "@/components/ui/Page";
import { Row, Rows } from "@/components/ui/Rows";
import { Tag } from "@/components/ui/Tag";
import { useLoaded } from "@/lib/useLoaded";
import { fetchProjects } from "./api";
import { Deadline } from "./Deadline";
import { KIND_NAMES, type Project } from "./project";
import styles from "./projects.module.css";

/** Every project, with its next deadline. */
export function ProjectsView() {
  const { state } = useLoaded(fetchProjects);
  if (state.status === "loading") return <Loading>Loading projects…</Loading>;
  if (state.status === "failed") return <ErrorMessage error={state.error} />;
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
      {state.value.length === 0 && (
        <Note>
          There are no projects yet. Start one with a name and the goal you want to reach.
        </Note>
      )}
      <div className={styles.list}>
        <Rows>
          {state.value.map((project) => (
            <ProjectRow key={project.id} project={project} />
          ))}
        </Rows>
      </div>
    </>
  );
}

function ProjectRow({ project }: { project: Project }) {
  const deadline = project.next_deadline;
  return (
    <Row
      title={<Link href={`/projects/${project.id}`}>{project.name}</Link>}
      detail={`${project.short_name} · ${project.goal}`}
      end={
        <>
          <Tag>{KIND_NAMES[project.kind]}</Tag>
          {deadline ? (
            <span>
              {deadline.name}, <Deadline milestone={deadline} />
            </span>
          ) : (
            <Tag>No deadline</Tag>
          )}
        </>
      }
    />
  );
}
