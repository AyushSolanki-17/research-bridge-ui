import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { findFeatureCircles, findProblems, RULES } from "./rules";
import { readSource, sourceFile } from "./sourceFiles";

const KNOWN = "src/testing/architecture/known-problems.txt";

/** Lines such as "3 shared-parts src/features/runs/ImportFile.tsx". */
function describeProblems(problems: ReturnType<typeof findProblems>): string[] {
  const counts = new Map<string, number>();
  for (const { rule, path } of problems) {
    const key = `${rule} ${path}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].map(([key, count]) => `${count} ${key}`).sort();
}

test("the code follows the architecture", () => {
  const found = describeProblems(findProblems(readSource()));
  const known = readFileSync(KNOWN, "utf8")
    .split("\n")
    .filter((line) => line && !line.startsWith("#"));
  const isKnown = new Set(known);
  const isFound = new Set(found);
  const repairs = new Map(RULES.map(({ name, repair }) => [name, repair]));

  const added = found
    .filter((line) => !isKnown.has(line))
    .map((line) => `${line}\n    ${repairs.get(line.split(" ")[1] ?? "")}`);
  const repaired = known.filter((line) => !isFound.has(line));

  expect(added, "Repair these. Do not add them to the known problems.").toEqual([]);
  expect(repaired, `These changed or are gone. Lower or remove their lines in ${KNOWN}.`).toEqual(
    [],
  );
});

test("no two features need each other", () => {
  expect(findFeatureCircles(readSource())).toEqual([]);
});

describe("the rules find", () => {
  const VIEW = "src/features/tickets/board/BoardView.tsx";
  test.each([
    ["imports-go-down", "src/core/dates.ts", 'import { x } from "@/features/tickets";'],
    ["feature-door", VIEW, 'import { x } from "@/features/projects/data/project";'],
    ["view-loads-nothing", VIEW, 'import { useTickets } from "../data/queries";'],
    ["data-shows-nothing", "src/features/a/data/a.ts", 'import s from "../a.module.css";'],
    ["server-stays-apart", VIEW, 'import { env } from "@/server/env";'],
    ["one-way-to-the-server", VIEW, 'await fetch("/api/home");'],
    ["no-own-error-handling", VIEW, "try { save(); } catch (error) { show(error); }"],
    ["shared-parts", VIEW, '<button type="button">Go</button>'],
    ["no-loop-in-a-loop", VIEW, "ids.map((id) => tickets.find((one) => one.id === id))"],
    ["file-length", VIEW, "\n".repeat(301)],
    ["colours-from-the-theme", "src/features/a/a.module.css", ".a { color: #fff; }"],
    ["clear-names", "src/core/utils.ts", ""],
    ["no-raw-html", VIEW, "<p dangerouslySetInnerHTML={{ __html: text }} />"],
    ["settings-in-one-place", VIEW, "process.env.API_URL"],
  ])("%s", (rule, path, text) => {
    expect(findProblems([sourceFile(path, text)])).toEqual([{ rule, path }]);
  });

  test("a circle of features", () => {
    const files = [
      sourceFile("src/features/a/a.ts", 'import "@/features/b";'),
      sourceFile("src/features/b/b.ts", 'import "@/features/a";'),
    ];
    expect(findFeatureCircles(files)).toEqual(["a → b → a"]);
  });
});
