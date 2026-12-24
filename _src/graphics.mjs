// Each motif is an original vector drawing. IDs are scoped to a single instance.
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");
const path = (d, attrs = "") => `<path d="${d}" ${attrs}/>`;
const point = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`;
const wire = (d, delay) =>
  path(d, 'opacity=".28"') + path(d, `class="flow" style="--delay:-${delay}s" pathLength="100"`);

function network(id) {
  const sizes = [6, 9, 7, 3];
  const layers = sizes.map((n, i) =>
    Array.from({ length: n }, (_, j) => [42 + i * 90, 104 + (j - (n - 1) / 2) * 20]),
  );
  const connections = layers
    .slice(1)
    .map((layer, i) =>
      layer
        .map(([x, y], j) => {
          const prev = layers[i];
          return repeat(3, (k) => {
            const [a, b] = prev[(j + 3 * k) % prev.length];
            const d = `M${a} ${b} C${a + 46} ${b} ${x - 46} ${y} ${x} ${y}`;
            return k === 0 ? wire(d, (j + i) / 3) : path(d, 'opacity=".18"');
          });
        })
        .join(""),
    )
    .join("");
  return (
    connections +
    layers
      .map((layer, i) =>
        layer
          .map(
            ([x, y], j) => `<g class="node" style="--delay:-${(i + j) * 0.27}s">
 <circle cx="${x}" cy="${y}" r="9" opacity=".17" fill="url(#${id}-light)"/>
 ${point(x, y, 3.5)}</g>`,
          )
          .join(""),
      )
      .join("")
  );
}

function histogram(id) {
  // Number of orders per month in exports/df_monthly_summary.csv.
  const series = [270, 252, 371, 479, 539, 480, 500, 536, 509, 501, 295, 268];
  return series
    .map((v, i) => {
      const x = 30 + i * 24,
        y = 176,
        h = +(v / 4.35).toFixed(2);
      return `<g transform="translate(${x} ${y})"><g class="column" style="--col:${i}">
  <path d="M0 0v-${h}l9 -5 13 5v${h}l-9 5Z" fill="url(#${id}-wash)" stroke-width=".8"/>
  <path d="M0 -${h}l9 -5 13 5 -9 5Z" fill="currentColor" opacity=".8"/>
  <path d="M13 5v-${h}" opacity=".55"/></g></g>`;
    })
    .join("");
}

function software(id) {
  return repeat(
    3,
    (
      i,
    ) => `<g transform="translate(${55 + i * 32} ${25 + i * 20})"><g class="window" style="--delay:-${i * 1.2}s">
 <rect x="0" y="0" width="184" height="118" rx="9" fill="#101222"/>
 <rect width="184" height="118" rx="9" fill="url(#${id}-wash)"/>
 ${repeat(3, (j) => point(13 + j * 9, 11, 1.6))}
 <path d="M0 22h184M42 22v96" opacity=".45"/>
 ${repeat(4, (j) => path(`M11 ${40 + j * 14}h19`, 'opacity=".5"'))}
 <path d="m89 50-20 17 20 17m45-34 20 17-20 17m-14-44-17 55" stroke-width="3.5"/>
 </g></g>`,
  );
}
function processor(id) {
  const tracks = repeat(
    4,
    (i) =>
      `<g transform="rotate(${i * 90} 175 104)">${repeat(7, (j) => {
        const x = 136 + 13 * j;
        return wire(`M${x} 58v-10l${(j - 3) * 7} -17v-14`, ((i * 7 + j) * 0.43).toFixed(1));
      })}</g>`,
  );
  return (
    tracks +
    `<rect x="129" y="58" width="92" height="92" rx="7" fill="url(#${id}-wash)" stroke-width="1.5"/>
 <rect x="139" y="68" width="72" height="72" rx="2" opacity=".65"/>${repeat(16, (i) => `<rect class="node" style="--delay:-${(i * 0.3).toFixed(1)}s" fill="currentColor" x="${145 + (i % 4) * 15}" y="${74 + Math.floor(i / 4) * 15}" width="11" height="11" opacity=".55"/>`)}`
  );
}
export function motif(key) {
  const id = "motif-" + key;
  return `<svg class="motif" viewBox="0 0 350 210" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true">
 <defs><radialGradient id="${id}-light"><stop stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
 <linearGradient id="${id}-wash" x1="0" y1="0" x2=".4" y2="1">
 <stop stop-color="currentColor" stop-opacity=".32"/><stop offset="1" stop-color="currentColor" stop-opacity=".025"/></linearGradient></defs>
 <g opacity=".12" stroke-width=".7">${repeat(17, (i) => path(`M${15 + i * 20} 6v197`))}${repeat(10, (i) => path(`M9 ${15 + i * 20}h332`))}</g>
 ${{ ml: network, data: histogram, software, systems: processor, edge: edgeNetwork }[key](id)}</svg>`;
}

function edgeNetwork(id) {
  const box = (x, y, title) => `<g transform="translate(${x} ${y})">
  <rect x="-40" y="-24" width="80" height="48" rx="8" fill="#0b141e"/>
  <rect x="-40" y="-24" width="80" height="48" rx="8" fill="url(#${id}-wash)"/>
  <text fill="currentColor" stroke="none" font-family="Plex,monospace" text-anchor="middle" font-size="12" y="4">${title}</text>
 </g>`;
  return (
    wire("M48 105H160L208 50H300", 0) +
    wire("M48 105H160L208 160H300", 1.5) +
    box(48, 105, "Client") +
    box(160, 105, "Nginx") +
    box(300, 50, "Server A") +
    box(300, 160, "Server B")
  );
}

export function illustration(p) {
  if (p.featured) throw new Error("Use the measured flagship figures");
  if (p.id === "teamx") return motif("edge");
  if (!p.chart) return motif(p.domain);
  const max = p.chart.max || Math.max(...p.chart.rows.map((row) => row[2]));
  return `<div class="mini-plot"><p>${p.chart.title}</p>${p.chart.rows.map(([name, value, n], i) => `<div class="mini-line" style="--step:${i}"><span>${name}</span><span>${value}</span><div class="bar"><i style="--w:${(100 * n) / max}%"></i></div></div>`).join("")}</div>`;
}
