import { readFileSync, readdirSync } from "node:fs";
import { runInNewContext } from "node:vm";

// Read the actual browser dictionaries, including multiple entries on one line.
const js = new URL("../assets/js/", import.meta.url);
const source = file => readFileSync(new URL(file, js), "utf8");
const window = {};
runInNewContext(source("i18n.js"), { window });
const { en, bn } = window.I18N;
const issues = [];
const slots = text => (text.match(/\{\w+\}/g) || []).sort().join(",");
const keys = new Set([...Object.keys(en), ...Object.keys(bn)]);
for (const key of keys) {
  for (const [locale, dict] of Object.entries({ en, bn })) {
    // English needs no suffix after the checkout consent links.
    if (locale === "en" && key === "co.agreeB" && dict[key] === "") continue;
    if (typeof dict[key] !== "string" || !dict[key].trim()) issues.push(`${locale}: missing ${key}`);
  }
  if (slots(en[key] || "") !== slots(bn[key] || "")) issues.push(`Placeholder mismatch: ${key}`);
}

// Literal calls can be verified even if both dictionaries are missing a key.
// Constructed keys and hardcoded copy still require a rendered-page audit.
const calls = /\b(?:t|t2)\(\s*["']([\w.-]+)["']\s*[,)]/g;
for (const file of readdirSync(js).filter(name => name.endsWith(".js"))) {
  const text = source(file);
  for (const match of text.matchAll(calls)) {
    if (!keys.has(match[1])) issues.push(`${file}:${text.slice(0, match.index).split("\n").length}: unknown ${match[1]}`);
  }
}
if (issues.length) throw new Error(issues.join("\n"));
console.log(`EN/BN: ${keys.size} paired keys; placeholders and literal lookups checked.`);
