import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const module = readFileSync(new URL("../../../infrastructure/modules/website_ssr/main.tf", import.meta.url), "utf8");

/** The text of a block, from its opening line to the closing brace in the same column. */
function block(opening: RegExp): string {
  const match = new RegExp(`^( *)${opening.source} \\{\\n[\\s\\S]*?^\\1\\}`, "m").exec(module);
  expect(match, `no ${opening} block`).not.toBeNull();
  return match![0];
}

// CloudFront drops every viewer header that neither policy names, without an error: the Stripe webhook then answers
// 400 for a missing signature, although it works everywhere CloudFront is not in front.
describe("the headers CloudFront passes to the Lambda", () => {
  it("are all the viewer's except Host (Managed-AllViewerExceptHostHeader), webhook signatures included", () => {
    expect(block(/default_cache_behavior/)).toMatch(
      /^ *origin_request_policy_id += "b689b0a8-53d0-40ab-baf2-68738e2966ac"$/m,
    );
  });

  it("include Authorization on a GET, which only the cache policy can bring", () => {
    const items = /items = \[(.*)\]/.exec(block(/resource "aws_cloudfront_cache_policy" "website_ssr"/))?.[1];
    expect(items?.split(", ").sort()).toEqual(['"Authorization"', '"Origin"', '"X-Viewer-Host"']);
  });
});
