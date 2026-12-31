import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const placeholder = "__INLINE_SCRIPT_HASHES__";
// Cloudflare ignores longer lines in `_headers`.
const maxLineLength = 2000;

const hashes = new Set();
for (const file of readdirSync("out", { recursive: true })) {
  if (!file.endsWith(".html")) continue;
  const html = readFileSync(`out/${file}`, "utf8");
  for (const [, content] of html.matchAll(
    /<script(?![^>]*\ssrc=)[^>]*>(.*?)<\/script>/gs
  )) {
    const hash = createHash("sha256").update(content).digest("base64");
    hashes.add(`'sha256-${hash}'`);
  }
}

const template = readFileSync("out/_headers", "utf8");
if (hashes.size === 0 || !template.includes(placeholder)) {
  throw new Error("Found no inline scripts or no CSP placeholder in out/.");
}

const headers = template.replace(placeholder, [...hashes].sort().join(" "));
if (headers.split("\n").some((line) => line.length > maxLineLength)) {
  throw new Error(
    `A line in out/_headers exceeds ${maxLineLength} characters.`
  );
}

writeFileSync("out/_headers", headers);
console.log(`Added ${hashes.size} inline script hashes to out/_headers.`);
