#!/usr/bin/env node
// Запускает Vite dev-сервер и Cloudflare quick tunnel вместе.
// Ловит публичный *.trycloudflare.com URL из вывода cloudflared
// и печатает его заметным блоком в логи.

import { spawn } from "node:child_process";

const PORT = process.env.PORT || "5173";
const URL_RE = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/;

const children = [];
let printedUrl = null;

function shutdown(code = 0) {
  for (const c of children) {
    try {
      c.kill("SIGTERM");
    } catch {}
  }
  process.exit(code);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

// 1) Vite dev-сервер
const vite = spawn("npx", ["vite", "--port", PORT], {
  stdio: ["inherit", "inherit", "inherit"],
  shell: false,
});
children.push(vite);

// 2) Cloudflare quick tunnel
const cf = spawn("cloudflared", ["tunnel", "--url", `http://localhost:${PORT}`], {
  stdio: ["inherit", "pipe", "pipe"],
  shell: false,
});
children.push(cf);

function scan(buf) {
  const text = buf.toString();
  process.stderr.write(text); // прозрачно пробрасываем лог cloudflared
  if (printedUrl) return;
  const m = text.match(URL_RE);
  if (m) {
    printedUrl = m[0];
    const line = "─".repeat(64);
    process.stdout.write(
      `\n${line}\n` +
        `  🌍  Публичный URL (Cloudflare Tunnel):\n` +
        `      ${printedUrl}\n` +
        `      → проксируется на http://localhost:${PORT}\n` +
        `${line}\n\n`
    );
  }
}

cf.stdout.on("data", scan);
cf.stderr.on("data", scan);

cf.on("error", (e) => {
  console.error(
    `\n[dev-with-tunnel] Не удалось запустить cloudflared: ${e.message}\n` +
      `Установи его:  brew install cloudflared\n`
  );
});

for (const c of children) {
  c.on("exit", (code) => shutdown(code ?? 0));
}
