/** What an import would do, shown before anything is saved. */

export type Found = "new" | "changed" | "already_here" | "duplicate" | "problem";

export const FOUND_WORDS: Record<Found, { word: string; count: string }> = {
  new: { word: "New", count: "new" },
  changed: { word: "Changed", count: "changed" },
  already_here: { word: "Already here", count: "already here" },
  duplicate: { word: "Possible duplicate", count: "possible duplicates" },
  problem: { word: "Problem", count: "problems" },
};

export type Choice = "add" | "update" | "keep" | "skip";

export type ImportItem = {
  id: string;
  title: string;
  detail: string;
  found: Found;
  /** What differs, or what is wrong, with the line of the file. */
  note: string | null;
  compare_href: string | null;
};

export type ImportPreview = {
  items: ImportItem[];
  counts: Record<Found, number>;
};

export type Source = "zotero" | "github" | "file" | "ris" | "bibtex" | "free_app";

/** What can be chosen for an item. The first choice is the safe one, taken unless changed. */
export function choicesFor(found: Found): [Choice, string][] {
  if (found === "new")
    return [
      ["add", "Add"],
      ["skip", "Skip"],
    ];
  if (found === "changed")
    return [
      ["keep", "Keep mine"],
      ["update", "Update mine"],
    ];
  if (found === "duplicate")
    return [
      ["skip", "Skip"],
      ["add", "Add anyway"],
    ];
  return [];
}

export function choiceOf(item: ImportItem, chosen: Record<string, Choice>): Choice {
  return chosen[item.id] ?? choicesFor(item.found)[0]?.[0] ?? "skip";
}

/** How many items would be saved with these choices. */
export function savedCount(preview: ImportPreview, chosen: Record<string, Choice>): number {
  const changed = preview.items.reduce((total, item) => {
    const wasSaved = ["add", "update"].includes(choiceOf(item, {}));
    const isSaved = ["add", "update"].includes(choiceOf(item, chosen));
    return total + Number(isSaved) - Number(wasSaved);
  }, 0);
  return preview.counts.new + changed;
}
