import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../public/${path}`, import.meta.url), "utf8");
const between = (s, a, b) => { const i = s.indexOf(a); assert.ok(i >= 0, a); return s.slice(i, s.indexOf(b, i)); };
const shop = read("tools/index.html"), copies = [read("index.html"), read("issue-021/index.html"), shop];
const E = new Function(`${between(shop, "/* light engine: start", "/* light engine: end")}; return { crossing, change, compare, lightEnd };`)();
const at = (h, m) => h * 60 + m, day = (y, m, d) => Date.UTC(y, m - 1, d);
const LA = { lat: 33.919, lon: -118.416, tz: "America/Los_Angeles" };

test("every copy of The Late Light is the same script", () => {
  const scripts = copies.filter((html) => html.includes("(function theLateLight(){")).map((html) => between(html, "(function theLateLight(){", "\n  })();"));
  assert.ok(scripts.length >= 2);
  assert.equal(new Set(scripts).size, 1);
});

test("sunrise, sunset and dusk match the US Naval Observatory within a minute", () => {
  // aa.usno.navy.mil/api/rstt/oneday, read December 31, 2026
  for (const [lat, lon, tz, d, rise, set, dusk] of [
    [LA.lat, LA.lon, LA.tz, day(2028, 3, 10), at(6, 10), at(17, 58), at(18, 23)],
    [LA.lat, LA.lon, LA.tz, day(2028, 3, 13), at(7, 6), at(19, 0), at(19, 25)],
    [61.218, -149.9, "America/Anchorage", day(2027, 12, 21), at(10, 14), at(15, 41), at(16, 44)],
    [21.307, -157.858, "Pacific/Honolulu", day(2027, 9, 5), at(6, 16), at(18, 44), at(19, 6)],
    [44.978, -93.265, "America/Chicago", day(2028, 11, 6), at(6, 59), at(16, 54), at(17, 25)],
    [-33.87, 151.21, "Australia/Sydney", day(2027, 1, 10), at(5, 55), at(20, 10), at(20, 38)],
  ]) for (const [zenith, side, want] of [[90.833, -1, rise], [90.833, 1, set], [96, 1, dusk]]) assert.ok(Math.abs(E.crossing(lat, lon, tz, d, zenith, side) - want) <= 1, `${tz} ${want}`);
});

test("the change is found where there is one, and nowhere else", () => {
  // 2025, because that year is settled whatever Congress does next
  assert.deepEqual(E.change(2025, LA.tz, 1), { day: day(2025, 3, 9), by: 60 });
  assert.deepEqual(E.change(2025, LA.tz, -1), { day: day(2025, 11, 2), by: 60 });
  assert.deepEqual(E.change(2025, "Australia/Lord_Howe", 1), { day: day(2025, 10, 5), by: 30 });
  for (const tz of ["America/Phoenix", "Pacific/Honolulu"]) assert.equal(E.change(2025, tz, 1), null);
});

test("it compares two work evenings, and never counts a game in the dark", () => {
  const r = E.compare(LA, 2025, at(17, 55), 15, false);
  assert.equal(r.before.day, day(2025, 3, 7)); assert.equal(r.after.day, day(2025, 3, 10));
  assert.deepEqual([r.before.games, r.after.games], [0, 4]);
  const late = E.compare(LA, 2025, at(20, 20), 15, false); assert.equal(late.after.games, 0); assert.equal(late.first, null);
  const phoenix = E.compare({ lat: 33.448, lon: -112.074, tz: "America/Phoenix" }, 2025, at(17, 55), 15, false);
  assert.equal(phoenix.changes, false); assert.ok(phoenix.after.end - phoenix.before.end < 10);
});

test("midnight sun and polar night don't break it", () => {
  const north = { lat: 78, lon: 15, tz: "Arctic/Longyearbyen" };
  assert.equal(E.lightEnd(north, day(2025, 6, 20), false), Infinity);
  assert.equal(E.lightEnd(north, day(2025, 12, 20), false), -Infinity);
  assert.equal(E.lightEnd({ lat: 61.218, lon: -149.9, tz: "America/Anchorage" }, day(2025, 6, 20), true), Infinity);
});

test("the sponsor is named with its owner beside the tool", () => {
  for (const html of copies) if (html.includes("(function theLateLight(){")) assert.match(between(html, 'id="latelight"', "</section>"), /Sponsored by[\s\S]{0,140}?Office Noun[\s\S]{0,30}?Same owner as this zine/i);
});
