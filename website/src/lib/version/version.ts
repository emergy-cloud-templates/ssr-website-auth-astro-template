// Adapted from /common/legos/node/version-endpoint@1.0.0 (dvk-common 1d464bc). Owned by this project.
// The body and response of GET /version. No Node or Astro imports: route.ts loads it into the server bundle.

/** What is known when the site is built. */
export interface BuildInfo {
  name: string | null;
  commit: string | null;
  shortCommit: string | null;
  /** Committer date, UTC. */
  committedAt: string | null;
  /** UTC; null in `astro dev`, which has no build. */
  builtAt: string | null;
  /** True when the build was not exactly `commit`; null without git. */
  dirty: boolean | null;
}

export interface VersionInfo extends BuildInfo {
  environment: string | null;
}

const ENVIRONMENTS = ["dev", "staging", "prod", "local"];

/**
 * Which environment answers. One build is promoted through all of them, so this is read per request: from the
 * Lambda's own name (`<project>_<env>_website_ssr`, which no secret can override), else from ENV.
 */
export function environmentOf(env: Record<string, string | undefined>): string | null {
  const fromName = /_(dev|staging|prod)_website_ssr$/.exec(env.AWS_LAMBDA_FUNCTION_NAME ?? "")?.[1];
  if (fromName) return fromName;
  // An allow-list, because this is public: never echo an arbitrary environment value.
  return ENVIRONMENTS.find((name) => name === env.ENV) ?? null;
}

export function versionResponse(build: BuildInfo, environment: string | null): Response {
  const { name, ...rest } = build;
  const body: VersionInfo = { name, environment, ...rest };
  return new Response(`${JSON.stringify(body, null, 2)}\n`, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
