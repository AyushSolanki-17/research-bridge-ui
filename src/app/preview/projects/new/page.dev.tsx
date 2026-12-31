"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { NewProjectFormView } from "@/features/projects/new/NewProjectFormView";

export default function NewProjectPreview() {
  const [created, setCreated] = useState("");
  return (
    <>
      <Variants
        variants={{
          Both: <NewProjectFormView onCreate={(draft) => setCreated(JSON.stringify(draft))} />,
          Engineering: <NewProjectFormView initialKind="engineering" onCreate={() => undefined} />,
          Research: <NewProjectFormView initialKind="research" onCreate={() => undefined} />,
          Saving: <NewProjectFormView isSaving onCreate={() => undefined} />,
          Error: <NewProjectFormView error={FAILED.error} onCreate={() => undefined} />,
        }}
      />
      {created && <Note>Created: {created}</Note>}
    </>
  );
}
