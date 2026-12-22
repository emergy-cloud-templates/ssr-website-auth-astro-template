// Which kind of environment this is, for what only local development may do.
import { getSecret } from "astro:env/server";

/**
 * Local development: no ENV (astro dev) or ENV=local. A deployed environment always has ENV (Terraform), and there an
 * in-memory store loses what it is given with the Lambda container, and the fake Stripe has a public webhook secret.
 */
export function isLocal(): boolean {
  const env = getSecret("ENV");
  return !env || env === "local";
}
