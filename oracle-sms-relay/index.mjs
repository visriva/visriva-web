import http from "node:http";

const RELAY_SECRET = process.env.RELAY_SECRET?.trim();
const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || "3001");
const FORWARD_URL = process.env.SMS_FORWARD_URL?.trim();
const FORWARD_BEARER = process.env.SMS_FORWARD_BEARER?.trim();

if (!RELAY_SECRET) {
  console.error("Set RELAY_SECRET in .env");
  process.exit(1);
}

async function forwardToGateway(phone, message) {
  if (!FORWARD_URL) {
    console.log("[relay stub]", phone, message.slice(0, 120));
    return { ok: true, mode: "stub" };
  }
  const headers = { "Content-Type": "application/json" };
  if (FORWARD_BEARER) headers.Authorization = `Bearer ${FORWARD_BEARER}`;
  const res = await fetch(FORWARD_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({ phone, message }),
  });
  const text = await res.text().catch(() => "");
  if (!res.ok) {
    throw new Error(`Gateway ${res.status}: ${text.slice(0, 200)}`);
  }
  return { ok: true, mode: "forward", gatewayStatus: res.status };
}

const server = http.createServer((req, res) => {
  const send = (code, body) => {
    res.writeHead(code, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };

  if (req.method === "GET" && req.url === "/health") {
    send(200, { ok: true, service: "visriva-sms-relay" });
    return;
  }

  if (req.method !== "POST" || !req.url?.startsWith("/send-sms")) {
    send(404, { error: "Not found" });
    return;
  }

  if (req.headers["x-relay-secret"] !== RELAY_SECRET) {
    send(401, { error: "Unauthorized" });
    return;
  }

  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    void (async () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        const body = JSON.parse(raw || "{}");
        const phone = typeof body.phone === "string" ? body.phone.trim() : "";
        const message = typeof body.message === "string" ? body.message.trim() : "";
        if (!phone || !message) {
          send(400, { error: "phone and message required" });
          return;
        }
        const result = await forwardToGateway(phone, message);
        send(200, result);
      } catch (error) {
        const msg = error instanceof Error ? error.message : "relay error";
        console.error("[relay]", msg);
        send(502, { error: msg });
      }
    })();
  });
});

server.listen(PORT, HOST, () => {
  console.log(`SMS relay http://${HOST}:${PORT} (forward: ${FORWARD_URL ? "on" : "stub"})`);
});