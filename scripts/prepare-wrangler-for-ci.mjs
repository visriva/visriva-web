/**
 * Cloudflare Workers Builds sets WRANGLER_CI_OVERRIDE_NAME and overrides the
 * top-level Worker `name`, but not service binding targets — which causes 10143.
 * This script keeps `name` and WORKER_SELF_REFERENCE.service in sync before deploy.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse, stringify } from "comment-json";

const root = process.cwd();
const configPath = join(root, "wrangler.jsonc");
if (!existsSync(configPath)) {
  console.warn("prepare-wrangler-for-ci: no wrangler.jsonc, skipping");
  process.exit(0);
}

const ciName = process.env.WRANGLER_CI_OVERRIDE_NAME?.trim();
const config = parse(readFileSync(configPath, "utf8"));

const workerName = ciName || config.name;
if (!workerName || typeof workerName !== "string") {
  throw new Error("prepare-wrangler-for-ci: missing Worker name");
}

if (ciName && config.name !== ciName) {
  console.log(
    `prepare-wrangler-for-ci: aligning Worker name "${config.name}" → "${ciName}"`,
  );
  config.name = ciName;
}

if (Array.isArray(config.services)) {
  for (const entry of config.services) {
    if (
      entry &&
      typeof entry === "object" &&
      entry.binding === "WORKER_SELF_REFERENCE" &&
      typeof entry.service === "string" &&
      entry.service !== workerName
    ) {
      console.log(
        `prepare-wrangler-for-ci: WORKER_SELF_REFERENCE "${entry.service}" → "${workerName}"`,
      );
      entry.service = workerName;
    }
  }
}

writeFileSync(configPath, `${stringify(config, null, 2)}\n`);