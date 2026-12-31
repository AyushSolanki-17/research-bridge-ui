/** Every rule of the folders and files. The reasons are in `docs/architecture.md`. */

import { featureOf, isForTesting, type SourceFile } from "./sourceFiles";

export type Problem = { rule: string; path: string };
type Rule = {
  name: string;
  /** How to repair it. */
  repair: string;
  /** How many times the file breaks the rule. */
  count: (file: SourceFile) => number;
};

const LAYERS = ["core", "components", "features", "shell", "app"];
const MOST_LINES = 300;

const layerOf = (path: string) => LAYERS.indexOf(path.split("/")[1] ?? "");
const isInFeature = (file: SourceFile) => featureOf(file.path) !== "";
const isInData = (path: string) => /^src\/features\/[^/]+\/data\//.test(path);
const isServerCode = (path: string) => path.startsWith("src/server/");
const isStyle = (path: string) => path.endsWith(".css");
const matches = (file: SourceFile, pattern: RegExp) => [...file.text.matchAll(pattern)].length;

function importsUpwards(file: SourceFile): number {
  const own = layerOf(file.path);
  return own === -1 ? 0 : file.imports.filter((target) => layerOf(target) > own).length;
}

function reachesInside(file: SourceFile): number {
  if (file.path.startsWith("src/app/")) return 0;
  return file.imports.filter((target) => {
    const feature = featureOf(target);
    return feature && feature !== featureOf(file.path) && target !== `src/features/${feature}`;
  }).length;
}

function loadsInAView(file: SourceFile): number {
  const isPage = /Page\.tsx$/.test(file.path);
  if (!isInFeature(file) || !file.path.endsWith(".tsx") || isPage) return 0;
  return file.imports.filter((target) => /\/data\/(api|queries)$/.test(target)).length;
}

function dataShowsScreens(file: SourceFile): number {
  if (!isInData(file.path)) return 0;
  return file.imports.filter(
    (target) =>
      isStyle(target) || target.startsWith("src/components/") || target.startsWith("src/shell/"),
  ).length;
}

export const RULES: Rule[] = [
  {
    name: "imports-go-down",
    repair: "Import only from lower layers: app, shell, features, components, core.",
    count: importsUpwards,
  },
  {
    name: "feature-door",
    repair: "Import another feature through its index.ts, and add there what you need.",
    count: reachesInside,
  },
  {
    name: "view-loads-nothing",
    repair: "Call queries in the Page, and give the View `data` and `on…` functions.",
    count: loadsInAView,
  },
  {
    name: "data-shows-nothing",
    repair: "Keep components and styles out of data/.",
    count: dataShowsScreens,
  },
  {
    name: "server-stays-apart",
    repair: "Only src/app/api and src/proxy.ts may import from src/server.",
    count: (file) =>
      isServerCode(file.path) || /^src\/(app\/api\/|proxy\.ts)/.test(file.path)
        ? 0
        : file.imports.filter(isServerCode).length,
  },
  {
    name: "one-way-to-the-server",
    repair: "Use request() from core/api in the feature's data/api.ts.",
    count: (file) =>
      isServerCode(file.path) || file.path === "src/core/api/request.ts"
        ? 0
        : matches(file, /(?<![\w.])fetch\(/g),
  },
  {
    name: "no-own-error-handling",
    repair: "Use useSaveForm in forms and a query hook with errorTitle for quick actions.",
    count: (file) =>
      isInFeature(file) && !isInData(file.path) ? matches(file, /\bcatch\b\s*[({]/g) : 0,
  },
  {
    name: "shared-parts",
    repair: "Use the part from src/components, such as Button, TextField, DataTable or Dialog.",
    count: (file) =>
      isInFeature(file) ? matches(file, /<(button|input|select|textarea|table|dialog)\b/g) : 0,
  },
  {
    name: "no-loop-in-a-loop",
    repair: "Build a Map or Set once before the loop. Lists grow.",
    count: (file) =>
      isInFeature(file)
        ? matches(
            file,
            /\.(map|filter|flatMap|forEach)\(\([^()]*\) =>[^;{)]*?\w+\.(find|findIndex|indexOf|filter)\(/g,
          )
        : 0,
  },
  {
    name: "file-length",
    repair: `Split the file by what it does. The most is ${MOST_LINES} lines.`,
    count: (file) =>
      isStyle(file.path) ||
      file.path.endsWith("/Icon.tsx") ||
      file.text.split("\n").length <= MOST_LINES + 1
        ? 0
        : 1,
  },
  {
    name: "colours-from-the-theme",
    repair: "Use a colour from styles/themes.css, so that every theme works.",
    count: (file) =>
      isStyle(file.path) && !file.path.endsWith("/themes.css")
        ? matches(file, /#[0-9a-f]{3,8}\b|\b(rgb|hsl)a?\(/gi)
        : 0,
  },
  {
    name: "clear-names",
    repair: "Name the file after what it does, not utils, helpers, common or misc.",
    count: (file) => (/\/(utils?|helpers?|common|misc)\b/i.test(file.path) ? 1 : 0),
  },
  {
    name: "no-raw-html",
    repair: "Let React write the text. Raw HTML can run foreign code.",
    count: (file) =>
      file.path === "src/app/layout.tsx"
        ? 0
        : matches(file, /dangerouslySetInnerHTML|\.innerHTML/g),
  },
  {
    name: "settings-in-one-place",
    repair: "Read settings from src/server/env.ts.",
    count: (file) =>
      /^src\/(server\/env|proxy)\.ts$/.test(file.path) ? 0 : matches(file, /process\.env/g),
  },
];

/** Every problem, once for each time it occurs. */
export function findProblems(files: SourceFile[]): Problem[] {
  return files
    .filter((file) => !isForTesting(file))
    .flatMap((file) =>
      RULES.flatMap(({ name, count }) =>
        Array.from({ length: count(file) }, () => ({ rule: name, path: file.path })),
      ),
    );
}

/** Features that need each other, such as "epics → tickets → epics". They are really one feature. */
export function findFeatureCircles(files: SourceFile[]): string[] {
  const needs = new Map<string, Set<string>>();
  for (const file of files) {
    const own = featureOf(file.path);
    if (!own || isForTesting(file)) continue;
    const others = file.imports.map(featureOf).filter((other) => other && other !== own);
    needs.set(own, new Set([...(needs.get(own) ?? []), ...others]));
  }
  const circles: string[] = [];
  const finished = new Set<string>();
  function visit(feature: string, trail: string[]) {
    const start = trail.indexOf(feature);
    if (start !== -1) circles.push([...trail.slice(start), feature].join(" → "));
    if (start !== -1 || finished.has(feature)) return;
    for (const other of needs.get(feature) ?? []) visit(other, [...trail, feature]);
    finished.add(feature);
  }
  for (const feature of needs.keys()) visit(feature, []);
  return circles;
}
