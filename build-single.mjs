#!/usr/bin/env node
/**
 * build-single.mjs — bundle the whole app into one portable HTML file.
 *
 * Inlines:
 *   assets/css/app.css        -> <style>
 *   assets/js/*.js (13 files) -> <script> in load order
 *   assets/hero-mobile.webp    -> compressed WebP data-URI
 *
 * Output: ict-golpo.html (open directly from disk — no server needed).
 * Pass a path to write elsewhere / make a shareable snapshot instead:
 *   node build-single.mjs ict-golpo-share-2026-11-23.html
 * The original index.html / assets are never modified.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "./scripts/check-i18n.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const arg = process.argv[2];
const OUT = path.resolve(ROOT, arg && arg !== "-" ? arg : "ict-golpo.html");
const IMG_SRC = path.join(ROOT, "assets", "hero-mobile.webp");
const JS_ORDER = ["data", "i18n", "app", "views-public", "views-student", "views-staff", "views-commerce", "views-exams", "views-course", "views-practice", "views-hub", "views-account"];

const read = (p) => readFileSync(p, "utf8");
const kb = (n) => (n / 1024).toFixed(1) + " KB";

/* Use the same optimized image for the served and standalone versions. */
const dataUri = "data:image/webp;base64," + readFileSync(IMG_SRC).toString("base64");

/* ---------- 2. assemble ---------- */
const html = read(path.join(ROOT, "index.html"));
const fontDir = path.join(ROOT, "assets", "fonts");
const css = read(path.join(ROOT, "assets", "css", "app.css"))
  .replace(/url\("\.\.\/fonts\/([\w-]+)\.woff2"\)/g, (_, family) => {
    const data = readFileSync(path.join(fontDir, family + ".woff2"));
    const lic = [family + "-OFL.txt", family + "-GPL.txt", family + "-LICENSE.txt"].find(f => existsSync(path.join(fontDir, f)));
    return `/* ${read(path.join(fontDir, lic))} */url("data:font/woff2;base64,${data.toString("base64")}")`;
  });
const js = JS_ORDER.map(name => read(path.join(ROOT, "assets", "js", name + ".js")));

const styleTag = `<style>\n${css}\n</style>`;

let out = html
  .replace(/<link rel="stylesheet" href="assets\/css\/app\.css[^"]*">/, () => styleTag)

  .replace(/<script src="assets\/js\/([a-z0-9-]+)\.js[^"]*"><\/script>/g, (_m, name) => {
    const idx = JS_ORDER.indexOf(name);
    if (idx < 0) throw new Error("unexpected script tag: " + name);
    return `<script>\n${js[idx]}\n</script>`;
  });

out = out.split("assets/hero-mobile.webp").join(dataUri);
out = out.replace(/(assets\/(?:favicon|ict-golpo|ict-study|img\/courses\/[\w-]+)\.svg)(?:\?v=\d+)?/g, (_, src) =>
  "data:image/svg+xml;base64," + readFileSync(path.join(ROOT, src)).toString("base64"));
// Payment images: invoice.sslcommerz.com/images/logo.png, securepay.sslcommerz.com/gwprocess/v4/image/gw/
// and www.dutchbanglabank.com/img/mlogo.png (Rocket).
out = out.replace(/assets\/(?:sslcommerz|img\/payments\/[\w-]+)\.png/g, src =>
  "data:image/png;base64," + readFileSync(path.join(ROOT, src)).toString("base64"));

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
