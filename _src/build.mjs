import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { motif, illustration } from "./graphics.mjs";
import { formats, panels } from "./showcase.mjs";
import { chip } from "./chip.mjs";
import { projects, domains, toolkit, identity as me } from "./projects.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const save = (file, content) => {
  const path = resolve(root, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(
    path,
    content
      .split("\n")
      .map((line) => line.trimEnd())
      .join("\n")
      .trimEnd() + "\n",
  );
};
const paths = {
  out: "M5 19 19 5M6 5h13v13",
  down: "M12 3v17m-7-7 7 7 7-7",
  right: "M3 12h18m-8-8 8 8-8 8",
  back: "M21 12H3m8-8-8 8 8 8",
  up: "M12 21V3m-7 7 7-7 7 7",
  pause: "M8 5v14m8-14v14",
  play: "m7 4 12 8-12 8Z",
  menu: "M3 7h18M3 17h18",
  close: "m5 5 14 14M5 19 19 5",
  chevron: "m6 9 6 6 6-6",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  copy: "M8 8h12v13H8zM4 16V3h12",
  check: "m4 12 5 5L20 6",
  filter: "M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8zm5 10h4v6h-4z",
  ml: "m4 7 8-5 8 5v10l-8 5-8-5ZM4 7l8 5 8-5m-8 5v10M8 4.5l8 5v5",
  data: "M3 20h18M5 16v-5m7 5V5m7 11V9M3 8l8-6 7 4 3-2",
  software: "m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",
  systems: "M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3",
  resume: "M5 2h9l5 5v15H5Zm8 0v6h6M9 12h6m-6 5h6",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
};
const icon = (name) =>
  `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round" stroke-linecap="round">${name === "github" ? '<path d="M9 21.5v-3c0-.9.3-1.6.8-2-3.8-.4-6-2-6-5.9 0-1.2.4-2.4 1.4-3.5-.4-1-.4-2.4.2-3.6 1.5 0 2.8.7 3.7 1.4a13 13 0 0 1 5.8 0c1-.7 2.2-1.4 3.7-1.4.6 1.2.6 2.6.2 3.6 1 1.1 1.4 2.3 1.4 3.5 0 3.9-2.2 5.5-6 5.9.5.4.8 1.1.8 2v3M9 19c-4 1.4-4.5-2.3-6.2-2.3"/>' : `<path d="${paths[name]}"/>`}<\/svg>`;
const esc = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const external = (url, title, cls = "link", symbol = "out") =>
  `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}${icon(symbol)}</a>`;
const source = (p) =>
  `https://github.com/${p.repo.includes("/") ? p.repo : "NullInTheHead/" + p.repo}`;
const href = (p, path) =>
  path.startsWith("https:")
    ? path
    : source(p) +
      (path.startsWith("tree:") ? "/tree/" : "/blob/") +
      (p.branch || "main") +
      "/" +
      encodeURI(path.replace(/^tree:/, ""));
const link = (p, pair, cls) => external(href(p, pair[1]), pair[0], cls);
const num = (n) => String(n).padStart(2, "0");
const tags = (tools) => `<ul class="tags">${tools.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
const label = (text) => `<span class="overline">${esc(text)}</span>`;
const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="40" viewBox="0 0 60 40" aria-hidden="true"><path d="M3 34V6h6l17 22V6h5v28h-6L8 12v22z" fill="#f1f7fb"/><path d="M57 10a13 13 0 1 0 0 20" stroke="#61f5d4" stroke-width="5.5" fill="none"/></svg>`;
save(
  "assets/icon.svg",
  logo
    .replace('viewBox="0 0 60 40"', 'viewBox="-6 -16 72 72"')
    .replace(
      "><path",
      '><rect x="-6" y="-16" width="72" height="72" rx="14" fill="#080f15"/><path',
    ),
);
function layout({ title, description, base = "", path = "", active = "projects", content }) {
  const home = base ? base + "index.html" : "";
  const nav = {
    home: "Home",
    projects: "Projects",
    domains: "Domains",
    about: "About",
    contact: "Contact",
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#070b10">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${me.site + path}">
<meta property="og:image" content="${me.site}assets/social.png">
<meta property="og:image:alt" content="Niharika Choudhary and a three-layer diagram of a direct-mapped cache">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="${base}assets/icon.svg">
<link rel="canonical" href="${me.site + path}">
<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}assets/fonts/space-grotesk.woff2">
<link rel="stylesheet" href="${base}assets/style.css">
<script defer src="${base}assets/site.js"></script>
${base ? "" : '<link rel="stylesheet" href="assets/showcase.css">\n<script defer src="assets/showcase.js"></script>'}
</head>
<body id="home">
<a class="skip" href="#content">Skip to content</a>
<header class="mast">
 <div class="wrap mast-inner">
  <a class="logo" href="${home}#home" aria-label="Niharika Choudhary, home">${logo}</a>
  <nav id="nav" aria-label="Main">${Object.entries(nav)
    .map(
      ([id, name]) =>
        `<a href="${home}#${id}"${id === active ? ' aria-current="location"' : ""}>${name}</a>`,
    )
    .join("")}</nav>
  <div class="actions">
   <button class="round motion" aria-label="Pause motion" title="Pause motion" hidden>${icon("pause")}${icon("play")}</button>
   ${external(base + me.resume, "Résumé", "button small")}
   <button class="round burger" aria-controls="nav" aria-expanded="false" aria-label="Open navigation" hidden>${icon("menu")}${icon("close")}</button>
  </div>
 </div>
</header>
<main id="content">
${content}
</main>
<footer><div class="wrap"><span>© 2026 ${me.name}</span><a href="#home">Back to top ${icon("up")}</a></div></footer>
</body>
</html>`;
}
function hero() {
  return `<section class="hero" aria-labelledby="intro">
 <canvas id="current" aria-hidden="true"></canvas>
 <div class="wrap hero-inner">
  <div class="hero-copy">
   <div class="eyebrow"><span></span>Computer Science &amp; AI</div>
   <h1 id="intro">Niharika<br><span>Choudhary</span><i>.</i></h1>
   <p>I build ML systems, data tools and web apps. Sometimes I take “full stack” all the way down to Verilog.</p>
   <div class="hero-actions"><a href="#projects" class="button primary">Explore projects ${icon("down")}</a>
    <a href="${me.github}" class="button" target="_blank" rel="noopener noreferrer">${icon("github")} GitHub ${icon("out")}</a>
    <a href="#contact" class="text-link">Get in touch ${icon("right")}</a>
   </div>
  </div>
  <figure class="instrument" aria-label="Interactive cache storage diagram">
   <div id="machine">${chip()}</div>
   <figcaption>
    <a href="projects/cache/index.html"><b>FIG. 01</b><span>Direct-mapped cache</span>${icon("out")}</a>
    <button id="step" type="button" hidden>Trace a read ${icon("play")}</button>
   </figcaption>
  </figure>
 </div>
</section>`;
}
const pictures = {
  visionguard: `<div class="vg-art"><div class="scan"><img src="assets/work/vg-image.webp" alt=""><img class="map" src="assets/work/vg-heat.webp" alt=""><span></span></div><i></i><i></i><i></i><i></i><b>PATCHCORE</b></div>`,
  microinfer: `<div class="mi-art"><div class="plot-title">GPT-2 <span>WEIGHTS / MiB</span></div>${formats.map(({ key, size: v, perplexity }, i) => `<div data-size="${v}" data-perplexity="${perplexity}" class="plot-row" style="--n:${i}"><span>${key}</span><div><i style="--w:${(v / 474.7) * 100}%"></i></div><b>${v.toFixed(2)}</b></div>`).join("")}<small>* CENTERED</small></div>`,
  ledgerlens: `<div class="ll-art"><div class="paper"><b>INVOICE</b><span>REVIEW / 100</span><hr><i></i><i></i><i></i><i></i><i></i><em></em></div><div class="review-tag">${icon("check")}<span><b>38</b> proposed</span></div><div class="review-tag pending">${icon("filter")}<span><b>62</b> to review</span></div></div>`,
};
const featured = projects.filter((p) => p.featured);
const domainItems = Object.entries(domains);
const inDomain = (id) => projects.filter((p) => p.domain === id);
function filters() {
  const options = (name, items) =>
    `<label>${name}<span class="select"><select name="${name.toLowerCase()}"><option value="">All ${name === "Technology" ? "technologies" : name === "Status" ? "statuses" : "types"}</option>${Array.from(
      new Set(items),
    )
      .sort()
      .map((t) => `<option>${esc(t)}</option>`)
      .join("")}</select>${icon("chevron")}</span></label>`;
  const domain = (id, title, count) =>
    `<button type="button" data-domain="${id}" aria-pressed="${!id}">${icon(id || "grid")}${title}<span>${num(count)}</span></button>`;
  return `<div class="filter" hidden>
<div class="disciplines" role="group" aria-label="Filter by domain">${domain("", "All work", projects.length)}${domainItems.map(([id, d]) => domain(id, d.short, inDomain(id).length)).join("")}</div>
<form id="filters">${options(
    "Technology",
    projects.flatMap((p) => p.tools),
  )}${options(
    "Type",
    projects.map((p) => p.type),
  )}${options(
    "Status",
    projects.map((p) => p.status),
  )}
<button type="reset" class="text-link" disabled>Clear filters ${icon("close")}</button></form>
<p class="results" role="status" id="results"></p>
</div>`;
}
function row(p) {
  return `<article id="row-${p.id}" class="project-row" data-id="${p.id}" data-featured="${Boolean(p.featured)}" data-tools="${esc(p.tools.join("|"))}" data-type="${esc(p.type)}" data-status="${esc(p.status)}">
 <div><h4><a href="projects/${p.id}/index.html">${esc(p.name)} ${icon("right")}</a></h4><p>${esc(p.summary)}</p></div>
 ${tags(p.tools.slice(0, 3))}
 <div class="row-meta"><span class="status">${p.status}</span>
 ${external(source(p), "GitHub", "row-link")}
 ${p.demo ? link(p, p.demo, "row-link") : ""}</div>
</article>`;
}
function home() {
  return layout({
    title: me.name + " — Computer Science & AI",
    active: "home",
    description:
      "Engineering projects in machine learning, analytics, software and computer architecture by Niharika Choudhary.",
    content: `${hero()}
 <section class="wrap section" id="projects" aria-labelledby="selected-heading"><div class="stage">
 <div class="section-head"><div>${label("01 / Featured projects")}<h2 id="selected-heading">Selected work<span>.</span></h2></div><a href="#domains" class="text-link all-link">All ${projects.length} projects ${icon("down")}</a></div>
 ${panels(featured, { esc, icon, tags, pictures, link })}</div>
 </section>
 <section class="section wrap library" id="domains" aria-labelledby="library-heading">
 <div class="section-head"><div>${label("02 / Domains")}<h2 id="library-heading">Project index<span>.</span></h2></div>
 <a id="random-study" class="text-link" aria-label="Surprise me with a case study from these results" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.1M12 12h.1M16 16h.1M8 16h.1M16 8h.1" stroke-width="3"/></svg> Surprise me</a></div>
 ${filters()}
 <div id="groups">${["data", "ml", "software", "systems"]
   .map(
     (id) => `<section class="group ${id}" data-group="${id}" aria-labelledby="group-${id}">
 <div class="group-heading"><span>${icon(id)}</span><div><h3 id="group-${id}">${esc(domains[id].title)}</h3><p>${esc(domains[id].note)}</p>
 ${id === "data" ? external(me.analyticsResume, "Data Analyst résumé", "link analytics-resume") : ""}</div>${motif(id)}</div>
 <div>${inDomain(id).map(row).join("")}</div>
 </section>`,
   )
   .join("")}</div>
 <div id="empty" hidden><h3>No matches. Even my side projects have limits.</h3><button class="button" type="reset" form="filters">Show all projects ${icon("right")}</button></div>
 </section>
 <section class="wrap section about" id="about" aria-labelledby="about-heading">
 <div class="about-copy">${label("03 / About")}<h2 id="about-heading">About me<span>.</span></h2>
 <p>I’m Niharika, a B.Tech student in Computer Science &amp; Artificial Intelligence at Newton School of Technology.</p>
 <p>My GitHub handle is NullInTheHead. My browser tabs would like to dispute that.</p>
 <p>I like questions that take me across a few layers of a system. “Why is this slow?” might end in a database query, a Python loop or a long afternoon with a CPU profiler.</p>
 <div class="inline-links">${external(me.resume, "AI/ML résumé")}${external(me.linkedin, "LinkedIn")}</div>
 </div><div class="toolkit"><h3>Technical toolkit</h3><dl>${toolkit.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>
 </section>
 <section id="contact" class="contact"><div class="wrap">${label("04 / Contact")}<h2>Get in touch<span>.</span></h2><p>I’m open to internships, collaborations and extremely specific bug reports.</p>
 <div class="email"><a href="mailto:${me.email}">${me.email} ${icon("out")}</a><button class="round" id="copy" aria-label="Copy email address" title="Copy email address" hidden>${icon("copy")}${icon("check")}</button></div>
 <span role="status" id="copy-state"></span>
 <div class="inline-links">${external(me.github, "GitHub")}${external(me.linkedin, "LinkedIn")}${external(me.resume, "AI/ML résumé")}</div>
 </div></section>`,
  });
}
function pipeline(p) {
  return `<ol class="pipeline">${p.pipeline.map((step, i) => `<li style="--step:${i}"><span>${num(i + 1)}</span>${esc(step)}${i < 3 ? icon("right") : ""}</li>`).join("")}</ol>`;
}
function figure(file, caption, alt) {
  const src = `../../assets/work/${file.endsWith(".png") ? file : file + ".webp"}`;
  return `<figure class="evidence"><a href="${src}" target="_blank" rel="noopener noreferrer" aria-label="Open larger image of ${esc(alt)}"><img loading="lazy" src="${src}" alt="${esc(alt)}"></a><figcaption>${esc(caption)}</figcaption></figure>`;
}
function detail(p, i) {
  const next = projects[(i + 1) % projects.length];
  const section = (title, text, extra = "") =>
    `<section class="part"><h2>${esc(title)}</h2><p>${esc(text)}</p>${extra}</section>`;
  return layout({
    title: p.name + " — " + me.name,
    base: "../../",
    path: `projects/${p.id}/`,
    description: p.summary,
    content: `<article class="case ${p.domain}">
 <div class="wrap case-head">
 <a href="../../index.html#row-${p.id}" class="text-link">${icon("back")} Project index</a>
 <div class="case-grid"><div><div class="byline">${icon(p.domain)} ${esc(p.field)} <span>/</span> ${esc(p.status)} ${p.team ? "<span>/</span> Team project" : ""}</div>
 <h1>${esc(p.name)}<i>.</i></h1>
 <p class="lead">${esc(p.summary)}</p>
 <div class="inline-links">${p.demo ? link(p, p.demo, "button primary") : ""}${external(source(p), "GitHub repository", "button")}</div>${p.demoNote ? `<p class="demo-note">${esc(p.demoNote)}</p>` : ""}
 </div><div class="case-graphic ${p.id}">${p.featured ? `<div class="art" aria-hidden="true">${pictures[p.id].replaceAll('src="assets/', 'src="../../assets/')}</div>` : illustration(p)}</div></div>
 <dl class="stats">${p.stats.map(([v, k]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
 </div>
 <div class="wrap story">
 <aside><div>${label("Project details")}<p>${esc(domains[p.domain].title)}</p>${tags(p.tools)}</div>
 <div>${label("Explore the work")}<div class="references">${p.links.map((pair) => link(p, pair)).join("")}</div></div></aside>
 <div class="narrative">
 ${section(p.question, p.problem)}
 ${section("My contribution", p.role)}
 <section class="part"><h2>Architecture</h2>${pipeline(p)}</section>
 ${section("Implementation", p.build, p.image ? figure(p.image, p.caption, p.alt) : "")}
 ${section("Design decisions", p.choice)}
 ${section("Evaluation & results", p.result)}
 ${p.extra ? figure(p.extra[0], p.extra[1], p.extra[1]) : ""}
 ${section("Limitations", p.limit)}
 ${section("What I’d test next", p.next)}
 </div></div>
 <div class="wrap next"><a href="../${next.id}/index.html">${label("Next project")}<span>${esc(next.name)} ${icon("right")}</span></a></div>
 </article>`,
  });
}
save("index.html", home());
projects.forEach((p, i) => save(`projects/${p.id}/index.html`, detail(p, i)));
save(
  "404.html",
  layout({
    title: "Page not found — " + me.name,
    base: "/DA-Portfolio/",
    path: "404.html",
    description: "This page could not be found.",
    content: `<section class="wrap lost">${label("404 / Page not found")}<h1>Cache miss<i>.</i></h1><p>I checked main memory too. No luck. The projects are still here.</p><a class="button primary" href="/DA-Portfolio/#projects">Explore projects ${icon("right")}</a></section>`,
  }),
);
console.log("Built " + projects.length + " case studies, home page, icon and 404 page.");
