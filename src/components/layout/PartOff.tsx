import { ButtonLink } from "@/components/actions/Button";
import { EmptyState } from "@/components/feedback/EmptyState";
import { PageHeader } from "@/components/layout/Page";

type PartOffProps = {
  title: string;
  description: string;
  settingsHref: string;
};

/** Shown when a person opens a screen belonging to a project part that is turned off. */
export function PartOff({ title, description, settingsHref }: PartOffProps) {
  return (
    <>
      <PageHeader title={title} />
      <EmptyState
        title={`${title} is turned off for this project`}
        action={<ButtonLink href={settingsHref}>Open project settings</ButtonLink>}
      >
        {description} Turn this part on in Project settings. Nothing was deleted.
      </EmptyState>
    </>
  );
}
