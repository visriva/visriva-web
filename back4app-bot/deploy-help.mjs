#!/usr/bin/env node
/**
 * back4app-bot has no Cloudflare worker — deploy targets differ.
 */
const bot = process.argv.includes("--bot");

if (bot) {
  console.log(`
Visriva uptime bot → Back4App Containers (not npm deploy)

1. Connect GitHub repo with root directory: back4app-bot
2. Use the Dockerfile in this folder
3. Set env vars from .env.example

Full steps: back4app-bot/BACK4APP-DEPLOY.md
`);
  process.exit(0);
}

console.log(`
This folder is back4app-bot (Telegram uptime checker), not the Next.js site.

  npm run deploy:site   Deploy visriva.com to Cloudflare (from repo root)

  npm run deploy:bot    Back4App Container instructions

Or from visriva-web root:

  cd ..
  npm run deploy
`);
process.exit(0);