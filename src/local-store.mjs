// Local stand-in for Netlify Blobs, used by the preview and the tests only.
// Follows the documented rules: a conditional write succeeds only if nothing changed in between.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

export function localStore(file) {
  let map = new Map();
  if (file) try { map = new Map(JSON.parse(readFileSync(file, "utf8"))); } catch { /* first run */ }
  const tag = (s) => `"${createHash("sha256").update(s).digest("hex")}"`;
  const lag = () => new Promise((r) => setTimeout(r, Math.random() * 15));
  const keep = () => { if (file) writeFileSync(file, JSON.stringify([...map])); };
  return {
    async get(key) { await lag(); return map.has(key) ? JSON.parse(map.get(key)) : null; },
    async getWithMetadata(key) { await lag(); return map.has(key) ? { data: JSON.parse(map.get(key)), etag: tag(map.get(key)), metadata: {} } : null; },
    async setJSON(key, value, { onlyIfMatch, onlyIfNew } = {}) {
      await lag();
      const has = map.has(key);
      if ((onlyIfNew && has) || (onlyIfMatch && (!has || tag(map.get(key)) !== onlyIfMatch))) return { modified: false };
      map.set(key, JSON.stringify(value)); keep();
      return { modified: true, etag: tag(map.get(key)) };
    },
    async delete(key) { map.delete(key); keep(); },
    async list({ prefix = "" } = {}) { return { blobs: [...map].filter(([k]) => k.startsWith(prefix)).map(([key, v]) => ({ key, etag: tag(v) })) }; },
  };
}
