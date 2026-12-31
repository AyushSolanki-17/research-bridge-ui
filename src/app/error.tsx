"use client";

import { Button } from "@/components/actions/Button";
import { PageProblem } from "@/components/feedback/PageProblem";

/** Shown when one page crashes. The menu around it keeps working. */
export default function PageCrash({ retry }: { error: unknown; retry: () => void }) {
  return (
    <PageProblem
      title="This page stopped working"
      actions={
        <Button variant="primary" onClick={retry}>
          Try again
        </Button>
      }
    >
      <p>
        The fault is in our app. Saved work is safe. Text that you had not saved on this page may be
        lost.
      </p>
    </PageProblem>
  );
}
