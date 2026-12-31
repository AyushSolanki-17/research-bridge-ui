"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Form, TextField } from "@/components/ui/Form";
import { ErrorMessage } from "@/components/ui/Messages";
import { PageHeader, Section } from "@/components/ui/Page";
import { useAction } from "@/lib/useAction";
import { createProject } from "./api";
import { ProjectFields, readProjectFields } from "./ProjectFields";

/** A form that creates a project and opens it. */
export function NewProjectView() {
  const router = useRouter();
  const { isBusy, error, run } = useAction();

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const shortName = String(form.get("short_name")).toUpperCase();
    run(async () => {
      const project = await createProject({ ...readProjectFields(form), short_name: shortName });
      router.push(`/projects/${project.id}`);
    });
  }

  return (
    <>
      <PageHeader title="New project" crumbs={[{ label: "Projects", href: "/projects" }]} />
      <Section title="About it">
        <Form onSubmit={create}>
          <ProjectFields />
          <TextField
            label="Short name"
            hint="2 to 5 letters that start its ticket numbers, such as AB for AB-15. It cannot change."
            name="short_name"
            required
            pattern="[A-Za-z]{2,5}"
            maxLength={5}
            title="2 to 5 letters"
            autoComplete="off"
          />
          {error && <ErrorMessage error={error} />}
          <div>
            <Button type="submit" variant="primary" disabled={isBusy}>
              Create project
            </Button>{" "}
            <ButtonLink href="/projects">Cancel</ButtonLink>
          </div>
        </Form>
      </Section>
    </>
  );
}
