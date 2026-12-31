import { readdirSync } from "node:fs";
import { join } from "node:path";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants.js";
import { describe, expect, it } from "vitest";
import config from "../../../next.config";

const PREVIEWS = join(process.cwd(), "src/app/preview");

describe("preview pages", () => {
  it("are pages while developing", () => {
    expect(config(PHASE_DEVELOPMENT_SERVER).pageExtensions).toContain("dev.tsx");
  });

  it("are not part of a production build", () => {
    expect(config(PHASE_PRODUCTION_BUILD).pageExtensions).not.toContain("dev.tsx");
  });

  it("are all named so that a production build leaves them out", () => {
    const files = readdirSync(PREVIEWS, { recursive: true, encoding: "utf8" });
    const sources = files.filter((file) => /\.tsx?$/.test(file));
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.filter((file) => !file.endsWith("page.dev.tsx"))).toEqual([]);
  });
});
