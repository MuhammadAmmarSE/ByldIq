/**
 * Builds the logo loaders from the official Byld IQ file.
 *
 * CLAUDE.md Part 28: the mark's geometry never changes. Every path here is read
 * from the SVG as delivered. Only opacity, stroke reveal, light and position
 * animate, and every loop rests on the untouched mark. Nothing in this file
 * draws a logo, and without an official SVG it produces nothing.
 */
import { readFile } from "node:fs/promises";

const SHAPES = "path,polygon,polyline,rect,circle,ellipse,line";

/** Reads an SVG into flat shapes: resolved paint, absolute transform, bounding box. */
export async function readMark(browser, file) {
  const source = await readFile(file, "utf8");
  const page = await browser.newPage();
  await page.setContent(`<body>${source.slice(source.indexOf("<svg"))}</body>`);
  const mark = await page.evaluate((selector) => {
    const svg = document.querySelector("svg");
    if (!svg) return { error: "it has no <svg> element" };
    if (svg.querySelector("image"))
      return { error: "it contains a bitmap image, not vector shapes" };
    if (svg.querySelector("text"))
      return { error: "it contains live text; convert the text to outlines" };
    if (
      [...svg.querySelectorAll("*")].some((el) =>
        ["clipPath", "mask", "filter"].some((p) => getComputedStyle(el)[p] !== "none"),
      )
    ) {
      return { error: "it uses clip paths, masks or filters; export it with those flattened" };
    }

    const root = svg.getScreenCTM().inverse();
    const shapes = [...svg.querySelectorAll(selector)]
      .filter((el) => !el.closest("defs,symbol,pattern"))
      .map((el) => {
        const cs = getComputedStyle(el);
        const m = root.multiply(el.getScreenCTM());
        const b = el.getBBox();
        const corners = [
          [b.x, b.y],
          [b.x + b.width, b.y],
          [b.x, b.y + b.height],
          [b.x + b.width, b.y + b.height],
        ].map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
        const xs = corners.map((p) => p.x);
        const ys = corners.map((p) => p.y);
        const paint = (value) => value.replace(/url\("?#([^")]+)"?\).*/, "url(#ID-$1)");
        let opacity = 1;
        for (let n = el; n && n !== svg.parentNode; n = n.parentElement)
          opacity *= Number(getComputedStyle(n).opacity);
        const clone = el.cloneNode(false);
        for (const { name } of [...clone.attributes]) {
          if (!/^(d|points|x|y|rx|ry|cx|cy|r|x1|y1|x2|y2|width|height)$/.test(name))
            clone.removeAttribute(name);
        }
        return {
          tag: el.tagName,
          geometry: [...clone.attributes].map((a) => `${a.name}="${a.value}"`).join(" "),
          transform: `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map((n) => +n.toFixed(5)).join(" ")})`,
          scale: Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)),
          fill: paint(cs.fill),
          fillRule: cs.fillRule,
          stroke: paint(cs.stroke),
          strokeWidth: parseFloat(cs.strokeWidth),
          cap: cs.strokeLinecap,
          join: cs.strokeLinejoin,
          opacity,
          box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
        };
      })
      .filter((s) => s.fill !== "none" || s.stroke !== "none");
    if (!shapes.length) return { error: "it has no visible shapes" };

    const defs = [...svg.querySelectorAll("linearGradient,radialGradient")]
      .map((g) => {
        const clone = g.cloneNode(true);
        clone.id = `ID-${g.id}`;
        const href = clone.getAttribute("href") || clone.getAttribute("xlink:href");
        clone.removeAttribute("xlink:href");
        if (href) clone.setAttribute("href", `#ID-${href.slice(1)}`);
        const from = g.querySelectorAll("stop");
        clone.querySelectorAll("stop").forEach((stop, i) => {
          const cs = getComputedStyle(from[i]);
          stop.removeAttribute("class");
          stop.removeAttribute("style");
          stop.setAttribute("stop-color", cs.stopColor);
          stop.setAttribute("stop-opacity", cs.stopOpacity);
        });
        return clone.outerHTML.replaceAll(' xmlns="http://www.w3.org/2000/svg"', "");
      })
      .join("");
    return { shapes, defs };
  }, SHAPES);
  await page.close();
  if (mark.error) throw new Error(`Can't animate ${file}: ${mark.error}.`);

  const edge = (i, pick) => pick(...mark.shapes.map((s) => s.box[i]));
  const [x0, y0, x1, y1] = [
    edge(0, Math.min),
    edge(1, Math.min),
    edge(2, Math.max),
    edge(3, Math.max),
  ];
  return { ...mark, box: [x0, y0, x1, y1], side: Math.max(x1 - x0, y1 - y0) };
}

const asDrawn = (s) =>
  `<${s.tag} ${s.geometry} transform="${s.transform}" fill="${s.fill}" fill-rule="${s.fillRule}" opacity="${s.opacity}"` +
  (s.stroke === "none"
    ? ""
    : ` stroke="${s.stroke}" stroke-width="${s.strokeWidth}" stroke-linecap="${s.cap}" stroke-linejoin="${s.join}"`) +
  `/>`;

export const outlineOf = (s, width, attrs = "") =>
  `<${s.tag} ${s.geometry} ${attrs} pathLength="1" transform="${s.transform}" fill="none" stroke="${s.fill === "none" ? s.stroke : s.fill}" stroke-width="${width / s.scale}"/>`;

export const drawMark = (mark) => mark.shapes.map(asDrawn).join("");

const pct = (n) => `${+n.toFixed(2)}%`;

/** Four loaders cut from the mark, plus the CSS that runs them. */
export function logoLoaders(mark) {
  const { shapes, side, defs } = mark;
  const [x0, y0, x1, y1] = mark.box;
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
  const full = side * 1.16;
  const origin = [cx - full / 2, cy - full / 2];
  const viewBox = [...origin, full, full].map((n) => +n.toFixed(2)).join(" ");
  const n = shapes.length;
  const whole = drawMark(mark);
  const paints = `<defs>${defs}</defs>`;
  // Faint, so a loop never passes through an empty frame. Gone while the mark
  // rests: a second copy underneath would thicken its edges.
  const ghost = `<g class="logo-ghost">${whole}</g>`;
  const css = [
    `.byl .logo-ghost{animation:byl-ghost var(--byl-dur) linear infinite}`,
    `@keyframes byl-ghost{0%,50%{opacity:.12}61%,82%{opacity:0}98%,100%{opacity:.12}}`,
  ];

  const step = Math.min(6, 22 / n);
  const traced = shapes.map((s, i) => {
    const start = i * step;
    css.push(
      `.byl-logo-trace .t-line-${i}{animation:byl-t-line-${i} var(--byl-dur) var(--byl-draw) infinite}`,
      `.byl-logo-trace .t-fill-${i}{animation:byl-t-fill-${i} var(--byl-dur) var(--byl-draw) infinite}`,
      `@keyframes byl-t-line-${i}{0%,${pct(start)}{stroke-dashoffset:1.01;opacity:1}${pct(start + 26)},${pct(start + 34)}{stroke-dashoffset:0;opacity:1}${pct(start + 38)},100%{stroke-dashoffset:0;opacity:0}}`,
      `@keyframes byl-t-fill-${i}{0%,${pct(start + 20)}{opacity:0}${pct(start + 34)},82%{opacity:1}98%,100%{opacity:0}}`,
    );
    return (
      outlineOf(s, side * 0.012, `class="t-line-${i}"`) + `<g class="t-fill-${i}">${asDrawn(s)}</g>`
    );
  });

  const assembled = shapes.map((s, i) => {
    const [dx, dy] = [(s.box[0] + s.box[2]) / 2 - cx, (s.box[1] + s.box[3]) / 2 - cy];
    const far = Math.hypot(dx, dy) || 1;
    const [tx, ty] = [
      (dx / far) * side * 0.14,
      (dy / far) * side * 0.14 - (far === 1 ? side * 0.14 : 0),
    ];
    const start = i * step;
    css.push(
      `.byl-logo-assemble .a-${i}{animation:byl-a-${i} var(--byl-dur) var(--byl-settle) infinite}`,
      `@keyframes byl-a-${i}{0%,${pct(start)}{transform:translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px);opacity:0}${pct(start + 24)},82%{transform:none;opacity:1}97%,100%{transform:none;opacity:0}}`,
    );
    return `<g class="a-${i}">${asDrawn(s)}</g>`;
  });

  css.push(
    `.byl-logo-light .l-base{opacity:.22}`,
    `.byl-logo-light .l-sweep{animation:byl-l-sweep var(--byl-dur) linear infinite}`,
    `@keyframes byl-l-sweep{0%{transform:translateX(0)}100%{transform:translateX(${(full * 2.1).toFixed(2)}px)}}`,
    `.byl-logo-read .r-base{animation:byl-r-base var(--byl-dur) linear infinite}`,
    `@keyframes byl-r-base{0%,68%{opacity:.22}70%,86%{opacity:0}98%,100%{opacity:.22}}`,
    `.byl-logo-read .r-line,.byl-logo-read .r-shown{animation:var(--byl-dur) linear infinite}`,
    `.byl-logo-read .r-line{animation-name:byl-r-line}`,
    `.byl-logo-read .r-shown{animation-name:byl-r-shown}`,
    `.byl-logo-read .r-lit{animation:byl-r-lit var(--byl-dur) linear infinite}`,
    `@keyframes byl-r-line{0%{transform:translateY(0);opacity:0}5%,62%{opacity:1}68%,100%{transform:translateY(${full.toFixed(2)}px);opacity:0}}`,
    `@keyframes byl-r-shown{0%{transform:translateY(0)}68%,100%{transform:translateY(${full.toFixed(2)}px)}}`,
    `@keyframes byl-r-lit{0%,86%{opacity:1}98%,100%{opacity:0}}`,
    `@media (prefers-reduced-motion:reduce){.byl-logo-light .l-base,.byl-logo-read .r-base{opacity:1}.byl-logo-light .l-lit,.byl .logo-ghost,.byl-logo-read .r-lit,.byl-logo-read .r-line{display:none}}`,
  );

  const [ox, oy] = origin;
  const line = side * 0.014;
  const loader = (id, title, use, body) => ({
    id: `logo-${id}`,
    title,
    use,
    viewBox,
    body,
    logo: true,
  });
  return {
    css: css.join("\n"),
    loaders: [
      loader(
        "trace",
        "Logo trace",
        "App start and first load. The outline is traced along the logo's own edges, then fills in.",
        paints + ghost + traced.join(""),
      ),
      loader(
        "assemble",
        "Logo assemble",
        "Sign-in and moving between products. Each piece slides a short way and locks into its exact place.",
        paints + ghost + assembled.join(""),
      ),
      loader(
        "light",
        "Logo light",
        "Quiet branded placeholder. A band of light crosses the logo.",
        `<defs>${defs}<linearGradient id="ID-lg"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
          `<mask id="ID-lm" maskUnits="userSpaceOnUse" x="${ox}" y="${oy}" width="${full}" height="${full}"><g class="l-sweep"><rect x="${ox - full * 0.75}" y="${oy - full * 0.2}" width="${full * 0.6}" height="${full * 1.4}" fill="url(#ID-lg)"/></g></mask></defs>` +
          `<g class="l-base">${whole}</g><g class="l-lit" mask="url(#ID-lm)">${whole}</g>`,
      ),
      loader(
        "read",
        "Logo read",
        "Long jobs with the brand in view. A line passes down and leaves the logo in full color behind it.",
        `<defs>${defs}<mask id="ID-rm" maskUnits="userSpaceOnUse" x="${ox}" y="${oy}" width="${full}" height="${full}"><g class="r-shown"><rect x="${ox}" y="${oy - full}" width="${full}" height="${full}" fill="#fff"/></g></mask></defs>` +
          `<g class="r-base">${whole}</g><g class="r-lit"><g mask="url(#ID-rm)">${whole}</g></g>` +
          `<g class="r-line"><rect class="f-accent" x="${ox}" y="${oy - line / 2}" width="${full}" height="${line}"/></g>`,
      ),
    ],
  };
}
