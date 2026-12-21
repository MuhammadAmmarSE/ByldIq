/**
 * The six loaders: geometry and what each one is for.
 *
 * None of this is the Byld IQ logo, or a stand-in for it. The shapes come from
 * the blueprint language in CLAUDE.md Part 5 (plans, wireframes, architecture,
 * layers). Loaders that move the logo itself are generated from the official
 * file by logo.mjs.
 *
 * `ID` is replaced per instance so gradients and masks never collide.
 */

const DOTS = [24, 48, 72, 96].flatMap((y) => [24, 48, 72, 96].map((x) => [x, y]));

const slab = (n, tone, y) => {
  const [l, r, t, b] = [18, 102, y - 21, y + 21];
  return (
    `<g class="k-layer k-layer-${n}">` +
    `<path class="f-${tone}" d="M60 ${t}L${r} ${y}V${y + 7}L60 ${b + 7}L${l} ${y + 7}V${y}Z"/>` +
    `<path class="k-shade" d="M${l} ${y}L60 ${b}V${b + 7}L${l} ${y + 7}Z"/>` +
    `<path class="k-shade-deep" d="M${r} ${y}L60 ${b}V${b + 7}L${r} ${y + 7}Z"/>` +
    `</g>`
  );
};

const page =
  `<rect class="b-ink" stroke-width="6" x="15" y="18" width="90" height="84" rx="3"/>` +
  `<path class="b-ink" stroke-width="4" d="M15 37H105"/>` +
  `<path class="b-quiet" stroke-width="3" d="M27 49H57V77H27ZM27 49L57 77M57 49L27 77"/>` +
  `<path class="b-quiet" stroke-width="5" d="M67 51H94M67 63H94M67 75H84"/>` +
  `<rect class="f-accent" x="26" y="85" width="24" height="8"/>`;

export const LOADERS = [
  {
    id: "draft",
    title: "Draft",
    use: "Route changes and full-page loads. Guide lines go down, the plan is traced over them, and the page is ready.",
    body:
      `<path class="b-quiet d-guide" pathLength="1" d="M8 24H112"/>` +
      `<path class="b-quiet d-guide" pathLength="1" d="M96 8V112"/>` +
      `<path class="b-quiet d-guide" pathLength="1" d="M112 96H44"/>` +
      `<path class="b-quiet d-guide" pathLength="1" d="M24 80V8"/>` +
      `<path class="b-ink d-wall" pathLength="1" d="M60 24H96V96H60V60H24V24H60"/>` +
      `<rect class="f-accent d-room" x="69" y="69" width="18" height="18"/>`,
  },
  {
    id: "wireframe",
    title: "Wireframe",
    use: "Placeholder while a card, a table or a dashboard panel is still fetching. The layout is already there.",
    body:
      `<defs>` +
      `<linearGradient id="ID-g"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
      `<mask id="ID-m" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120"><g class="w-sweep"><rect x="-70" y="-20" width="70" height="160" fill="url(#ID-g)" transform="skewX(-16)"/></g></mask>` +
      `</defs>` +
      `<g class="w-base">${page}</g><g class="w-lit" mask="url(#ID-m)">${page}</g>`,
  },
  {
    id: "survey",
    title: "Survey",
    use: "Longer jobs that work through something: analyzing a product idea, building a roadmap, exporting a PDF.",
    body:
      `<defs><linearGradient id="ID-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--byl-accent)" stop-opacity="0"/><stop offset="1" stop-color="var(--byl-accent)" stop-opacity=".34"/></linearGradient></defs>` +
      DOTS.map(([x, y]) => `<circle class="f-quiet s-dot" cx="${x}" cy="${y}" r="3"/>`).join("") +
      `<path class="b-ink s-edge s-edge-1" pathLength="1" d="M24 24H72V48"/>` +
      `<path class="b-ink s-edge s-edge-2" pathLength="1" d="M72 48V72H96"/>` +
      `<path class="b-ink s-edge s-edge-3" pathLength="1" d="M72 72H48V96"/>` +
      [
        [24, 24],
        [72, 48],
        [96, 72],
        [48, 96],
      ]
        .map(
          ([x, y], i) =>
            `<rect class="f-accent s-node s-node-${i + 1}" x="${x - 8}" y="${y - 8}" width="16" height="16"/>`,
        )
        .join("") +
      `<g class="s-line"><rect x="8" y="-20" width="104" height="20" fill="url(#ID-g)"/><rect class="f-accent" x="8" y="-1.5" width="104" height="3"/></g>`,
  },
  {
    id: "compass",
    title: "Compass",
    use: "A straight swap for a generic spinner, when the wait has no shape of its own.",
    body:
      `<circle class="b-quiet c-track" cx="60" cy="60" r="38"/>` +
      `<path class="b-quiet c-tick" d="M60 4V13M116 60H107M60 116V107M4 60H13M60 53V67M53 60H67"/>` +
      `<g class="c-turn"><path class="b-accent c-arc" d="M60 22A38 38 0 1 0 72.99 95.71"/><rect class="f-ink" x="53" y="15" width="14" height="14"/></g>`,
  },
  {
    id: "stack",
    title: "Stack",
    use: "Waits that end in something new: a roadmap generated, a proposal assembled, an architecture recommended.",
    body:
      `<path class="b-quiet k-site" d="M60 64L102 85L60 106L18 85Z"/>` +
      slab(1, "ink", 78) +
      slab(2, "quiet", 58) +
      slab(3, "accent", 38),
  },
  {
    id: "node",
    title: "Node",
    use: "Buttons, table cells and toolbars. The smallest unit of a system, for the smallest waits.",
    body:
      `<rect class="b-accent n-ring n-ring-1" x="43" y="43" width="34" height="34"/>` +
      `<rect class="b-ink n-ring n-ring-2" x="43" y="43" width="34" height="34"/>` +
      `<rect class="f-accent n-core" x="43" y="43" width="34" height="34"/>`,
  },
];

export const svgFor = (loader, uid) =>
  `<svg viewBox="${loader.viewBox ?? "0 0 120 120"}" aria-hidden="true">${loader.body.replaceAll("ID-", `${uid}-`)}</svg>`;

export const markupFor = (loader, uid) =>
  `<span class="byl byl-${loader.id}" role="status">${svgFor(loader, uid)}<span class="byl-label">Loading</span></span>`;

/** For showing a loader when nothing is loading, so screen readers skip it. */
export const sampleOf = (loader, uid) =>
  `<span class="byl byl-${loader.id}" aria-hidden="true">${svgFor(loader, uid)}</span>`;
