"use client";

import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { ErrorMessage, Loading, Note } from "@/components/feedback/Messages";
import { PageHeader } from "@/components/layout/Page";
import { useLoaded } from "@/core/api/useLoaded";
import { Deadline } from "../Deadline";
import { fetchProjects } from "../data/api";
import { KIND_NAMES, type Project } from "../data/project";
import styles from "../projects.module.css";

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
