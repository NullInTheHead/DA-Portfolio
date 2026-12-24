// Exploded schematic of the storage path. Each plane has 64 addressed entries.
// The sizes show the array layout. They do not represent silicon area.
const colors = [
  ["#7b8cff", "#383c9b", "#22255e"],
  ["#659dff", "#224d9b", "#172967"],
  ["#63fff1", "#088c94", "#064f5e"],
];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const edge = 208;
function base(id, y) {
  const [light, mid, dark] = colors[id];
  const cells = range(64)
    .map((i) => {
      const x = 13 + 23 * (i % 8),
        z = 13 + 23 * Math.floor(i / 8);
      const selected = [27, 28, 35, 36].includes(i);
      const alpha = 0.13 + (0.55 + 0.45 * Math.sin(i * 1.37)) * 0.18;
      const inside =
        id === 2
          ? range(4)
              .map((j) => `<path d="M${x + 3} ${z + 4 + j * 4}h14" opacity=".35"/>`)
              .join("")
          : "";
      return `<g class="cell" data-line="${i}" stroke="${light}" stroke-width=".55"><rect x="${x}" y="${z}" width="20" height="20" rx="1" fill="${light}" fill-opacity="${selected ? 0.68 : alpha}" stroke-opacity="${selected ? 1 : 0.54}"/>${inside}</g>`;
    })
    .join("");
  const pins = range(34)
    .map(
      (i) =>
        `<path d="M${125 + i * 6} ${y + 111 + i * 3}v5m${211} ${98 - 6 * i}v4" stroke="${light}" opacity=".5" stroke-width="1.5"/>`,
    )
    .join("");
  return `<g class="plane plane-${id}">
  <path d="M120 ${y + 104}v16l208 104 208-104v-16l-208 104Z" fill="${dark}" stroke="${mid}"/>
  <path d="M120 ${y + 104}v15l208 104v-15Z" fill="#020912" opacity=".55"/>
  <path d="M120 ${y + 115}l208 104 208-104" stroke="${light}" stroke-opacity=".7" fill="none" />
  ${pins}
  <g transform="matrix(1 .5 -1 .5 328 ${y})">
    <rect width="${edge}" height="${edge}" rx="4" fill="url(#board${id})" stroke="${light}" stroke-width="1.7"/>
    <rect x="6" y="6" width="196" height="196" fill="#040b15" fill-opacity=".35" stroke="${light}" stroke-opacity=".58"/>
    ${cells}
    <rect x="81" y="81" width="45" height="45" rx="2" class="core-glow" fill="${light}" fill-opacity=".47" filter="url(#haze)" />
    <rect x="81" y="81" width="45" height="45" class="core" rx="2" fill="none" stroke="white" stroke-opacity=".85"/>
  </g>
 </g>`;
}
const defs = colors
  .map(
    ([light, mid, dark], i) =>
      `<linearGradient id="board${i}" x1="0" x2=".78" y1="1" y2="0"><stop stop-color="${mid}"/><stop offset=".46" stop-color="${dark}"/><stop offset="1" stop-color="#08131d"/></linearGradient>`,
  )
  .join("");
const grid = range(48)
  .map((i) => `<path d="M-20 ${-310 + i * 22}l700 350m-700 0l700 -350"/>`)
  .join("");
const circuits = range(4)
  .map(
    (i) =>
      `<g transform="rotate(${i * 90} 104 104)">${range(18)
        .map((j) => {
          const x = 4 + j * 11,
            y = -16 - (j % 5) * 7,
            k = (j - 9) * 3,
            end = y - 15 - ((j * 13) % 55);
          const d = `M${x} 5V${y}l${k} -12V${end}`;
          return `<path d="${d}" />${j % 4 === 1 ? `<path d="${d}" class="pulse" style="--lag:${-(i * 1.4 + j * 0.32)}s"/>` : ""}<circle cx="${x + k}" cy="${end}" r="1.9" fill="#64e9ff"/>`;
        })
        .join("")}</g>`,
  )
  .join("");
const contacts = range(14)
  .map((i) => {
    const x = 137 + i * 14.6,
      y = 182 + i * 7.3;
    return `<path d="M${x} ${y}v157M${656 - x} ${y}v157"/>`;
  })
  .join("");
const label = (d, x, y, str, c) =>
  `<g class="chip-label" fill="${c}"><path d="${d}" fill="none" stroke="${c}" stroke-opacity=".8" stroke-width="1"/><circle cx="${d.split(" ")[0].slice(1)}" cy="${d.split(" ")[1]}" r="3.1"/><text x="${x}" y="${y}" font-family="monospace" font-size="12.5" letter-spacing="1.2">${str}</text></g>`;
export function chip() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 656 510" class="chip" role="img" aria-label="Exploded view of the cache with 64 data, tag and valid entries">
<defs>${defs}
 <radialGradient id="fade"><stop offset=".35" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient>
 <radialGradient id="light"><stop stop-color="#009aa9" stop-opacity=".26"/><stop offset="1" stop-color="#019494" stop-opacity="0"/></radialGradient>
 <mask id="edges"><rect width="656" height="510" fill="url(#fade)"/></mask>
 <filter id="haze" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="12"/></filter>
</defs>
<g mask="url(#edges)">
<rect width="656" height="510" fill="url(#light)"/>
<g stroke="#6dabb8" stroke-width=".6" opacity=".26">${grid}</g>
<g transform="matrix(1 .5 -1 .5 328 251)" stroke="#778eff" fill="none" opacity=".66">${circuits}</g>
<g transform="matrix(1 .5 -1 .5 328 45)" stroke="#52f0dc" fill="none" opacity=".55">${circuits}</g>
</g>
<g stroke="#82d1ed" stroke-width="1" stroke-dasharray="3 5" opacity=".5"><path d="M120 150v195M536 150v195M328 46v190"/></g>
${base(0, 233)}
<g stroke="#82a3ff" class="risers" stroke-dasharray="1 4" opacity=".38">${contacts}</g>
${base(1, 142)}
<g stroke="#59ffdf" class="risers" stroke-dasharray="1 4" opacity=".53" transform="translate(0 -75)">${contacts}</g>
${base(2, 51)}
${label("M447 117 l39 -44h103", 495, 63, "DATA RAM", "#88f7e8")}
${label("M177 297 l-38 30H38", 42, 318, "TAG RAM", "#8bc5ff")}
${label("M471 384 l51 32h96", 524, 407, "VALID BITS", "#b0b4ff")}
</svg>`;
}
