// Loads this environment's runtime configuration at cold start: the project's own secret in AWS Secrets
// Manager, then the platform config (an SSM SecureString the emergy.cloud platform delivers).
// Bundled to loadSecrets.cjs by `pnpm prepare:aws` and called by lambda.js before the Astro app is imported.
// Adapted from /common/legos/node/astro-ssr-lambda@3.0.1 (dvk-common 6034086), then extended here with the
// platform config (see .legos.json). Change the lego, then pull it here with update-lego.
import { GetSecretValueCommand, SecretsManagerClient } from "@aws-sdk/client-secrets-manager";
import { GetParameterCommand, SSMClient } from "@aws-sdk/client-ssm";

let pending: Promise<void> | null = null;

// Asking again cannot help: the secret or the parameter is missing (normal for one of the two), being deleted, badly
// named, or this role may not read it. Everything else (throttling, a service error, a network failure or timeout) can
// succeed on the next request.
const FINAL_ERRORS = [
  "ResourceNotFoundException",
  "InvalidRequestException",
  "AccessDeniedException",
  "ParameterNotFound",
  "InvalidKeyId",
  "ValidationException",
];

/**
 * Copies every key of the JSON secret named by `APP_SECRETS_ID` (set by Terraform, e.g. "prod/my-project"), then
 * every key of the JSON SecureString parameter named by `PLATFORM_CONFIG_PARAM` (e.g. "/emergy/<project-id>/prod"),
 * into `process.env`.
 *
 * - No-op when `ENV=local`, or when neither variable is set.
 * - Never overwrites a variable that is already set, so values Terraform puts on the function (ENV, APP_SECRETS_ID,
 *   ORIGIN_VERIFY_SECRET) win, then the project's own secret, then the platform config.
 * - Fail-soft when the answer is final: a missing, unreadable or malformed secret or parameter is logged and the app
 *   boots with the environment it has (and reports what is missing). A missing own secret is fine when the platform
 *   config exists.
 * - Rejects on any other error, after the SDK's own retries, and forgets it: the next call reads both again. Otherwise
 *   one bad minute at cold start would leave the container without configuration until AWS recycles it. The caller must
 *   not keep the rejected promise either (lambda.js' boot).
 * - Runs once per Lambda container; warm invocations reuse the result.
 */
export function loadSecrets(): Promise<void> {
  pending ??= load().catch((error: unknown) => {
    pending = null;
    throw error;
  });
  return pending;
}

/** Resets the once-per-container cache (tests only). */
export function resetLoadSecretsForTests(): void {
  pending = null;
}

async function load(): Promise<void> {
  if (process.env.ENV === "local") return;
  const own = await readOwnSecret(process.env.APP_SECRETS_ID);
  const platform = await readPlatformConfig(process.env.PLATFORM_CONFIG_PARAM);
  // Own secret first: it wins over the platform config.
  for (const data of [own, platform]) merge(data);
}

function merge(data: Record<string, unknown> | null): void {
  if (!data) return;
  for (const [key, value] of Object.entries(data)) {
    if (value == null || process.env[key] !== undefined) continue;
    process.env[key] = typeof value === "string" ? value : JSON.stringify(value);
  }
}

function parseObject(raw: string): Record<string, unknown> {
  const data: unknown = JSON.parse(raw);
  if (data === null || typeof data !== "object" || Array.isArray(data)) throw new SyntaxError("not a JSON object");
  return data as Record<string, unknown>;
}

/** Logs a failed read (its name, never its value). A final error gives null: boot without it. Any other is rethrown. */
function withoutIt(what: string, error: unknown): null {
  const final = error instanceof SyntaxError || (error instanceof Error && FINAL_ERRORS.includes(error.name));
  console.warn(
    `[loadSecrets] Could not load ${what}, ${final ? "continuing without it" : "will try again"}:`,
    // JSON's own message quotes the start of the text, so of the secret.
    error instanceof SyntaxError ? "it is not a JSON object" : error instanceof Error ? error.message : error,
  );
  if (!final) throw error;
  return null;
}

async function readOwnSecret(secretId: string | undefined): Promise<Record<string, unknown> | null> {
  if (!secretId) return null;
  try {
    const { SecretString } = await new SecretsManagerClient({}).send(new GetSecretValueCommand({ SecretId: secretId }));
    return SecretString ? parseObject(SecretString) : null;
  } catch (error) {
    return withoutIt(`secret "${secretId}"`, error);
  }
}

async function readPlatformConfig(name: string | undefined): Promise<Record<string, unknown> | null> {
  if (!name) return null;
  try {
    const { Parameter } = await new SSMClient({}).send(new GetParameterCommand({ Name: name, WithDecryption: true }));
    return Parameter?.Value ? parseObject(Parameter.Value) : null;
  } catch (error) {
    return withoutIt(`platform config "${name}"`, error);
  }
}
