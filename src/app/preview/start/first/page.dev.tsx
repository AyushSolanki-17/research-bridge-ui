"use client";

import { useState } from "react";
import type { ProjectKind } from "@/features/projects/data/project";
import { SAMPLE_OVERVIEWS } from "@/features/projects/data/samples";
import { NewProjectFormView } from "@/features/projects/new/NewProjectFormView";
import { OverviewView } from "@/features/projects/project/OverviewView";
import { StartView } from "@/features/start/StartView";
import styles from "@/shell/preview/Preview.module.css";
import { SampleMenu } from "@/shell/preview/SampleMenu";
import { Variants } from "@/shell/preview/Variants";

/** Choose a kind, create the project, and see only that kind's screens. */
function FirstStart() {
  const [kind, setKind] = useState<ProjectKind>();
  const [isCreated, setIsCreated] = useState(false);
  if (!kind) return <StartView onChoose={setKind} onOpenSample={() => setKind("both")} />;
  if (!isCreated) {
    return <NewProjectFormView initialKind={kind} onCreate={() => setIsCreated(true)} />;
  }
  return (
    <div className={styles.menus}>
      <SampleMenu kind={kind} />
      <div className={styles.screen}>
        <OverviewView data={{ status: "ready", value: SAMPLE_OVERVIEWS[kind] }} />
      </div>
    </div>
  );
}

export default function StartPreview() {
  return (
    <Variants
      variants={{
        Ready: <FirstStart />,
        "No sample": <StartView onChoose={() => undefined} />,
      }}
    />
  );
}
