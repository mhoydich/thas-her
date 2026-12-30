import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../public/${path}`, import.meta.url), "utf8");
const between = (s, a, b) => { const i = s.indexOf(a); assert.ok(i >= 0, a); return s.slice(i, s.indexOf(b, i)); };
const shop = read("tools/index.html"), copies = [read("index.html"), read("issue-020/index.html"), shop];
const engine = new Function(`${between(shop, "/* draw engine: start", "/* draw engine: end")}; return { parseHat, pairUp, bracket, lemonade, settle };`)();
const below = (n) => Math.floor(Math.random() * n), hat = (...names) => engine.parseHat(names.join("\n"));

test("every copy of The Draw is the same script", () => {
  const scripts = copies.filter((html) => html.includes("(function theDraw(){")).map((html) => between(html, "(function theDraw(){", "\n  })();"));
  assert.ok(scripts.length >= 2);
  assert.equal(new Set(scripts).size, 1);
});

test("couples are kept apart, nobody draws themselves, and nobody is lost", () => {
  const A = hat("Ann", "Bea", "Cy", "Loaner"), B = hat("Al", "Bo", "", "Loaner", "Eve");
  for (let i = 0; i < 2000; i++) {
    const { teams, left } = engine.pairUp(A, B, true, below), names = [...teams.flat(), ...left].sort();
    assert.deepEqual(names, ["Al", "Ann", "Bea", "Bo", "Cy", "Eve", "Loaner", "Loaner"]);
    for (const pair of ["Ann,Al", "Bea,Bo", "Loaner,Loaner"]) assert.ok(!teams.some((t) => t.join() === pair), pair);
  }
  assert.equal(engine.pairUp(hat("Ann"), hat("Al"), true, below), null);
  assert.deepEqual(hat("Sarah", "sarah").map((x) => x.name), ["Sarah", "sarah 2"]);
  assert.deepEqual(hat("Sarah", "sarah", "sarah 2").map((x) => x.name), ["Sarah", "sarah 3", "sarah 2"]);
  assert.equal(hat("abcdefghijklmnopqrstuvwxyz1🎾x")[0].name.at(-1), "\udfbe");
});

test("every bracket from 2 to 16 pairs plays to one winner", () => {
  for (let n = 2; n <= 16; n++) for (let t = 0; t < 40; t++) {
    const wins = {}, log = [];
    let br, open;
    while ((open = (br = engine.bracket(n, wins)).rounds.flat().filter((m) => !m.bye && m.w === null && m.a !== null && m.b !== null)).length) {
      const m = open[below(open.length)]; wins[m.k] = below(2) ? m.a : m.b; log.push(m.k);
    }
    assert.notEqual(br.champ, null);
    assert.equal(log.length, n - 1);
    assert.ok(!br.rounds[0].some((m) => m.a === -1 && m.b === -1), "a bye never meets a bye");
    const out = engine.lemonade(br, log);
    assert.equal(new Set(out).size, out.length);
    assert.ok(!out.includes(br.champ));
  }
});

test("a damaged save can't break the page", () => {
  const { wins, log } = engine.settle(3, { "0-0": 0, "0-1": 1, "9-9": 4, "1-0": 7 }, ["constructor", "0-0", "0-1", "0-1", "__proto__"]);
  assert.deepEqual([{ ...wins }, log], [{ "0-1": 1 }, ["0-1"]]);
  assert.deepEqual(engine.lemonade(engine.bracket(3, wins), ["toString", "0-0", ...log]), [2]);
});

test("the sponsor is named with its owner wherever it appears", () => {
  for (const html of copies) {
    if (!html.includes("(function theDraw(){") && !html.includes("officenoun.xyz")) continue; // a later front page has its own sponsor, or none
    assert.match(html, /Sponsored by[\s\S]{0,140}?Office Noun[\s\S]{0,30}?Same owner as this zine/i);
    for (const [a] of html.matchAll(/<a [^>]*officenoun\.xyz[^>]*>/g)) assert.match(a, /rel="sponsored noopener"/);
  }
});
