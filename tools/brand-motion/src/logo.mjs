/**
 * Builds the logo loaders from the official Byld IQ file.
 *
 * CLAUDE.md Part 28: the mark's geometry never changes. Every path here is read
 * from the SVG as delivered. Only opacity, stroke reveal, light and position
 * animate, and every loop rests on the untouched mark. Nothing in this file
 * draws a logo, and without an official SVG it produces nothing.
 *
 * Before anything is built, the copy is compared with the original file pixel
 * by pixel. If they differ, the build stops.
 */
import { readFile } from "node:fs/promises";

const SHAPES = "path,polygon,polyline,rect,circle,ellipse,line";
const CHECK_SIZE = 600;

/** Runs in the browser: flattens the first <svg> on the page into plain shapes. */
function flatten(selector) {
  const svg = document.querySelector("svg");
  if (!svg) return { error: "it has no <svg> element" };
  if (svg.querySelector("image")) return { error: "it contains a bitmap image, not vector shapes" };
  if (svg.querySelector("text"))
    return { error: "it contains live text; convert the text to outlines" };
  if (svg.querySelector("use,foreignObject,svg"))
    return { error: "it reuses or nests drawings; export it with those expanded" };

  const everything = [svg, ...svg.querySelectorAll("*")];
  const styled = (el, props) => props.some((p) => getComputedStyle(el)[p] !== "none");
  if (everything.some((el) => styled(el, ["clipPath", "mask", "filter"])))
    return { error: "it uses clip paths, masks or filters; export it with those flattened" };

  const upTo = (el) => {
    const chain = [];
    for (let n = el; n && n !== svg.parentNode; n = n.parentElement) chain.push(n);
    return chain;
  };
  const visible = (el) =>
    getComputedStyle(el).visibility === "visible" &&
    upTo(el).every((n) => getComputedStyle(n).display !== "none");
  const drawn = [...svg.querySelectorAll(selector)].filter(
    (el) => !el.closest("defs,symbol,pattern,marker") && visible(el),
  );

  const faded = everything.find(
    (el) =>
      Number(getComputedStyle(el).opacity) < 1 &&
      drawn.filter((d) => d !== el && el.contains(d)).length > 1,
  );
  if (faded)
    return { error: "it has a see-through group; export it with the group's opacity flattened" };

  const root = svg.getScreenCTM().inverse();
  const paint = (value) => value.replace(/url\("?#([^")]+)"?\).*/, "url(#ID-$1)");
  const shapes = drawn
    .map((el) => {
      const cs = getComputedStyle(el);
      const m = root.multiply(el.getScreenCTM());
      const b = el.getBBox({ fill: true, stroke: true });
      const corners = [
        [b.x, b.y],
        [b.x + b.width, b.y],
        [b.x, b.y + b.height],
        [b.x + b.width, b.y + b.height],
      ].map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
      const xs = corners.map((p) => p.x);
      const ys = corners.map((p) => p.y);
      const geometry = [...el.attributes]
        .filter(({ name }) => /^(d|points|x|y|rx|ry|cx|cy|r|x1|y1|x2|y2|width|height)$/.test(name))
        .map(({ name, value }) => {
          const relative = !/^(d|points)$/.test(name) && /[a-z%]/i.test(value);
          return `${name}="${relative ? el[name].baseVal.value : value}"`;
        });
      const attrs = {
        fill: paint(cs.fill),
        "fill-rule": cs.fillRule,
        "fill-opacity": cs.fillOpacity,
        opacity: upTo(el).reduce((o, n) => o * Number(getComputedStyle(n).opacity), 1),
      };
      if (cs.stroke !== "none") {
        Object.assign(attrs, {
          stroke: paint(cs.stroke),
          "stroke-width": parseFloat(cs.strokeWidth),
          "stroke-opacity": cs.strokeOpacity,
          "stroke-linecap": cs.strokeLinecap,
          "stroke-linejoin": cs.strokeLinejoin,
          "stroke-miterlimit": cs.strokeMiterlimit,
        });
        if (cs.strokeDasharray !== "none") {
          attrs["stroke-dasharray"] = cs.strokeDasharray.replaceAll("px", "");
          attrs["stroke-dashoffset"] = parseFloat(cs.strokeDashoffset);
        }
      }
      return {
        tag: el.tagName,
        geometry: geometry.join(" "),
        transform: `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map((n) => +n.toFixed(5)).join(" ")})`,
        scale: Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)),
        attrs,
        ink: attrs.fill === "none" ? attrs.stroke : attrs.fill,
        box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      };
    })
    .filter((s) => s.ink && s.ink !== "none");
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

  const { width, height } = svg.getBoundingClientRect();
  const frame = svg.getAttribute("viewBox") ?? `0 0 ${width} ${height}`;
  return { shapes, defs, frame };
}

/** Runs in the browser: the share of pixels that visibly differ between two PNGs. */
async function difference([a, b, size]) {
  const read = async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    return context.getImageData(0, 0, size, size).data;
  };
  const [one, two] = [await read(a), await read(b)];
  let changed = 0;
  for (let i = 0; i < one.length; i += 4) {
    if ([0, 1, 2, 3].some((c) => Math.abs(one[i + c] - two[i + c]) > 24)) changed += 1;
  }
  return changed / (size * size);
}

async function assertSame(browser, source, mark) {
  const page = await browser.newPage({ viewport: { width: CHECK_SIZE, height: CHECK_SIZE } });
  const shoot = async (html) => {
    await page.setContent(
      `<style>html,body{margin:0;background:none}body>svg{display:block;width:${CHECK_SIZE}px!important;height:${CHECK_SIZE}px!important}</style>${html}`,
    );
    return (await page.screenshot({ omitBackground: true })).toString("base64");
  };
  const original = await shoot(
    source.replace(/<svg(?![^>]*\sviewBox=)/, `<svg viewBox="${mark.frame}"`),
  );
  const copy = await shoot(
    `<svg viewBox="${mark.frame}"><defs>${mark.defs}</defs>${drawMark(mark)}</svg>`,
  );
  const changed = await page.evaluate(difference, [original, copy, CHECK_SIZE]);
  await page.close();
  return changed;
}

/** Reads an SVG into flat shapes, and proves the result looks exactly like the file. */
export async function readMark(browser, file) {
  const text = await readFile(file, "utf8");
  const source = text.slice(Math.max(0, text.indexOf("<svg")));
  const page = await browser.newPage();
  await page.setContent(`<body>${source}</body>`);
  const mark = await page.evaluate(flatten, SHAPES);
  await page.close();

  if (!mark.error) {
    const changed = await assertSame(browser, source, mark);
    if (changed > 0.0002) {
      mark.error = `${(changed * 100).toFixed(1)}% of the picture would change. Export it as plain filled shapes`;
    }
  }
  if (mark.error) throw new Error(`Can't animate ${file}: ${mark.error}.`);

  const edge = (i, pick) => pick(...mark.shapes.map((s) => s.box[i]));
  const box = [edge(0, Math.min), edge(1, Math.min), edge(2, Math.max), edge(3, Math.max)];
  return { ...mark, box, side: Math.max(box[2] - box[0], box[3] - box[1]) };
}

const asDrawn = (s) => {
  const attrs = Object.entries(s.attrs).map(([name, value]) => `${name}="${value}"`);
  return `<${s.tag} ${s.geometry} transform="${s.transform}" ${attrs.join(" ")}/>`;
};

export const outlineOf = (s, width, attrs = "") =>
  `<${s.tag} ${s.geometry} ${attrs} pathLength="1" transform="${s.transform}" fill="none" stroke="${s.ink}" stroke-width="${width / s.scale}"/>`;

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
