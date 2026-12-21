import { readFile } from "node:fs/promises";

import { HERO_CSS } from "./hero.mjs";
import { sampleOf } from "./loaders.mjs";

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const kb = (bytes) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

const SNIPPETS = [
  [
    "React",
    `import { ByldLoader } from "./ByldLoader";

<ByldLoader variant="draft" label="Loading page" />
<ByldLoader variant="node" size={20} duration="1.5s" label="Exporting" />`,
  ],
  [
    "Plain HTML",
    `<link rel="stylesheet" href="byldiq-loader.css">

<!-- copy the markup for each loader from byldiq-loader.html -->
<span class="byl byl-compass" role="status">… <span class="byl-label">Loading</span></span>

<!-- email, slides, anywhere that only takes a picture -->
<img src="gif/compass.gif" width="96" height="96" alt="Loading">`,
  ],
  [
    "Other surfaces",
    `/* On the website, dark mode already works: colors come from its tokens.
   On any other surface, set three properties. */
.on-brand .byl {
  --byl-ink: #ffffff;
  --byl-accent: #0b0b10;
  --byl-quiet: #c3c9ff;
}`,
  ],
];

const RULES = [
  [
    "One clock",
    `Every loader runs a <code>2.4s</code> cycle, so two on one screen stay in step. Use <code>1.5s</code> inside a button and <code>3.6s</code> for a full-page wait.`,
  ],
  [
    "Calm, never bouncy",
    "Pieces ease in and stop. Nothing overshoots, wobbles or spins for show, and only Compass turns.",
  ],
  [
    "Show the shape of what's coming",
    "If the layout is known, use Wireframe or a skeleton. Keep Compass for waits that have no shape of their own.",
  ],
  [
    "Still works with motion off",
    "When someone has asked for reduced motion, each loader rests in its finished state: the plan stays drawn, the layers stay stacked.",
  ],
];

export async function page({ loaders, css, heroArt, sizes, standalone }) {
  const byId = Object.fromEntries(loaders.map((l) => [l.id, l]));
  const at = (id, size, uid) =>
    sampleOf(byId[id], uid).replace(
      'class="byl',
      `style="width:${size}px;height:${size}px" class="byl`,
    );
  const cell = (l) => `
    <article class="cell">
      <div class="stage" data-stage>${sampleOf(l, `p-${l.id}`)}</div>
      <div class="about"><h3>${l.title}</h3><p>${l.use}</p>${
        standalone
          ? `<div class="files"><a href="gif/${l.id}.gif" download>GIF, ${kb(sizes[l.id].gif)}</a><a href="webp/${l.id}.webp" download>WebP, ${kb(sizes[l.id].webp)}</a><a href="dark/${l.id}.webp" download>WebP for dark, ${kb(sizes[l.id].dark)}</a><a href="apng/${l.id}.apng" download>APNG, ${kb(sizes[l.id].apng)}</a></div>`
          : ""
      }</div>
    </article>`;
  const base = loaders.filter((l) => !l.logo);
  const logo = loaders.filter((l) => l.logo);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Byld IQ brand motion</title>
<meta name="claude:search" content="Brand motion kit for Byld IQ: animated loading states drawn like blueprints, with controls for backdrop, size and speed, examples in product screens, motion rules and copyable code. Also called loaders, spinners, a loading animation library or a motion style guide.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=JetBrains+Mono&family=Plus+Jakarta+Sans:wght@600&display=swap">
<style>
${css}
${HERO_CSS}
${await readFile(new URL("./page.css", import.meta.url), "utf8")}</style>
</head>
<body>

<main>
<div class="hero band" id="hero">
  ${heroArt}
  <button class="btn replay" id="replay" type="button">Play again</button>
</div>

<div class="band">
  <div class="inner intro">
    <h1>Loading states drawn like plans</h1>
    <p class="lead">Each one shows the work a wait stands for: a plan being traced, a layout filling in, layers locking into place. Same clock, same three colors, light and dark.</p>
  </div>
</div>

<div class="rail"><div class="inner">
  <div class="ctl"><span id="l-bg">Backdrop</span><div class="seg" id="backdrop" role="group" aria-labelledby="l-bg">
    <button type="button" data-v="" aria-pressed="true">Page</button><button type="button" data-v="light" aria-pressed="false">Light</button><button type="button" data-v="dark" aria-pressed="false">Dark</button><button type="button" data-v="brand" aria-pressed="false">Brand</button>
  </div></div>
  <div class="ctl"><span id="l-speed">Speed</span><div class="seg" id="speed" role="group" aria-labelledby="l-speed">
    <button type="button" data-v="3.6s" aria-pressed="false">Slow</button><button type="button" data-v="2.4s" aria-pressed="true">Normal</button><button type="button" data-v="1.5s" aria-pressed="false">Fast</button>
  </div></div>
  <div class="ctl"><label for="size">Size</label><input type="range" id="size" min="16" max="200" step="4" value="128"><output id="size-out" for="size">128px</output></div>
</div></div>

<section class="band"><div class="inner">
  <h2>Six loaders, picked by the kind of wait</h2>
  <div class="sheet">${base.map(cell).join("")}
  </div>
</div></section>
${
  logo.length
    ? `
<section class="band" style="padding-top:0"><div class="inner">
  <h2>Logo loaders</h2>
  <p class="lead">Built from the official logo file. The shapes and colors are never changed, only how they arrive.</p>
  <div class="sheet" style="grid-template-columns:repeat(2,minmax(0,1fr))">${logo.map(cell).join("")}
  </div>
</div></section>`
    : ""
}
<section class="band tint"><div class="inner">
  <h2>In the product</h2>
  <p class="lead">Sample screens at the sizes these are meant for.</p>
  <div class="uses">
    <div class="mock wide">${at("stack", 132, "u1")}<h3>Building your roadmap</h3><p class="note">Turning your answers into phases, risks and a suggested team.</p></div>
    <div class="mock row">${at("wireframe", 92, "u2")}<div><h3>Loading case studies</h3><p class="note">Stands in for the card until it arrives.</p></div></div>
    <div class="mock row"><span class="primary">${at("node", 24, "u3")}Exporting PDF</span><p class="note">Node still reads at 24px, inside a button.</p></div>
  </div>
</div></section>

<section class="band"><div class="inner">
  <h2>Rules that keep them one family</h2>
  <div class="rules">${RULES.map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join("")}</div>
</div></section>

<section class="band tint"><div class="inner">
  <h2>Using them</h2>
  <p class="lead">No dependencies. The React component carries its own styles.</p>
  ${SNIPPETS.map(([t, c], i) => `<div class="code"><header><h3>${t}</h3><button class="btn" type="button" data-copy="c${i}">Copy</button></header><pre id="c${i}" tabindex="0" role="region" aria-label="${t} code"><code>${escape(c)}</code></pre></div>`).join("")}
</div></section>

</main>

<script>
{
  const $ = (id) => document.getElementById(id);
  const stages = document.querySelectorAll("[data-stage]");
  const loaders = document.querySelectorAll("[data-stage] .byl");

  const segment = (id, apply) => {
    const group = $(id);
    group.addEventListener("click", (e) => {
      const button = e.target.closest("button");
      if (!button) return;
      for (const b of group.children) b.setAttribute("aria-pressed", String(b === button));
      apply(button.dataset.v);
    });
  };
  segment("backdrop", (v) => stages.forEach((s) => { s.className = "stage " + v; }));
  segment("speed", (v) => loaders.forEach((l) => l.style.setProperty("--byl-dur", v)));

  const size = $("size");
  const resize = () => {
    $("size-out").textContent = size.value + "px";
    loaders.forEach((l) => { l.style.width = l.style.height = size.value + "px"; });
  };
  size.addEventListener("input", resize);
  resize();

  const hero = $("hero");
  const play = () => { hero.classList.remove("play"); void hero.offsetWidth; hero.classList.add("play"); };
  $("replay").addEventListener("click", play);
  play();

  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($(b.dataset.copy).textContent); b.textContent = "Copied"; }
    catch { b.textContent = "Select the text to copy"; }
    setTimeout(() => { b.textContent = "Copy"; }, 1800);
  }));
}
</script>
</body>
</html>
`;
}
