import type { APIContext } from "astro";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Same as auth-wiring.test.ts: astro:env reads the environment through the adapter at runtime.
vi.mock("astro:env/server", () => ({ getSecret: (key: string) => process.env[key] }));

import { POST } from "../../src/pages/api/waitlist";
import { getDb } from "../../src/lib/db";
import { waitlistOpen } from "../../src/lib/waitlist-wiring";

// Whatever the shell has: local development, no database.
beforeEach(() => {
  vi.stubEnv("ENV", "");
  vi.stubEnv("DATABASE_URL", "");
});

/** `forwarded` as the Lambda gets it: what the client sent, the viewer (CloudFront), CloudFront's address (API Gateway). */
function call(body: Record<string, string>, forwarded = "1.2.3.4, 9.9.9.9, 70.132.0.1") {
  const url = new URL("http://localhost:4321/api/waitlist");
  const request = new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": forwarded },
    body: JSON.stringify(body),
  });
  return (POST as unknown as (c: unknown) => Promise<Response>)({
    request,
    url,
    params: {},
    cookies: {},
    locals: {},
  } as unknown as APIContext);
}

describe("POST /api/waitlist", () => {
  it("accepts a sign-up on the in-memory store (no DATABASE_URL) and answers { ok: true }", async () => {
    const response = await call({ email: "route@example.com", website: "" });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it("answers 400 for a bad email and 429 after five from one viewer, whatever address the client claims", async () => {
    const from = (viewer: string, claimed: number) => `10.0.0.${claimed}, ${viewer}, 70.132.0.1`;
    expect((await call({ email: "bad" }, from("8.8.8.1", 0))).status).toBe(400);
    for (let i = 0; i < 4; i++) await call({ email: `r${i}@example.com` }, from("8.8.8.2", i));
    expect((await call({ email: "r9@example.com" }, from("8.8.8.2", 9))).status).toBe(200);
    expect((await call({ email: "r10@example.com" }, from("8.8.8.2", 10))).status).toBe(429);
  });

  it("does not count together the visitors behind one CloudFront address", async () => {
    for (let i = 0; i < 7; i++)
      expect((await call({ email: `v${i}@example.com` }, `8.8.4.${i}, 70.132.0.2`)).status).toBe(200);
  });

  it("answers 503 in a deployed environment without a database, instead of losing the sign-up in memory", async () => {
    vi.stubEnv("ENV", "prod");
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await call({ email: "lost@example.com" }, "8.8.8.3, 70.132.0.1");
    expect(response.status).toBe(503);
    expect(await response.json()).not.toHaveProperty("ok");
    expect(String(logged.mock.calls[0]?.[1])).toContain("DATABASE_URL");
  });

  it("is open where a sign-up can be kept: local development, or a database", () => {
    expect(waitlistOpen()).toBe(true);
    vi.stubEnv("ENV", "prod");
    expect(waitlistOpen()).toBe(false);
    vi.stubEnv("DATABASE_URL", "postgres://u:p@127.0.0.1:1/db");
    expect(waitlistOpen()).toBe(true);
  });
});

describe("getDb", () => {
  it("is null without DATABASE_URL and one reused connection with it", async () => {
    expect(getDb(() => undefined)).toBeNull();
    const url = "postgres://u:p@127.0.0.1:1/db";
    const a = getDb(() => url);
    expect(a).not.toBeNull();
    expect(getDb(() => url)).toBe(a);
    await a!.end({ timeout: 1 });
  });
});
