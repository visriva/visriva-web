/**
 * Visriva uptime bot — no npm dependencies (native fetch).
 * Set TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID on Back4App Container App.
 */

const PORT = Number(process.env.PORT) || 8080;
const POLL_MS = Math.max(60_000, Number(process.env.POLL_INTERVAL_MS) || 300_000);
const TOKEN = process.env.TELEGRAM_BOT_TOKEN?.trim();
const CHAT_ID = process.env.TELEGRAM_CHAT_ID?.trim();
const URLS = (
  process.env.MONITOR_URLS?.trim() ||
  "https://visriva.com/api/health,https://visriva.com/api/health/supabase"
)
  .split(",")
  .map((u) => u.trim())
  .filter(Boolean);

/** @type {Map<string, boolean>} last ok per url */
const lastOk = new Map();

function log(...args) {
  console.log(new Date().toISOString(), ...args);
}

async function telegram(text) {
  if (!TOKEN || !CHAT_ID) {
    log("telegram_skipped", "missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID");
    return;
  }
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text,
      disable_web_page_preview: true,
    }),
  });
  if (!res.ok) {
    log("telegram_error", res.status, await res.text().catch(() => ""));
  }
}

async function checkUrl(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);
  try {
    const res = await fetch(url, { signal: controller.signal, redirect: "follow" });
    const body = await res.text().catch(() => "");
    const ok =
      res.status >= 200 &&
      res.status < 400 &&
      (url.includes("/health/supabase") ? body.includes('"ok":true') : body.length > 0);
    return { ok, status: res.status, detail: body.slice(0, 120) };
  } catch (err) {
    return { ok: false, status: 0, detail: err instanceof Error ? err.message : String(err) };
  } finally {
    clearTimeout(timeout);
  }
}

async function runChecks() {
  for (const url of URLS) {
    const { ok, status, detail } = await checkUrl(url);
    const prev = lastOk.get(url);
    lastOk.set(url, ok);

    if (prev === undefined) {
      log("init", url, ok ? "ok" : "fail", status);
      if (!ok) {
        await telegram(`Visriva monitor: ${url}\nDOWN (HTTP ${status})\n${detail}`);
      }
      continue;
    }

    if (prev && !ok) {
      await telegram(`Visriva monitor: ${url}\nDOWN (HTTP ${status})\n${detail}`);
    } else if (!prev && ok) {
      await telegram(`Visriva monitor: ${url}\nRECOVERED (HTTP ${status})`);
    }

    log(ok ? "ok" : "fail", url, status);
  }
}

/** Telegram long-polling: /status and /ping */
let offset = 0;

async function pollTelegram() {
  if (!TOKEN) return;
  const params = new URLSearchParams({
    timeout: "25",
    offset: String(offset),
    allowed_updates: JSON.stringify(["message"]),
  });
  let updates = [];
  try {
    const res = await fetch(`https://api.telegram.org/bot${TOKEN}/getUpdates?${params}`);
    const json = await res.json();
    if (json.ok && Array.isArray(json.result)) updates = json.result;
  } catch (err) {
    log("getUpdates_error", err instanceof Error ? err.message : err);
    return;
  }

  for (const update of updates) {
    offset = update.update_id + 1;
    const msg = update.message;
    if (!msg?.text || !CHAT_ID) continue;
    if (String(msg.chat.id) !== String(CHAT_ID)) continue;

    const text = msg.text.trim();
    if (text === "/ping") {
      await telegram("pong — Visriva uptime bot");
    } else if (text === "/status") {
      const lines = [];
      for (const url of URLS) {
        const { ok, status } = await checkUrl(url);
        lines.push(`${ok ? "OK" : "FAIL"} ${status} ${url}`);
      }
      await telegram(lines.join("\n"));
    } else if (text === "/help") {
      await telegram("Commands: /ping, /status, /help");
    }
  }
}

import http from "node:http";

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, service: "visriva-uptime-bot", urls: URLS.length }));
    return;
  }
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("visriva-uptime-bot");
});

server.listen(PORT, () => {
  log("listen", PORT, "urls", URLS.length, "poll_ms", POLL_MS);
  if (!TOKEN) log("warn", "TELEGRAM_BOT_TOKEN not set — alerts and commands disabled");
  void runChecks();
  setInterval(() => void runChecks(), POLL_MS);
  setInterval(() => void pollTelegram(), 1000);
});