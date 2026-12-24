import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

// ssr/lambda.js as it runs in a container: its own folder, a loadSecrets.cjs and an Astro build that are stubs. What
// the real loader does with each AWS error is in loadSecrets.test.ts; this is the entry's half, the boot.
const root = mkdtempSync(join(tmpdir(), "lambda-boot-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
beforeEach(() => {
  vi.stubEnv("ORIGIN_VERIFY_SECRET", "");
  vi.spyOn(console, "log").mockImplementation(() => {});
});

let containers = 0;
/** The bundle in its own folder, with these two files as the loader and the built app. */
function bundle(loadSecrets: string, entry: string) {
  const dir = join(root, String(++containers));
  mkdirSync(join(dir, "dist", "server"), { recursive: true });
  for (const file of ["lambda.js", "shim.js", "package.json"])
    cpSync(fileURLToPath(new URL(`../../ssr/${file}`, import.meta.url)), join(dir, file));
  writeFileSync(join(dir, "loadSecrets.cjs"), loadSecrets);
  writeFileSync(join(dir, "dist", "server", "entry.mjs"), entry);
  return dir;
}

/** A fresh container whose first `failures` reads of the secret fail. */
async function container(failures: number) {
  const dir = bundle(
    `let reads = 0;
exports.reads = () => reads;
exports.loadSecrets = async () => {
  if (++reads <= ${failures}) throw new Error("throttled");
};`,
    `export const handler = async (request, response) => {
  response.writeHead(200, { "content-type": "text/plain" });
  response.end("page");
};`,
  );
  const { handler } = await import(/* @vite-ignore */ pathToFileURL(join(dir, "lambda.js")).href);
  // The module lambda.js itself required.
  const { reads } = createRequire(import.meta.url)(join(dir, "loadSecrets.cjs")) as { reads: () => number };
  // A read that failed at init has settled before the first request comes.
  await new Promise((resolve) => setImmediate(resolve));
  return {
    reads,
    get: async () =>
      ((await handler({ httpMethod: "GET", path: "/", multiValueHeaders: {} })) as { body: string }).body,
  };
}

describe("lambda.js boot", () => {
  it("reads the secrets at init, once for the container", async () => {
    const { get, reads } = await container(0);
    expect(reads()).toBe(1);
    expect([await get(), await get()]).toEqual(["page", "page"]);
    expect(reads()).toBe(1);
  });

  it("reads again on the first request when the read at init failed", async () => {
    const { get, reads } = await container(1);
    expect(await get()).toBe("page");
    expect(reads()).toBe(2);
  });

  it("fails the request while the read keeps failing, and recovers on the next one", async () => {
    const { get } = await container(2);
    await expect(get()).rejects.toThrow("throttled");
    expect(await get()).toBe("page");
  });

  it("ends the process when the app fails to load, so Lambda starts a new container", () => {
    const dir = bundle("exports.loadSecrets = async () => {};", 'throw new Error("bad build");');
    // Node remembers the failed module: a process that stayed would fail every request.
    const lambda = JSON.stringify(pathToFileURL(join(dir, "lambda.js")).href);
    const run = spawnSync(process.execPath, ["-e", `import(${lambda}); setTimeout(() => {}, 5000)`], {
      encoding: "utf8",
      timeout: 15_000,
    });
    expect(run.status).toBe(1);
    expect(run.stderr).toMatch(/the app failed to load.*bad build/s);
  });
});
