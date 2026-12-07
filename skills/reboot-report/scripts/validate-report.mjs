#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const templatePath = fileURLToPath(new URL("../assets/template.html", import.meta.url));

const EXAMPLE_BLOCK_FINGERPRINTS = [
  {
    section: "cover (slide 1)",
    phrases: ["ETH01-01 重启现状分析", "CANGO · 埃塞俄比亚", "06/22 全天 + 06/23 部分"],
  },
  {
    section: "core findings (slide 2)",
    phrases: ["06/22 全场共 2,397 次重启", "近九成重启打在健康矿机上", "零算力矿机重启了 218 次"],
  },
  {
    section: "revenue analysis (slide 16)",
    phrases: ["预计每月挽回约 $10,000", "单台矿机 272 TH", "2,123 次 × 约 10 分钟"],
  },
  {
    section: "recommendations (slide 17)",
    phrases: ["限电恢复后，健康矿机被批量重启，每天约 2,123 台", "零算力矿机重启无效，218 次无一恢复"],
  },
];

const countMatches = (input, pattern) => input.match(pattern)?.length ?? 0;

const normalizeVisibleText = (documentHtml) =>
  documentHtml
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const reportPath = process.argv[2];
if (!reportPath) {
  console.error("Usage: node validate-report.mjs <report.html>");
  process.exit(2);
}

const absolutePath = resolve(reportPath);
const [html, template] = await Promise.all([
  readFile(absolutePath, "utf8"),
  readFile(templatePath, "utf8"),
]);
const failures = [];

if (html === template) {
  failures.push("report is identical to the bundled example template");
}

const minHtmlCommentCount = countMatches(template, /<!--[\s\S]*?-->/g);
const htmlCommentCount = countMatches(html, /<!--[\s\S]*?-->/g);
if (htmlCommentCount < minHtmlCommentCount) {
  failures.push(
    `expected at least ${minHtmlCommentCount} preserved HTML comments, found ${htmlCommentCount}`,
  );
}

const minCssCommentCount = countMatches(template, /\/\*[\s\S]*?\*\//g);
const cssCommentCount = countMatches(html, /\/\*[\s\S]*?\*\//g);
if (cssCommentCount < minCssCommentCount) {
  failures.push(
    `expected at least ${minCssCommentCount} preserved CSS comments, found ${cssCommentCount}`,
  );
}

const slidePattern = /<section\s+class=["'][^"']*\bslide\b[^"']*["']/g;
const minSlideCount = countMatches(template, slidePattern);
const slideCount = countMatches(html, slidePattern);
if (slideCount < minSlideCount) {
  failures.push(`expected at least ${minSlideCount} slides, found ${slideCount}`);
}

const visibleText = normalizeVisibleText(html);
for (const { section, phrases } of EXAMPLE_BLOCK_FINGERPRINTS) {
  if (phrases.every((phrase) => visibleText.includes(phrase))) {
    failures.push(`report still contains unreplaced bundled example content in ${section}`);
  }
}

if (!/<html\b[^>]*\blang=/i.test(html)) failures.push("missing html lang attribute");
if (!/<meta\b[^>]*\bname=["']viewport["']/i.test(html)) failures.push("missing viewport metadata");
if (!/<title>[^<]+<\/title>/i.test(html)) failures.push("missing non-empty title");

if (failures.length > 0) {
  console.error(`Report validation failed for ${absolutePath}:`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(
  JSON.stringify({
    ok: true,
    path: absolutePath,
    slideCount,
  }),
);
