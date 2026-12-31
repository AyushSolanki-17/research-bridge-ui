"use client";

import styles from "@/shell/preview/Preview.module.css";
import { SampleMenu } from "@/shell/preview/SampleMenu";
import { Variants } from "@/shell/preview/Variants";

export default function ProjectMenuPreview() {
  return (
    <Variants
      variants={{
        "All kinds": (
          <div className={styles.menus}>
            <SampleMenu kind="engineering" />
            <SampleMenu kind="research" />
            <SampleMenu kind="both" />
          </div>
        ),
        "Epics off": (
          <div className={styles.menus}>
            <SampleMenu kind="both" usesEpics={false} />
          </div>
        ),
      }}
    />
  );
}
