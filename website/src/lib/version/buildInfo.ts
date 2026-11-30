// Adapted from /common/legos/node/version-endpoint@1.0.0 (dvk-common 1d464bc). Owned by this project.
import { execFileSync } from "node:child_process";
import type { BuildInfo } from "./version.ts";

/** UTC to the second: 2026-01-31T09:05:00Z. */
export const utc = (date: Date): string => date.toISOString().replace(/\.\d{3}Z$/, "Z");

function git(cwd: string, args: string[]): string | null {
  try {
    return execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      maxBuffer: 16 * 1024 * 1024,
      // A read must not take the index lock from a git command running next to the build.
      env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" },
    }).trim();
  } catch {
    return null;
  }
}

/** Reads git in the site's folder. Never throws: a build without git reports nulls. */
export function readBuildInfo(cwd: string, options: { name?: string; builtAt?: Date } = {}): BuildInfo {
  const head = git(cwd, ["show", "-s", "--no-show-signature", "--format=%H %ct", "HEAD"]);
  const [commit, seconds] = head?.split(" ") ?? [];
  // Tracked edits anywhere, plus new files where Astro picks them up (src, public). Other untracked files are build
  // outputs and release inputs, which every deploy has.
  const tracked = git(cwd, ["status", "--porcelain", "--untracked-files=no"]);
  const added = git(cwd, ["status", "--porcelain", "--untracked-files=normal", "--", "src", "public"]);
  return {
    name: options.name ?? null,
    commit: commit ?? null,
    shortCommit: commit?.slice(0, 7) ?? null,
    committedAt: seconds ? utc(new Date(Number(seconds) * 1000)) : null,
    builtAt: options.builtAt ? utc(options.builtAt) : null,
    dirty: commit && tracked !== null && added !== null ? Boolean(tracked || added) : null,
  };
}
