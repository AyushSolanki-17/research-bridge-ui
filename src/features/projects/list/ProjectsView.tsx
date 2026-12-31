import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { PageHeader } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import { Deadline } from "../Deadline";
import { KIND_NAMES, type Project } from "../data/project";
import styles from "../projects.module.css";

/** View: every project, with its next deadline. */
export function ProjectsView({ data }: { data: Loaded<Project[]> }) {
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
      <LoadedView
        data={data}
        label="Loading projects…"
        errorTitle="We could not load your projects"
      >
        {(projects) => <ProjectRows projects={projects} />}
      </LoadedView>
    </>
  );
}

function ProjectRows({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return (
      <Note>There are no projects yet. Start one with a name and the goal you want to reach.</Note>
    );
  }
  return (
    <div className={styles.list}>
      <Rows>
        {projects.map((project) => (
          <ProjectRow key={project.id} project={project} />
        ))}
      </Rows>
    </div>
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
