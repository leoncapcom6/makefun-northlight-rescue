// serve.ts — serve game/ locally so NORTHLIGHT RESCUE can be played and
// screenshotted in desktop Chrome: `node serve.ts` then open the URL.

import { readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const gameDir = join(import.meta.dirname, "game");
const port = Number(process.env.PORT || 8080);

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = createServer((req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  const rel = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const file = normalize(join(gameDir, rel));
  if (!file.startsWith(gameDir)) {
    res.writeHead(403); res.end("forbidden"); return;
  }
  try {
    if (!statSync(file).isFile()) throw new Error("not a file");
    res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404); res.end("not found");
  }
});

server.listen(port, () => {
  console.log(`NORTHLIGHT RESCUE at http://localhost:${port}/  (Ctrl-C to stop)`);
});
