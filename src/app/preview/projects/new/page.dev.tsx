"use client";

import { useState } from "react";
import { FAILED } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { Note } from "@/components/ui/Messages";
import { NewProjectFormView } from "@/features/projects/NewProjectFormView";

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
