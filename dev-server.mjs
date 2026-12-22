// Preview on your own computer. Uses a separate local store in .preview-data, never the live data.
import http from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createHandler } from "./src/okr-core.mjs";
import { localStore } from "./src/local-store.mjs";

const root = fileURLToPath(new URL("./public", import.meta.url));
const dir = process.env.PREVIEW_DIR || fileURLToPath(new URL("./.preview-data", import.meta.url));
const port = Number(process.env.PORT || 8888);
await mkdir(dir, { recursive: true });
const store = localStore(join(dir, "okr.json"));
// Preview passwords only. The live ones are set in Netlify.
const passwords = { "core-supply": "preview-core", "operational-support": "preview-operational", "strategic-projects": "preview-strategic", management: "preview-management" };
const handler = createHandler({ store, passwords });
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2" };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (url.pathname.startsWith("/api/")) {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const r = await handler(new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }), { ip: "local" });
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(await r.text());
  }
  const file = normalize(join(root, url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname)));
  try {
    if (!file.startsWith(root + sep)) throw 0;
    const data = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream", "cache-control": "no-store",
      "content-security-policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'" });
    res.end(data);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(port, () => console.log(`OKR Tracker preview: http://localhost:${port}`));
