// Wires the waitlist to this app's configuration (platform-config keys, read per request).
import { getSecret } from "astro:env/server";

import { HttpError } from "~/lib/api-route";
import { getDb } from "~/lib/db";
import { isLocal } from "~/lib/env";
import {
  brevoFromEnv,
  createRateLimiter,
  memoryWaitlistStore,
  postgresWaitlistStore,
  type BrevoOptions,
  type WaitlistStore,
} from "~/lib/waitlist";

const memory = memoryWaitlistStore();
/** 5 sign-ups per IP per 10 minutes. */
export const allowSignUp = createRateLimiter(5, 10 * 60_000);

/** Postgres, or in memory in local development. Elsewhere a missing database is a logged 503, never a lost sign-up. */
export function waitlistStore(): WaitlistStore {
  const sql = getDb();
  if (sql) return postgresWaitlistStore(sql);
  if (isLocal()) return memory;
  throw new HttpError(503, "The waitlist has no database in this environment (DATABASE_URL).");
}

/** Whether a sign-up can be kept here: a page shows WaitlistForm only then. */
export const waitlistOpen = (): boolean => Boolean(getDb()) || isLocal();

/** Prod only: the three Brevo keys plus SITE_URL (the confirmation redirect). */
export function waitlistBrevo(origin: string): BrevoOptions | null {
  return brevoFromEnv((key) => getSecret(key), getSecret("SITE_URL") || origin);
}

/**
 * The viewer's address: the second X-Forwarded-For entry from the end. CloudFront appends the viewer to what the client
 * sent, then API Gateway appends CloudFront's own address, which many visitors share. One entry alone is a dev proxy's.
 */
export function clientIp(request: Request): string {
  const entries = (request.headers.get("x-forwarded-for") ?? "").split(",").map((entry) => entry.trim());
  return entries.at(-2) || entries.at(-1) || "local";
}
