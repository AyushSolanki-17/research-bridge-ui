"use client";

import { useMutation, useQueries, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Note } from "@/components/feedback/Messages";
import { SelectField } from "@/components/forms/Form";
import { Section } from "@/components/layout/Page";
import { recordAddress } from "@/core/recordAddress";
import { addProjectPaper, fetchProjectPapers, normalizeDoi } from "@/features/library";
import { projectKey, useProjects } from "@/features/projects";

/** On the explorer paper page: shows which projects already have this paper and lets you add it. */
export function AddToProjectSection({ doi }: { doi: string | null }) {
  const normalized = normalizeDoi(doi);
  const projects = useProjects();
  const queries = useQueryClient();
  const [selectedId, setSelectedId] = useState("");
  const projectList =
    projects.status === "ready"
      ? projects.value.filter((project) => project.parts.includes("research"))
      : [];

  const paperLists = useQueries({
    queries: projectList.map((project) => ({
      queryKey: [...projectKey(project.id), "papers"],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchProjectPapers(project.id, signal),
      enabled: Boolean(normalized),
    })),
  });

  const add = useMutation({
    mutationFn: (projectId: string) => addProjectPaper(projectId, { doi: normalized }),
    onSuccess: (_data, projectId) => {
      setSelectedId("");
      void queries.invalidateQueries({ queryKey: projectKey(projectId) });
    },
    meta: { errorTitle: "We could not add the paper to the project" },
  });

  if (!normalized) return null;

  const alreadyIn: { projectId: string; projectName: string; paperId: string }[] = [];
  const available: { id: string; name: string }[] = [];

  for (const [index, project] of projectList.entries()) {
    const result = paperLists[index];
    const match = result?.data?.find((item) => normalizeDoi(item.doi) === normalized);
    if (match) {
      alreadyIn.push({ projectId: project.id, projectName: project.name, paperId: match.id });
    } else if (result?.isSuccess) {
      available.push({ id: project.id, name: project.name });
    }
  }

  return (
    <Section title="In your projects">
      {alreadyIn.length === 0 ? (
        <Note>Not in any project yet.</Note>
      ) : (
        <Rows>
          {alreadyIn.map((item) => (
            <Row
              key={item.projectId}
              title={
                <Link href={recordAddress(item.projectId, "paper", item.paperId)}>
                  {item.projectName}
                </Link>
              }
            />
          ))}
        </Rows>
      )}
      {available.length > 0 && (
        <div>
          <SelectField
            label="Add to a project"
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            <option value="">Choose a project</option>
            {available.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </SelectField>
          <p>Adding sends this DOI to OpenAlex to store its facts in the project.</p>
          <Button
            variant="primary"
            disabled={!selectedId || add.isPending}
            onClick={() => {
              if (selectedId) add.mutate(selectedId);
            }}
          >
            {add.isPending ? "Adding…" : "Add to project"}
          </Button>
          {add.error instanceof Error && <ErrorPanel error={add.error} />}
        </div>
      )}
    </Section>
  );
}
