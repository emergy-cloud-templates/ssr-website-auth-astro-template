// Copied from dvk-common skills/write-design-md/design-drift.mjs @ e5c29eb
// DESIGN.md drift check: the colours of a product's DESIGN.md must equal the CSS values that win in its
// theme.css / global.css (knowledge/conventions/design-md.md). Reference code from dvk-common
// skills/write-design-md/: a product copies this file next to its drift test, with a first line
// `// Copied from dvk-common skills/write-design-md/design-drift.mjs @ <sha>` (drift-test.md has the wrappers).
// No dependencies, no YAML library: it reads only the flat front matter the convention allows.

/**
 * The entries of one top-level front matter group (`colors:`, `typography:`...): keys indented exactly two
 * spaces, raw values as written. Blank lines and whole-line `#` comments are skipped; a trailing ` # comment`
 * outside quotes is stripped. A value that STARTS with `#` is kept as is (YAML reads it as a comment, so
 * designColors() rejects it). Deeper lines (a nested group's children) are not entries.
 * @param {string} md
 * @param {string} group
 * @returns {Map<string, string>}
 */
export function frontMatterGroup(md, group) {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(String(md));
  const out = new Map();
  if (!fm) return out;
  let inside = false;
  for (const line of fm[1].split(/\r?\n/)) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    if (/^\S/.test(line)) {
      inside = new RegExp(`^${group}:\\s*(?:#.*)?$`).test(line);
      continue;
    }
    if (!inside) continue;
    const m = /^ {2}([A-Za-z0-9_.-]+):(.*)$/.exec(line);
    if (!m) continue;
    out.set(m[1], stripComment(m[2]).trim());
  }
  return out;
}

/** @param {string} value */
function stripComment(value) {
  const v = value.trim();
  if (v.startsWith("#")) return v;
  let quote = "";
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (quote) {
      if (c === quote) quote = "";
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === "#" && i > 0 && /\s/.test(value[i - 1])) return value.slice(0, i);
  }
  return value;
}

/** @param {string} v */
const unquote = (v) => v.replace(/^(["'])([\s\S]*)\1$/, "$2");

/**
 * The colours of a DESIGN.md, unquoted. Throws on a nested group (`  dark:` with no value) and on an unquoted
 * hex value (a YAML comment, so the CLI would read no colour at all).
 * @param {string} md
 * @returns {Map<string, string>}
 */
export function designColors(md) {
  const out = new Map();
  for (const [name, raw] of frontMatterGroup(md, "colors")) {
    if (raw === "")
      throw new Error(
        `colors.${name} has no value: nested groups are not allowed, use flat prefixed names (dark-canvas)`,
      );
    if (raw.startsWith("#"))
      throw new Error(`colors.${name}: quote hex values ("${raw}"), unquoted # starts a YAML comment`);
    out.set(name, unquote(raw));
  }
  return out;
}

/**
 * The `--color-<name>` declarations of some CSS files, read in order, the last one winning. Comments are ignored.
 * Default: blocks whose selector starts with `@theme` or is exactly `:root` or `html`, at any depth (inside
 * `@layer` too) but never inside `@media`. `selector`: only blocks with exactly that selector, outside `@media`.
 * `media`: any block inside an `@media` whose condition contains that text.
 * @param {string[]} texts
 * @param {{selector?: string, media?: string}} [opts]
 * @returns {Map<string, string>}
 */
export function cssDeclarations(texts, { selector, media } = {}) {
  const out = new Map();
  const norm = (/** @type {string} */ s) => s.replace(/\s+/g, " ").trim();
  for (const text of texts) {
    const css = String(text).replace(/\/\*[\s\S]*?\*\//g, " ");
    /** @type {string[]} */
    const stack = [];
    let start = 0;
    const declaration = (/** @type {string} */ chunk) => {
      const m = /^\s*--color-([a-z0-9-]+)\s*:\s*([\s\S]+?)\s*$/.exec(chunk);
      if (!m || !stack.length) return;
      const inner = stack[stack.length - 1];
      const inMedia = stack.some((p) => p.startsWith("@media"));
      let keep;
      if (media) keep = stack.some((p) => p.startsWith("@media") && p.includes(media));
      else if (selector) keep = !inMedia && inner === norm(selector);
      else keep = !inMedia && (inner.startsWith("@theme") || inner === ":root" || inner === "html");
      if (keep) out.set(m[1], m[2].replace(/\s*!important$/, ""));
    };
    for (let i = 0; i < css.length; i++) {
      const c = css[i];
      if (c === "{") {
        stack.push(norm(css.slice(start, i)));
        start = i + 1;
      } else if (c === "}") {
        declaration(css.slice(start, i));
        stack.pop();
        start = i + 1;
      } else if (c === ";") {
        declaration(css.slice(start, i));
        start = i + 1;
      }
    }
  }
  return out;
}

/**
 * Resolves `var(--color-x)` and `var(--color-x, fallback)` inside the values, recursively, with a cycle guard.
 * A reference to an unknown name without a fallback is kept as written.
 * @param {Map<string, string>} map
 * @returns {Map<string, string>}
 */
export function resolveVars(map) {
  /** @type {(value: string, seen: Set<string>) => string} */
  const resolve = (value, seen) => {
    let out = "";
    let i = 0;
    while (i < value.length) {
      const at = value.indexOf("var(", i);
      if (at < 0) {
        out += value.slice(i);
        break;
      }
      out += value.slice(i, at);
      let depth = 0;
      let end = at + 3;
      let comma = -1;
      for (; end < value.length; end++) {
        if (value[end] === "(") depth++;
        else if (value[end] === ")") {
          depth--;
          if (depth === 0) break;
        } else if (value[end] === "," && depth === 1 && comma < 0) comma = end;
      }
      const whole = value.slice(at, end + 1);
      const name = value.slice(at + 4, comma < 0 ? end : comma).trim();
      const fallback = comma < 0 ? null : value.slice(comma + 1, end).trim();
      const key = name.startsWith("--color-") ? name.slice(8) : null;
      if (key && map.has(key) && !seen.has(key))
        out += resolve(/** @type {string} */ (map.get(key)), new Set([...seen, key]));
      else if (fallback !== null) out += resolve(fallback, seen);
      else out += whole;
      i = end + 1;
    }
    return out;
  };
  return new Map([...map].map(([k, v]) => [k, resolve(v, new Set([k]))]));
}

/**
 * @param {string[]} texts
 * @param {{selector?: string, media?: string}} [opts]
 */
export const cssColors = (texts, opts) => resolveVars(cssDeclarations(texts, opts));

/** Lowercase, spaces collapsed, `#abc` to `#aabbcc`, `#abcd` to `#aabbccdd`. @param {string} v */
export function normalizeColor(v) {
  const s = String(v)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\s*,\s*/g, ", ");
  if (/^#[0-9a-f]{3,4}$/.test(s)) return "#" + [...s.slice(1)].map((c) => c + c).join("");
  return s;
}

/**
 * Every difference between the colours of a DESIGN.md and the CSS; empty means no drift.
 * - A DESIGN.md colour `n` is compared with `--color-n` of the base CSS (cssColors defaults).
 * - Else, when `n` starts with a key of `looks` (`'saas-': {selector: 'html[data-ui="saas"]'}`,
 *   `'dark-': {media: 'prefers-color-scheme: dark'}`), with `--color-<rest>` of that look, merged over the base
 *   before resolving so a look's `var()` to a base token resolves.
 * - Else `designOnly[n]` (the reason it has no CSS counterpart) skips it; else it is reported.
 * - Every name of `required` (the contract names) must be a DESIGN.md colour.
 * @param {{design: string, css: string[], looks?: Record<string, {selector?: string, media?: string}>,
 *   designOnly?: Record<string, string>, required?: string[]}} args
 * @returns {string[]}
 */
export function colorDrift({ design, css, looks = {}, designOnly = {}, required = [] }) {
  const colors = designColors(design);
  const baseDecls = cssDeclarations(css);
  const base = resolveVars(baseDecls);
  const problems = [];
  /** @type {(n: string, want: string, got: string) => void} */
  const compare = (n, want, got) => {
    if (normalizeColor(want) === normalizeColor(got)) return;
    const hint = /var\(--color-/.test(got)
      ? " (unresolved: pass the CSS that declares it first in css, tailwindcss/theme.css for a Tailwind palette shade)"
      : "";
    problems.push(`${n}: DESIGN.md ${want}, CSS ${got}${hint}`);
  };
  for (const [n, value] of colors) {
    if (base.has(n)) {
      compare(n, value, /** @type {string} */ (base.get(n)));
      continue;
    }
    const prefix = Object.keys(looks).find((p) => n.startsWith(p));
    if (prefix) {
      const rest = n.slice(prefix.length);
      const lookDecls = cssDeclarations(css, looks[prefix]);
      if (!lookDecls.has(rest)) {
        problems.push(`${n}: no --color-${rest} in the "${prefix}" look of the CSS`);
        continue;
      }
      const merged = resolveVars(new Map([...baseDecls, ...lookDecls]));
      compare(n, value, /** @type {string} */ (merged.get(rest)));
      continue;
    }
    if (Object.hasOwn(designOnly, n)) continue;
    problems.push(`${n}: no --color-${n} in the CSS`);
  }
  for (const r of required) if (!colors.has(r)) problems.push(`${r}: missing from DESIGN.md colors`);
  return problems;
}
