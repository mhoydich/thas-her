import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url)), read = (path) => readFileSync(root + path, "utf8");
const facts = JSON.parse(read("discovery.json"));
const pages = readdirSync(root + "public", { recursive: true }).map(String).filter((f) => f.endsWith("index.html")).map((f) => ({ path: "/" + f.replace(/index\.html$/, ""), html: read("public/" + f) }));
const open = pages.filter((p) => !/<meta name="robots" content="noindex">/.test(p.html));
const one = (html, pattern) => html.match(pattern)?.[1] ?? "";

test("public/ matches discovery.json", () => {
  execFileSync(process.execPath, [root + "scripts/discovery.mjs", "--check"], { stdio: "pipe" });
});

test("every page says what it is, once, at its own address", () => {
  const titles = new Set(), descriptions = new Set();
  for (const { path, html } of open) {
    const title = one(html, /<title>([^<]*)<\/title>/), description = one(html, /<meta name="description" content="([^"]*)"/);
    assert.ok(title.includes("THAS HER") && title.length <= 75, `${path}: ${title}`);
    assert.ok(description.length >= 50 && (path.startsWith("/thursday/") || description.length <= 170), `${path}: ${description.length}`);
    assert.doesNotMatch(html.replace(/On-chain is the next rung\./g, ""), /on-chain|signed on tezos/i, `${path} says a rating is on the chain`);
    assert.ok(!titles.has(title), `two pages are called ${title}`); titles.add(title);
    assert.ok(!descriptions.has(description), `${path} repeats a description`); descriptions.add(description);
    assert.equal(one(html, /<link rel="canonical" href="([^"]*)"/), `https://thasher.xyz${path}`);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, path);
  }
});

test("JSON-LD can be read, and only names pages and tools that are there", () => {
  const here = new Set(pages.map((p) => `https://thasher.xyz${p.path}`));
  for (const { path, html } of open) {
    const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    assert.ok(blocks.length, path);
    for (const [url] of JSON.stringify(blocks).matchAll(/https:\/\/thasher\.xyz\/[^"#]*/g)) assert.ok(here.has(url) || existsSync(`${root}public${new URL(url).pathname}`), `${path} names ${url}`);
  }
  const shop = read("public/tools/index.html");
  for (const tool of facts.tools) assert.ok(shop.includes(`id="${tool.id}"`), `the Pro Shop has no #${tool.id}`);
});

test("the sitemap lists every open page with a day, and nothing else", () => {
  const listed = [...read("public/sitemap.xml").matchAll(/<loc>https:\/\/thasher\.xyz([^<]*)<\/loc><lastmod>(\d{4}-\d\d-\d\d)<\/lastmod>/g)].map((m) => m[1]);
  assert.deepEqual([...listed].sort(), open.map((p) => p.path).sort());
});

test("robots.txt lets everyone in and llms.txt stays short", () => {
  assert.match(read("public/robots.txt"), /^User-agent: \*\nAllow: \/$/m);
  assert.doesNotMatch(read("public/robots.txt"), /^Disallow: \/$/m);
  assert.ok(read("public/llms.txt").length < 9000);
  assert.ok(read("public/index.html").includes('rel="describedby" href="/llms.txt"'));
  assert.ok(read("public/llms.txt").includes("Hollyglen Park in Hawthorne"));
});

test("no page uses the same id twice", () => {
  for (const { path, html } of pages) {
    const ids = [...html.replace(/<script[\s\S]*?<\/script>/g, "").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], path);
  }
});
