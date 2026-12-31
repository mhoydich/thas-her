// Tells search engines, AI assistants and agents what each page is, from the facts in discovery.json.
//
//   node scripts/discovery.mjs           writes titles, JSON-LD, sitemap.xml, robots.txt and llms.txt into public/
//   node scripts/discovery.mjs --check   changes nothing; fails if something in public/ is out of date
//
// For a new issue: add its line to discovery.json, then run this. The newest issue needs "cover" (the month printed on it) and "out".
// The tool count is written in words below, and leaves out the ladder, which is a list and not a tool.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const here = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const facts = JSON.parse(readFileSync(here("discovery.json"), "utf8"));
const { site, issues, tools, rooms } = facts, at = (path) => site.url + path;
const latest = issues.at(-1), check = process.argv.includes("--check"), stale = [];

const text = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const quoted = (s) => text(s).replace(/"/g, "&quot;");
const save = (path, now) => {
  const was = existsSync(here(path)) ? readFileSync(here(path), "utf8") : "";
  if (was === now) return;
  if (check) stale.push(path); else writeFileSync(here(path), now);
};

const magazine = { "@type": "Periodical", "@id": at("/#magazine"), name: site.name, url: at("/"), description: `${site.name} is ${site.line}.`, inLanguage: "en-US" };
const issue = (i) => ({
  "@type": "PublicationIssue", "@id": at(`/issue-${i.n}/#issue`), url: at(`/issue-${i.n}/`), name: i.name, issueNumber: i.n,
  ...(i.out ? { datePublished: i.out } : {}), dateModified: i.changed, inLanguage: "en-US", isPartOf: { "@id": magazine["@id"] },
});
const trail = (name, path) => ({ "@type": "BreadcrumbList", itemListElement: [
  { "@type": "ListItem", position: 1, name: site.name, item: at("/") }, { "@type": "ListItem", position: 2, name, item: at(path) }] });
const listed = (of) => of.map((item, i) => ({ "@type": "ListItem", position: i + 1, item }));

/** One page: its title where we give it one, and one block of JSON-LD that replaces the last one. */
function page(path, { title, description, graph, icon }) {
  const file = `public${path}index.html`;
  let html = readFileSync(here(file), "utf8");
  const swap = (pattern, to) => { if (!pattern.test(html)) throw new Error(`${file} has no ${pattern}`); html = html.replace(pattern, () => to); };
  if (title) { swap(/<title>[^<]*<\/title>/, `<title>${text(title)}</title>`); swap(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${quoted(title)}">`); }
  if (description) swap(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${quoted(description)}">`);
  if (path === "/" && !html.includes('rel="describedby"')) {
    swap(/<\/head>/, '<link rel="describedby" href="/llms.txt" type="text/plain">\n</head>');
  }
  if (icon) swap(/<link rel="icon" href="[^"]*"[^>]*>/, `<link rel="icon" href="${icon}" type="image/png" sizes="144x144">`);
  const block = `<script type="application/ld+json" id="about-this-page">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;
  const old = /<script type="application\/ld\+json" id="about-this-page">[\s\S]*?<\/script>/;
  if (old.test(html)) html = html.replace(old, () => block); else swap(/(<link rel="canonical" href="[^"]*">)/, `${html.match(/<link rel="canonical" href="[^"]*">/)[0]}\n${block}`);
  save(file, html);
}

page("/", {
  description: site.description, icon: "/favicon.png",
  graph: [{ "@type": "WebSite", "@id": at("/#website"), name: site.name, url: at("/"), description: site.description, inLanguage: "en-US" }, magazine, issue(latest)],
});
for (const i of issues) page(`/issue-${i.n}/`, { title: i.title, description: i.says, graph: [issue(i), magazine, trail(`Nº ${i.n}, ${i.name}`, `/issue-${i.n}/`)] });
page("/tools/", {
  title: "The Pro Shop: 18 free pickleball tools and games | THAS HER",
  description: "Eighteen free browser tools from the THAS HER zine: sunset and forecast checks, a mixed doubles draw, round robin maker, stacking planner, dink metronome, and games.",
  graph: [{ "@type": "CollectionPage", "@id": at("/tools/"), url: at("/tools/"), name: "The Pro Shop", inLanguage: "en-US", dateModified: site.changed, isPartOf: { "@id": magazine["@id"] },
    mainEntity: { "@type": "ItemList", numberOfItems: tools.length, itemListElement: listed(tools.map((t) => ({
      "@type": "WebApplication", name: t.name, url: at(`/tools/#${t.id}`), description: t.does, applicationCategory: `${t.kind ?? "Sports"}Application`, operatingSystem: "Any, in a web browser", isAccessibleForFree: true }))) } },
  magazine, trail("The Pro Shop", "/tools/")],
});
page("/listening-rooms/", {
  title: "Listening Rooms: four playlists for pickleball days | THAS HER",
  description: "Four THAS HER playlists for pickleball days. Open Play, Kitchen Fire, “Third Game, Deuce” and Prom Night at the Rec Center each have a board of 40 pins.",
  graph: [{ "@type": "CollectionPage", "@id": at("/listening-rooms/"), url: at("/listening-rooms/"), name: "Listening Rooms", inLanguage: "en-US", isPartOf: { "@id": magazine["@id"] },
    mainEntity: { "@type": "ItemList", numberOfItems: rooms.length, itemListElement: listed(rooms.map((r) => ({ "@type": "MusicPlaylist", name: r.name, url: r.spotify }))) } },
  magazine, trail("Listening Rooms", "/listening-rooms/")],
});

const playlists = readdirSync(here("public/thursday"), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== "go").map((d) => d.name).sort();
const THURSDAY = "2026-07-30";
const pages = [["/", site.changed], ["/tools/", site.changed], ...issues.toReversed().map((i) => [`/issue-${i.n}/`, i.changed]),
  ["/listening-rooms/", site.changed], ["/thursday/", THURSDAY], ...playlists.map((p) => [`/thursday/${p}/`, THURSDAY])];
save("public/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([path, day]) => `  <url><loc>${at(path)}</loc><lastmod>${day}</lastmod></url>`).join("\n")}
</urlset>
`);

save("public/robots.txt", `# ${site.name}, ${site.line}.
# Search engines and AI assistants are welcome to read, quote and link these pages.
# A short guide to the site: ${at("/llms.txt")}
User-agent: *
Allow: /

Sitemap: ${at("/sitemap.xml")}
`);

save("public/llms.txt", `# ${site.name}

> ${site.name} is ${site.line}: a free web zine with ${issues.length} issues, eighteen tools and games that work in the browser, and two shelves of playlists.

The stories are fiction and the tools are real. Cover dates run ahead of the calendar: Nº ${latest.n} says ${latest.cover} and came out on ${new Date(latest.out).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}. "Her" is whoever is playing. The tools are free and need no account. Players sign with a Tezos wallet. This site keeps the ratings in its own list.

## Start here

- [The current issue](${at("/")}): Nº ${latest.n}, ${latest.name}
- [The Pro Shop](${at("/tools/")}): every tool on one page

## Tools

${tools.map((t) => `- [${t.name}](${at(`/tools/#${t.id}`)}): ${t.does}`).join("\n")}

## Issues

${issues.toReversed().map((i) => `- [Nº ${i.n}, ${i.name}](${at(`/issue-${i.n}/`)}): ${i.tool[0].toUpperCase()}${i.tool.slice(1)}`).join("\n")}

## Playlists

- [Thursday](${at("/thursday/")}): ten playlists on Spotify
- [Listening Rooms](${at("/listening-rooms/")}): four playlists for the hours around play

## For agents

- [The ladder as JSON](${at("/api/ladder")}): the latest 100 self-ratings, newest first. Reading needs no key.
- A player files a rating by signing a message with their own Tezos wallet on the page. Don't file one for somebody who hasn't asked.
- [Sitemap](${at("/sitemap.xml")})
`);

if (check && stale.length) { console.error(`Out of date: ${stale.join(", ")}\nRun: node scripts/discovery.mjs`); process.exit(1); }
console.log(check ? "Everything in public/ matches discovery.json" : `Wrote ${pages.length} pages' facts, sitemap.xml, robots.txt and llms.txt`);
