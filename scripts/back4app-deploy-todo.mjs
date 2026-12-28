#!/usr/bin/env node
/**
 * Prints deploy checklist for back4app-todolist. Full deploy uses Back4App MCP
 * (create_parse_app, deploy_*_files) when the Back4App API is reachable.
 */
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "back4app-todolist");

console.log(`
Back4App ToDo deploy bundle: ${root}

1. Create app on Back4App (dashboard or MCP create_parse_app).
2. Patch public/config.js with Application ID + JavaScript Key.
3. MCP deploy_cloud_code_files → cloud/main.js, cloud/package.json
4. MCP deploy_web_hosting_files → public/index.html, app.js, style.css, config.js
5. activate_web_hosting → open the *.b4a.app URL

If create_parse_app returns 502, retry later or create the app in the dashboard first.
`);