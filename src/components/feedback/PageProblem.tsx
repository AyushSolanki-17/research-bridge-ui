import type { ReactNode } from "react";
import { ButtonLink } from "@/components/actions/Button";
import { PageHeader, Section } from "@/components/layout/Page";
import { describeError } from "@/core/errors/errorGuide";
import { ErrorDetails } from "./ErrorPanel";

export type WayOut = { label: string; href: string };

type PageProblemProps = {
  title: string;
  children: ReactNode;
  wayOut?: WayOut;
  actions?: ReactNode;
};

const HOME: WayOut = { label: "Go to home", href: "/" };

/** Fills the place of a whole page that cannot be shown. The menu around it stays. */
export function PageProblem({ title, children, wayOut = HOME, actions }: PageProblemProps) {
  return (
    <>
      <PageHeader title={title} />
      <Section title="What to do" isTitleHidden>
        <div role="alert">{children}</div>
        <div>
          {actions} <ButtonLink href={wayOut.href}>{wayOut.label}</ButtonLink>
        </div>
      </Section>
    </>
  );
}

/** The same, for a record that is missing or not allowed. */
export function PageError({ error, wayOut }: { error: Error; wayOut?: WayOut | undefined }) {
  const words = describeError(error);
  return (
    <PageProblem title={words.title} {...(wayOut && { wayOut })}>
      <p>{words.text}</p>
      {words.requestId && <ErrorDetails requestId={words.requestId} />}
    </PageProblem>
  );
}
