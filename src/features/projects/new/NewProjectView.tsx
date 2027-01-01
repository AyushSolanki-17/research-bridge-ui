import { ButtonLink } from "@/components/actions/Button";
import { TextField } from "@/components/forms/Form";
import { SaveForm } from "@/components/forms/SaveForm";
import { useSaveForm } from "@/components/forms/useSaveForm";
import { PageHeader, Section } from "@/components/layout/Page";
import { type NewProject, newProjectFormSchema, type ProjectKind } from "../data/project";
import { ProjectFields } from "../ProjectFields";

const EMPTY: NewProject = { name: "", goal: "", kind: "both", short_name: "" };

/** View: the form for a new project. */
export function NewProjectView({
  startKind = "both",
  onCreate,
}: {
  startKind?: ProjectKind;
  onCreate: (project: NewProject) => Promise<void>;
}) {
  const form = useSaveForm({
    schema: newProjectFormSchema,
    startValues: { ...EMPTY, kind: startKind },
    onSave: onCreate,
  });
  return (
    <>
      <PageHeader
        title="New project"
        crumbs={[{ label: "Projects", href: "/projects" }]}
        actions={<ButtonLink href="/projects">Cancel</ButtonLink>}
      />
      <Section title="About it">
        <SaveForm form={form} action="Create project" errorTitle="We could not create the project">
          <ProjectFields field={form.field} />
          <TextField
            label="Short name"
            hint="2 to 5 letters that start its ticket numbers, such as AB for AB-15. It cannot change."
            required
            maxLength={5}
            autoComplete="off"
            {...form.field("short_name")}
          />
        </SaveForm>
      </Section>
    </>
  );
}
