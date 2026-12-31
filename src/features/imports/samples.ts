/** A made-up import, for the preview page and tests. */

import type { ImportItem, ImportPreview } from "./imports";

function item(
  id: string,
  title: string,
  detail: string,
  found: ImportItem["found"],
  note: string | null = null,
): ImportItem {
  const compare_href = found === "duplicate" ? "/preview/imports/preview" : null;
  return { id, title, detail, found, note, compare_href };
}

export const SAMPLE_IMPORT: ImportPreview = {
  items: [
    item("1", "Budget the attention window", "Issue #41", "new"),
    item("2", "Load long documents", "Issue #12", "changed", "New title on GitHub"),
    item("3", "Memory limit in tests (draft)", "Row 9", "duplicate", "Like LDM-14"),
    item("4", "Add the LongForm loader", "Issue #7", "already_here"),
    item("5", "Untitled row", "Row 22", "problem", "Line 22: no title"),
  ],
  counts: { new: 198, changed: 6, already_here: 7, duplicate: 3, problem: 2 },
};
