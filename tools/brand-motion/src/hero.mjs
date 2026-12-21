/**
 * The opening build: guide lines go down, the name is traced over them, then it
 * fills in. Under two seconds, once (CLAUDE.md Part 6).
 *
 * The name is the outlined text "Byld IQ" in the site's heading font (Plus
 * Jakarta Sans 600, src/name.json), the same way the site's header sets it. It
 * is not an official wordmark. Pass the official files and they are used.
 */
import { readFile } from "node:fs/promises";

import { drawMark, outlineOf } from "./logo.mjs";

const X = 84;
const TOP = 92;

export async function hero({ mark, wordmark }) {
  const name = JSON.parse(await readFile(new URL("./name.json", import.meta.url), "utf8"));
  const baseline = TOP + name.cap;
  const parts = [];
  const xs = [];
  let defs = "";
  let right = X;

  const placeOfficial = (art, id, height, order) => {
    const k = height / (art.box[3] - art.box[1]);
    const place = `translate(${right - art.box[0] * k} ${baseline - height - art.box[1] * k}) scale(${k})`;
    defs += art.defs.replaceAll("ID-", `${id}-`);
    parts.push({
      order,
      line: `<g transform="${place}">${art.shapes.map((s) => outlineOf(s, 2.4 / k, 'class="h-line"')).join("")}</g>`.replaceAll(
        "ID-",
        `${id}-`,
      ),
      fill: `<g transform="${place}">${drawMark(art)}</g>`.replaceAll("ID-", `${id}-`),
    });
    xs.push(right, right + (art.box[2] - art.box[0]) * k);
    right += (art.box[2] - art.box[0]) * k;
  };

  if (mark) {
    placeOfficial(mark, "hm", name.cap, 0);
    right += 44;
  }
  let bottom = baseline;
  if (wordmark) {
    placeOfficial(wordmark, "hw", name.cap, 1);
  } else {
    const shift = right - name.glyphs[0].left;
    const drop = baseline - name.baseline;
    name.glyphs.forEach((g, i) => {
      const place = `translate(${shift.toFixed(1)} ${drop.toFixed(1)})`;
      parts.push({
        order: i + (mark ? 1 : 0),
        line: `<g transform="${place}">${g.contours.map((d) => `<path class="h-line h-ink" pathLength="1" d="${d}"/>`).join("")}</g>`,
        fill: `<path class="h-solid" transform="${place}" d="${g.contours.join("")}"/>`,
      });
      xs.push(g.left + shift, g.right + shift);
      bottom = Math.max(bottom, g.bottom + drop);
    });
    right = xs.at(-1);
  }

  const width = Math.ceil(right + X);
  const height = Math.ceil(bottom + TOP);
  const rows = [
    TOP,
    ...(wordmark ? [] : [baseline - name.xHeight]),
    baseline,
    ...(bottom > baseline ? [bottom] : []),
  ];
  const guide = (d, i) => `<path class="h-guide" style="--i:${i}" pathLength="1" d="${d}"/>`;

  return {
    width,
    svg:
      `<svg class="hero-art" viewBox="0 0 ${width} ${height}" role="img" aria-label="Byld IQ"><defs>${defs}</defs>` +
      rows.map((y, i) => guide(`M0 ${y.toFixed(1)}H${width}`, i)).join("") +
      xs.map((x, i) => guide(`M${x.toFixed(1)} 0V${height}`, i * 0.5 + 2)).join("") +
      parts
        .map(
          (p) =>
            `<g class="h-trace" style="--i:${p.order}">${p.line}</g><g class="h-fill" style="--i:${p.order}">${p.fill}</g>`,
        )
        .join("") +
      `</svg>`,
  };
}

export const HERO_CSS = `
.hero-art [pathLength] { stroke-dasharray: 1 2; }
.hero-art .h-guide { fill: none; stroke: var(--color-accent); stroke-width: 1; opacity: .38; }
.hero-art .h-line { fill: none; stroke-width: 2.4; }
.hero-art .h-ink { stroke: var(--color-foreground); }
.hero-art .h-solid { fill: var(--color-foreground); fill-rule: evenodd; }
.hero-art .h-trace { opacity: 0; }
.play .h-guide { animation: h-guide .5s cubic-bezier(.4,0,.2,1) calc(var(--i) * 40ms) backwards, h-rest .4s linear 1.55s backwards; }
.play .h-trace { animation: h-trace 1.5s linear calc(var(--i) * 60ms) backwards; }
.play .h-line { animation: h-draw .75s cubic-bezier(.4,0,.2,1) calc(.3s + var(--i) * 60ms) backwards; }
.play .h-fill { animation: h-fill .4s cubic-bezier(0,0,.2,1) calc(1s + var(--i) * 60ms) backwards; }
@keyframes h-guide { from { stroke-dashoffset: 1.01; } }
@keyframes h-rest { from { opacity: .9; } }
@keyframes h-draw { from { stroke-dashoffset: 1.01; } }
@keyframes h-trace { 0%, 85% { opacity: 1; } 100% { opacity: 0; } }
@keyframes h-fill { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .hero-art * { animation: none !important; } }
`;
