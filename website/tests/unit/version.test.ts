import { describe, expect, it } from "vitest";

import { PROTECTED_ROUTES } from "~/lib/auth";
import { environmentOf, versionResponse } from "~/lib/version/version.ts";

describe("/version", () => {
  it("is public", () => {
    expect(PROTECTED_ROUTES.some((route) => "/version".startsWith(route))).toBe(false);
  });

  it("answers uncached JSON with the environment of the Lambda", async () => {
    const environment = environmentOf({ AWS_LAMBDA_FUNCTION_NAME: "id_prod_website_ssr" });
    const build = { name: null, commit: "a", shortCommit: "a", committedAt: null, builtAt: null, dirty: false };
    const response = versionResponse(build, environment);

    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ ...build, environment: "prod" });
  });
});
