// Adapted from /common/legos/node/version-endpoint@1.0.0 (dvk-common 1d464bc). Owned by this project.
import { fileURLToPath } from "node:url";
import { readBuildInfo } from "./buildInfo.ts";

/** The part of Astro's `astro:config:setup` this uses (structural, so no Astro types are needed). */
interface SetupContext {
  command: string;
  config: { root: URL; output: string };
  injectRoute(route: { pattern: string; entrypoint: URL; prerender: boolean }): void;
  updateConfig(config: { vite: { define: Record<string, string> } }): unknown;
}

/**
 * Serves GET /version. In astro.config: `integrations: [versionEndpoint({ name: "www.example.com" })]`.
 * A server site answers from the bundle, a static site gets the file `dist/version`.
 */
export function versionEndpoint(options: { name?: string } = {}) {
  return {
    name: "version-endpoint",
    hooks: {
      "astro:config:setup": ({ command, config, injectRoute, updateConfig }: SetupContext) => {
        const builtAt = command === "build" ? new Date() : undefined;
        const build = readBuildInfo(fileURLToPath(config.root), { name: options.name, builtAt });
        if (builtAt && !build.commit) console.warn("[version-endpoint] no git here: /version will have no commit");
        // Baked in: neither the Lambda nor the bucket has git.
        updateConfig({ vite: { define: { __BUILD_INFO__: JSON.stringify(build) } } });
        injectRoute({
          pattern: "/version",
          entrypoint: new URL("./route.ts", import.meta.url),
          prerender: config.output === "static",
        });
      },
    },
  };
}
