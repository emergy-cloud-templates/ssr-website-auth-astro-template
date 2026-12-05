/**
 * DESIGN.md (repo root) mirrors the CSS that wins at runtime: components/ui/theme.css (the ui-primitives contract),
 * then styles/global.css, which imports it and wins on duplicates. A colour changed on one side only, a DESIGN.md
 * colour with no CSS token, or a contract colour missing from DESIGN.md, fails here (dvk-common
 * knowledge/conventions/design-md.md; helper copied from skills/write-design-md). A project made from the template
 * restyles theme.css, then refreshes DESIGN.md until this passes.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { colorDrift, cssColors } from "./design-drift.mjs";

const read = (f: string) => readFileSync(fileURLToPath(new URL(f, import.meta.url)), "utf8");
const design = read("../../../DESIGN.md");
const themeCss = read("../../src/components/ui/theme.css");
const globalCss = read("../../src/styles/global.css");

describe("DESIGN.md", () => {
  it("colours equal the CSS values that win", () => {
    // Every contract colour of theme.css, minus the 1.x alias, so a new contract colour fails until DESIGN.md names it.
    const required = [...cssColors([themeCss]).keys()].filter((n) => n !== "surface-white");
    const problems = colorDrift({
      design,
      css: [themeCss, globalCss], // import order: global.css imports theme.css first, so global.css wins
      looks: {},
      designOnly: {},
      required,
    });
    expect(problems).toEqual([]);
  });
});
