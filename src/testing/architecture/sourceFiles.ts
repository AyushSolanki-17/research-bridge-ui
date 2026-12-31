import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export type SourceFile = {
  /** Such as `src/features/tickets/board/BoardView.tsx`. */
  path: string;
  text: string;
  /** The files of this app that it imports, as paths. */
  imports: string[];
};

const IMPORT = /(?:from|import)\s*\(?\s*"([^"]+)"/g;

export function sourceFile(filePath: string, text: string): SourceFile {
  const imports = [...text.matchAll(IMPORT)]
    .map((match) => match[1] ?? "")
    .filter((target) => target.startsWith("@/") || target.startsWith("."))
    .map((target) =>
      target.startsWith("@/")
        ? `src/${target.slice(2)}`
        : path.posix.join(path.posix.dirname(filePath), target),
    );
  return { path: filePath, text, imports };
}

export function readSource(): SourceFile[] {
  return readdirSync("src", { recursive: true, encoding: "utf8" })
    .map((name) => `src/${name.split(path.sep).join("/")}`)
    .filter((name) => /\.(ts|tsx|css)$/.test(name))
    .sort()
    .map((name) => sourceFile(name, readFileSync(name, "utf8")));
}

/** Made-up data and tests may take shortcuts that the app may not. */
export const isForTesting = ({ path: name }: SourceFile) =>
  /\.test\.tsx?$|\/samples\.ts$|^src\/testing\/|^src\/(app|shell)\/preview\//.test(name);

/** The feature a path belongs to, such as `tickets`, or an empty string. */
export const featureOf = (name: string) => /^src\/features\/([^/]+)/.exec(name)?.[1] ?? "";
