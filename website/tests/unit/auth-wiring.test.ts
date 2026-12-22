import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { APIContext } from "astro";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The auth logic, providers and routes are the supabase-auth lego's, tested in the library (dvk-common). This test
 * checks this app's wiring: src/lib/auth.ts, the middleware and the route files, end to end on the local provider.
 */
const dir = mkdtempSync(join(tmpdir(), "auth-wiring-"));
// astro:env reads the environment through the adapter at runtime; under Vitest it would ignore stubbed values and
// fall back to the dev database (.data/), so the test reads process.env itself.
vi.mock("astro:env/server", () => ({ getSecret: (key: string) => process.env[key] }));
// Per test: the Vitest config unstubs the environment after each one.
beforeEach(() => {
  vi.stubEnv("AUTH_PROVIDER", "local");
  vi.stubEnv("LOCAL_AUTH_DB_PATH", join(dir, "auth.sqlite"));
  // Whatever the shell has: local development, the fake Stripe and in-memory billing tables.
  for (const key of ["ENV", "DATABASE_URL", "STRIPE_SECRET_KEY"]) vi.stubEnv(key, "");
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** A browser: cookies that follow Set-Cookie, and Astro-like contexts per request. */
function browser() {
  const jar = new Map<string, string>();
  return (method: string, path: string, fields?: Record<string, string>) => {
    const url = new URL(path, "http://localhost:4321");
    const body = fields ? new FormData() : undefined;
    for (const [k, v] of Object.entries(fields ?? {})) body!.set(k, v);
    const cookie = [...jar].map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("; ");
    return {
      url,
      request: new Request(url, { method, body, headers: { cookie } }),
      locals: {} as App.Locals,
      cookies: {
        get: (name: string) => (jar.has(name) ? { value: jar.get(name)! } : undefined),
        set: (name: string, value: string, options?: { expires?: Date; maxAge?: number }) => {
          const gone =
            value === "" || options?.maxAge === 0 || (options?.expires && options.expires.getTime() < Date.now());
          if (gone) jar.delete(name);
          else jar.set(name, value);
        },
        delete: (name: string) => void jar.delete(name),
      },
      redirect: (location: string, status = 302) => new Response(null, { status, headers: { location } }),
    } as unknown as APIContext;
  };
}

describe("auth wiring", () => {
  it("signs up through the route file, reaches the dashboard through the middleware, signs out", async () => {
    const { onRequest } = await import("~/middleware");
    const { POST: signUp } = await import("~/pages/api/auth/signup");
    const { POST: signOut } = await import("~/pages/api/auth/signout");
    const page = async (ctx: APIContext, next: () => Promise<Response> = async () => new Response("page")) =>
      (await onRequest(ctx, next)) as Response;
    const ann = browser();

    const blocked = await page(ann("GET", "/dashboard"));
    expect(blocked.headers.get("location")).toBe("/auth/signin?redirectTo=%2Fdashboard");

    const signUpCtx = ann("POST", "/api/auth/signup", {
      name: "Ann",
      email: "ann@example.com",
      password: "Correct1horse",
      confirmPassword: "Correct1horse",
    });
    const created = await page(signUpCtx, async () => signUp(signUpCtx) as Promise<Response>);
    expect(await created.json()).toEqual({ ok: true, signedIn: true, redirectTo: "/dashboard" });

    const dashboard = ann("GET", "/dashboard");
    expect((await page(dashboard)).status).toBe(200);
    expect(dashboard.locals.user?.email).toBe("ann@example.com");

    const outCtx = ann("POST", "/api/auth/signout", {});
    const out = await page(outCtx, async () => signOut(outCtx) as Promise<Response>);
    expect(out.status).toBe(303);
    expect((await page(ann("GET", "/dashboard"))).status).toBe(302);
  });

  it("answers the forms' contract: a generic message for bad credentials", async () => {
    const { onRequest } = await import("~/middleware");
    const { POST: signIn } = await import("~/pages/api/auth/signin");
    const ctx = browser()("POST", "/api/auth/signin", { email: "nobody@example.com", password: "Wrong1password" });
    const response = (await onRequest(ctx, async () => signIn(ctx) as Promise<Response>)) as Response;
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Invalid email or password." });
  });
});

describe("deleting an account", () => {
  /** Signs `email` up; `remove` posts the delete form, `signIn` tells whether the account is still there. */
  async function member(email: string) {
    const { onRequest } = await import("~/middleware");
    const routes = {
      signUp: (await import("~/pages/api/auth/signup")).POST,
      signIn: (await import("~/pages/api/auth/signin")).POST,
      remove: (await import("~/pages/api/account/delete")).POST,
    };
    const visit = browser();
    const post = async (route: keyof typeof routes, fields: Record<string, string>) => {
      const ctx = visit("POST", `/api/${route}`, { password: "Correct1horse", ...fields });
      const response = (await onRequest(ctx, async () => routes[route](ctx) as Promise<Response>)) as Response;
      return { status: response.status, user: ctx.locals.user };
    };
    expect((await post("signUp", { name: "Ann", email })).status).toBe(200);
    const { user } = await post("signIn", { email });
    return {
      id: user!.id,
      remove: async () => (await post("remove", { confirmation: "DELETE" })).status,
      signIn: async () => (await post("signIn", { email })).status,
    };
  }
  /** Pays for the plan on the fake Stripe: the id of the active subscription. */
  async function subscribe(userId: string, email: string) {
    const { billing, devStripe } = await import("~/lib/billing");
    await billing.checkoutUrl({ userId, email, plan: "pro", origin: "http://localhost:4321" });
    return devStripe.complete([...devStripe.sessions.keys()].at(-1)!).subscriptionId;
  }

  it("ends the user's subscription, and only theirs", async () => {
    const { devStripe } = await import("~/lib/billing");
    const ann = await member("ann.pays@example.com");
    const hers = await subscribe(ann.id, "ann.pays@example.com");
    const other = await subscribe("somebody-else", "bob@example.com");
    expect(await ann.remove()).toBe(200);
    expect(devStripe.subscriptions.get(hers)?.status).toBe("canceled");
    expect(devStripe.subscriptions.get(other)?.status).toBe("active");
    expect(await ann.signIn()).toBe(401);
  });

  it("keeps the account when Stripe fails, so the deletion can be tried again", async () => {
    const { devStripe } = await import("~/lib/billing");
    const ann = await member("ann.again@example.com");
    const id = await subscribe(ann.id, "ann.again@example.com");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(devStripe.stripe.subscriptions, "cancel").mockRejectedValueOnce(new Error("Stripe is down"));
    expect(await ann.remove()).toBe(500);
    expect(await ann.signIn()).toBe(200);
    expect(await ann.remove()).toBe(200);
    expect(devStripe.subscriptions.get(id)?.status).toBe("canceled");
  });

  it("works for a user who never paid", async () => {
    const ann = await member("ann.free@example.com");
    expect(await ann.remove()).toBe(200);
  });

  it("works in a deployed environment without payments and without a database", async () => {
    vi.stubEnv("ENV", "prod");
    const ann = await member("ann.prod@example.com");
    expect(await ann.remove()).toBe(200);
    expect(await ann.signIn()).toBe(401);
  });

  it("asks for no billing table where payments are off but a database is there", async () => {
    const { paymentsOn } = await import("~/lib/billing");
    expect(paymentsOn()).toBe(true);
    vi.stubEnv("DATABASE_URL", "postgres://u:p@127.0.0.1:1/db");
    expect(paymentsOn()).toBe(false);
    vi.stubEnv("ENV", "prod");
    expect(paymentsOn()).toBe(false);
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_unused");
    expect(paymentsOn()).toBe(true);
  });
});
