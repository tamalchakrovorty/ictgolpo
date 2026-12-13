#!/usr/bin/env node
/**
 * build-single.mjs — bundle the whole app into one portable HTML file.
 *
 * Inlines:
 *   assets/css/app.css        -> <style>
 *   assets/js/*.js (12 files)  -> <script> in load order
 *   assets/hero-mobile.png    -> compressed WebP data-URI
 *
 * Output: ict-golpo.html (open directly from disk — no server needed).
 * Pass a path to write elsewhere / make a shareable snapshot instead:
 *   node build-single.mjs ict-golpo-share-2026-11-23.html
 * The original index.html / assets are never modified.
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "./scripts/check-i18n.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const arg = process.argv[2];
const OUT = path.resolve(ROOT, arg && arg !== "-" ? arg : "ict-golpo.html");
const IMG_SRC = path.join(ROOT, "assets", "hero-mobile.png");
const JS_ORDER = ["data", "i18n", "app", "views-public", "views-student", "views-staff", "views-commerce", "views-exams", "views-course", "views-practice", "views-hub", "views-account"];

const read = (p) => readFileSync(p, "utf8");
const kb = (n) => (n / 1024).toFixed(1) + " KB";

/* ---------- 1. compress the splash image ---------- */
function inlineImage() {
  if (!existsSync(IMG_SRC)) {
    console.warn("! hero-mobile.png not found — keeping the plain path");
    return null;
  }
  const dir = mkdtempSync(path.join(tmpdir(), "ictgolpo-build-"));
  const attempts = [
    { ext: "webp", mime: "image/webp", args: ["-resize", "1080x>", "-strip", "-quality", "80"] },
    { ext: "jpg", mime: "image/jpeg", args: ["-resize", "1080x>", "-strip", "-quality", "82"] },
  ];
  try {
    for (const a of attempts) {
      const out = path.join(dir, "hero." + a.ext);
      try {
        execFileSync("magick", [IMG_SRC, ...a.args, out], { stdio: "ignore" });
        const buf = readFileSync(out);
        console.log(`  image: ${a.ext.toUpperCase()} ${kb(buf.length)} (was ${kb(readFileSync(IMG_SRC).length)})`);
        return `data:${a.mime};base64,${buf.toString("base64")}`;
      } catch { /* try next format */ }
    }
    throw new Error("no usable image encoder");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/* ---------- 2. assemble ---------- */
const html = read(path.join(ROOT, "index.html"));
const fontDir = path.join(ROOT, "assets", "fonts");
const css = read(path.join(ROOT, "assets", "css", "app.css"))
  .replace(/url\("\.\.\/fonts\/([\w-]+)\.woff2"\)/g, (_, family) => {
    const data = readFileSync(path.join(fontDir, family + ".woff2"));
    return `/* ${read(path.join(fontDir, family + "-OFL.txt"))} */url("data:font/woff2;base64,${data.toString("base64")}")`;
  });
const dataUri = inlineImage();

let js = JS_ORDER.map((name) => read(path.join(ROOT, "assets", "js", name + ".js")));
if (dataUri) {
  // the only local image reference lives in views-public.js
  js = js.map((src) => src.split("assets/hero-mobile.png").join(dataUri));
}

const styleTag = `<style>\n${css}\n</style>`;

let out = html
  .replace(/<link rel="stylesheet" href="assets\/css\/app\.css[^"]*">/, () => styleTag)

  .replace(/<script src="assets\/js\/([a-z0-9-]+)\.js[^"]*"><\/script>/g, (_m, name) => {
    const idx = JS_ORDER.indexOf(name);
    if (idx < 0) throw new Error("unexpected script tag: " + name);
    return `<script>\n${js[idx]}\n</script>`;
  });

if (dataUri) out = out.split("assets/hero-mobile.png").join(dataUri);

if (out.includes("assets/css/app.css") || out.includes("assets/js/")) {
  throw new Error("bundle incomplete — a local asset reference survived inlining");
}

/* ---------- 3. stamp the build ---------- */
const stamp = new Date().toISOString().replace(/\.\d+Z$/, "Z");
out = out.replace(/<head>/, () =>
  `<head>\n<!-- single-file build: ${stamp} · source: index.html + assets/ (this snapshot is self-contained) -->`);

writeFileSync(OUT, out);
console.log(`\n  built: ${path.relative(ROOT, OUT)}  (${kb(Buffer.byteLength(out))})`);
console.log("  open it directly: file://" + OUT);
