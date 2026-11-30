// Adapted from /common/legos/node/version-endpoint@1.0.0 (dvk-common 1d464bc). Owned by this project.
import { environmentOf, versionResponse, type BuildInfo } from "./version.ts";

// Replaced at build time by integration.ts.
declare const __BUILD_INFO__: BuildInfo;

export function GET({ isPrerendered }: { isPrerendered: boolean }): Response {
  // A static build is promoted as is, so the build machine's environment would be a lie.
  return versionResponse(__BUILD_INFO__, isPrerendered ? null : environmentOf(process.env));
}
