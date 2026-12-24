// These examples use a single recorded cable test, the paired GPT-2 quality
// study, and the first synthetic invoice in the review desk.
export const formats = [
  { key: "FP32", size: 474.7, perplexity: 29.9511 },
  { key: "INT8", size: 128.64, perplexity: 30.2415 },
  { key: "INT4*", size: 69.73, perplexity: 33.7608 },
];
const cable = `<div class="example cable">
 <div class="meter"><span>Missing wire · 000</span><strong>Missed defect</strong></div>
 <div class="control-line"><span>Original</span><input id="split" aria-label="Reveal the original cable image" type="range" min="0" max="100" value="32"><span>Heatmap</span></div>
 <small>Score 1.741 · Threshold 1.993</small>
</div>`;
const weights = `<div class="example weights">
 <div class="modes" role="group" aria-label="GPT-2 comparison">
 <button aria-pressed="true" data-measure="size">File size</button>
 <button aria-pressed="false" data-measure="perplexity">Perplexity</button></div>
 <output>FP32 474.70 · INT8 128.64 · INT4* 69.73 MiB</output>
</div>`;
const invoice = `<div class="example invoice">
 <div class="meter"><span>INV-2300 · ₹2,945.00</span><strong>Needs review</strong></div>
 <div class="modes" role="group" aria-label="Compare candidate bank debits">
 <button aria-pressed="true" data-payment="0">Debit A</button>
 <button aria-pressed="false" data-payment="1">Debit B</button>
 </div><output>₹2,945.00 · 5 days later · Exact amount</output>
</div>`;
const example = { visionguard: cable, microinfer: weights, ledgerlens: invoice };
export function panels(projects, icons) {
  const { esc, icon, tags, pictures, link } = icons;
  const tabs = projects
    .map(
      (p, i) =>
        `<button type="button" data-scene="${i}" aria-controls="story-${p.id}"><b>0${i + 1}</b> ${esc(p.name)}</button>`,
    )
    .join("");
  const cards = projects
    .map(
      (p, i) => `<article class="feature ${p.id}" id="story-${p.id}" style="--order:${i}">
 <div class="feature-copy">
  <div class="index"><span>0${i + 1}</span> / ${esc(p.field)}</div>
  <h3><a href="projects/${p.id}/index.html">${p.name} ${icon("right")}</a></h3>
  <p>${esc(p.summary)}</p>${tags(p.tools.slice(0, 3))}
  <div class="scene-links"><a class="button" href="projects/${p.id}/index.html">Case study ${icon("right")}</a>${link(p, p.demo, "text-link")}</div>
 </div>
 <div class="demo-frame">
  <div class="art" aria-hidden="true">${pictures[p.id]}</div>
  ${example[p.id]}
 </div>
 </article>`,
    )
    .join("");
  return `<div class="scene-nav" role="group" aria-label="Jump to a featured project">${tabs}<span class="track"></span></div>
 <div class="features">${cards}</div>`;
}
