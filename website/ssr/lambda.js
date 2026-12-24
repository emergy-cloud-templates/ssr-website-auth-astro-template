// AWS Lambda entry point for the Astro SSR build (handler: "lambda.handler").
// Adapted from /common/legos/node/astro-ssr-lambda@3.0.0 (dvk-common b71016f). This
// repo's copy is the lego's origin: change the lego, then pull it here with update-lego.
// `pnpm prepare:aws` copies this file, shim.js and the Astro server build into
// ssr_dist/, which is zipped and deployed. See docs/architecture.md.
import { createRequire } from "node:module";

import { createRequest, createResponse, isFromTrustedOrigin, normalizeHeaders } from "./shim.js";

// true  -> load the "<env>/<project_id>" Secrets Manager JSON into process.env
//          before the app boots (needs loadSecrets.cjs in the bundle).
// false -> boot straight from the Lambda environment variables.
const USE_SECRETS = true;

// loadSecrets is bundled as CommonJS: the AWS SDK calls require() for Node
// built-ins, which throws "Dynamic require not supported" inside ESM.
const require = createRequire(import.meta.url);

// Secrets first, THEN the app: the import is deferred so configuration read
// at module load already sees them. Resolved once per container.
// - A secret read that failed is forgotten: the next request reads again,
//   instead of failing for as long as the container lives.
// - An app that failed to load ends the process: Node keeps a module's failed
//   evaluation, so no later import can succeed here. Lambda starts a new one.
let ready = null;
const secrets = () => (USE_SECRETS ? require("./loadSecrets.cjs").loadSecrets() : Promise.resolve());
const boot = () =>
  (ready ??= secrets()
    .catch((error) => {
      ready = null;
      throw error;
    })
    .then(() => import("./dist/server/entry.mjs").catch(endContainer)));
function endContainer(error) {
  console.error("[boot] the app failed to load, this container ends:", error);
  process.exit(1);
}
// Start during init, before the first request. A read that fails here is not lost: that request reads again.
boot().catch(() => {});

function log(entry) {
  console.log(JSON.stringify({ ...entry, timestamp: new Date().toISOString() }));
}

export const handler = async (event) => {
  const startTime = Date.now();

  if (!isFromTrustedOrigin(normalizeHeaders(event), process.env.ORIGIN_VERIFY_SECRET)) {
    log({ method: event.httpMethod, url: event.path, statusCode: 403, reason: "origin-verify" });
    return { statusCode: 403, headers: { "content-type": "text/plain" }, body: "Forbidden" };
  }

  const { handler: ssrHandler } = await boot();
  const request = createRequest(event);
  const { response, result } = createResponse(event);
  try {
    await ssrHandler(request, response);
    // end() may fire after the handler resolves (streamed bodies): the
    // promise covers both orders.
    const apiGatewayResult = await result;
    log({
      method: event.httpMethod,
      url: event.path,
      statusCode: apiGatewayResult.statusCode,
      duration: Date.now() - startTime,
    });
    return apiGatewayResult;
  } catch (error) {
    log({
      method: event.httpMethod,
      url: event.path,
      hasError: true,
      message: error instanceof Error ? error.message : String(error),
      duration: Date.now() - startTime,
    });
    throw error;
  }
};
