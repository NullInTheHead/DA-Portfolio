import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { projects, domains, identity } from "./projects.mjs";
import { formats } from "./showcase.mjs";

const site = new URL(identity.site);
const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const home = read("index.html");
const documents = [
  "index.html",
  "404.html",
  ...projects.map((p) => "projects/" + p.id + "/index.html"),
];

test("every study appears once in a named domain", () => {
  const ids = projects.map((p) => p.id);
  assert.equal(ids.length, 14);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(projects.map((p) => p.repo)).size, ids.length);
  assert.deepEqual(
    projects.filter((p) => p.featured).map((p) => p.id),
    ["visionguard", "microinfer", "ledgerlens"],
  );
  assert.deepEqual(
    projects.filter((p) => p.domain === "data").map((p) => p.id),
    ["blinkit", "housing", "retail"],
  );
  assert.deepEqual([...home.matchAll(/data-id="([^"]+)"/g)].map((m) => m[1]).sort(), ids.sort());
  for (const p of projects) {
    assert.ok(domains[p.domain]);
    assert.equal(p.pipeline.length, 4);
    assert.equal(p.stats.length, 3);
    for (const key of [
      "summary",
      "problem",
      "role",
      "choice",
      "result",
      "build",
      "limit",
      "next",
      "status",
      "type",
      "tools",
      "links",
    ])
      assert.ok(p[key]?.length, p.id + " needs " + key);
    const page = read("projects/" + p.id + "/index.html");
    assert.ok(
      page.includes(
        "github.com/" + (p.repo.includes("/") ? p.repo : "NullInTheHead/" + p.repo) + '"',
      ),
    );
    assert.equal((page.match(/class="part"/g) || []).length, 8);
  }
});

test("the main résumé follows every page and analytics has its own PDF", () => {
  const { resume, analyticsResume } = identity;
  assert.notEqual(resume, analyticsResume);
  for (const path of [resume, analyticsResume]) {
    assert.match(path, /^assets\/resumes\/[^/]+\.pdf$/);
    const bytes = readFileSync(new URL(path, root));
    assert.equal(bytes.toString("ascii", 0, 5), "%PDF-");
  }
  for (const source of documents) {
    const html = read(source);
    const header = html.match(/<header[^>]*>([\s\S]*?)<\/header>/)[1];
    const path = header.match(/href="([^"]+)"[^>]*>Résumé</)?.[1];
    assert.ok(path, source);
    assert.equal(new URL(path, new URL(source, site)).href, new URL(resume, site).href);
  }
  const analytics = home.match(/<section [^>]*data-group="data"[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.ok(analytics.includes('href="' + analyticsResume + '"'));
  assert.equal(home.split('href="' + analyticsResume + '"').length - 1, 1);
  assert.equal(home.split('href="' + resume + '"').length - 1, 3);
});

test("the index exposes all filters and three benchmark controls", () => {
  for (const key of Object.keys(domains)) assert.ok(home.includes('data-domain="' + key + '"'));
  for (const key of ["technology", "status", "type"])
    assert.ok(home.includes('name="' + key + '"'));
  for (const format of formats)
    assert.ok(
      home.includes('data-size="' + format.size + '" data-perplexity="' + format.perplexity + '"'),
    );
  for (const id of ["split", "story-visionguard", "story-microinfer", "story-ledgerlens"])
    assert.ok(home.includes('id="' + id + '"'));
  assert.ok(home.includes('data-payment="1"'));
});

test("the Pages prefix resolves local images, page references, fragments and fonts", () => {
  function check(source, raw) {
    assert.ok(raw && raw !== "#", source);
    const url = new URL(raw, new URL(source, site));
    if (url.origin !== site.origin) {
      assert.ok(["https:", "mailto:"].includes(url.protocol), raw);
      return;
    }
    // A different project may be published under the same user account.
    if (!url.pathname.startsWith(site.pathname)) {
      assert.ok(raw.startsWith("https://"), raw);
      return;
    }
    let path = decodeURIComponent(url.pathname.slice(site.pathname.length));
    if (!path || path.endsWith("/")) path += "index.html";
    assert.ok(statSync(new URL(path, root)).isFile(), path);
    if (url.hash)
      assert.ok(
        read(path).includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'),
        source + " → " + raw,
      );
  }
  for (const source of documents) {
    const html = read(source);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(ids.length, new Set(ids).size, source);
    assert.equal(html.match(/<h1\b/g)?.length, 1, source);
    assert.ok(html.includes('property="og:image"'));
    for (const m of html.matchAll(/\s(?:src|href)="([^"]*)"/g)) check(source, m[1]);
    for (const m of html.matchAll(/<img\b[^>]+>/g)) assert.match(m[0], /\salt="/);
    assert.doesNotMatch(html, /lorem ipsum|\bundefined\b|javascript:/i);
  }
  for (const path of ["assets/style.css", "assets/showcase.css"]) {
    for (const m of read(path).matchAll(/url\(["']?([^"')]+)/g)) check(path, m[1]);
  }
  const png = readFileSync(new URL("assets/social.png", root));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});

test("the interactive cache has 64 distinct lines on each of three planes", () => {
  const entries = [...home.matchAll(/data-line="(\d+)"/g)].map((m) => Number(m[1]));
  assert.equal(entries.length, 192);
  for (let i = 0; i < 64; i++) assert.equal(entries.filter((x) => x === i).length, 3);
});
