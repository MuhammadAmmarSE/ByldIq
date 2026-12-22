# AdaptiveHero

Where "What are you building?" leads (CLAUDE.md Part 11). One journey at a
time: a headline, one line, three first steps, a working demo of that kind
of product, and one main button.

- **Content** — `data/hero-content.ts`, one entry per `Journey`, headlines
  verbatim from CLAUDE.md Part 11. A test keeps each entry to 40 words.
- **Demos** — `journey-demos.tsx` pairs each journey with a Product
  Showcase pod, loaded only when its journey is shown. They use made-up
  data and the section says so.
- **Journey** — the tabs and the cards above share the stored journey.
  Before a choice is made the first one is shown without being stored.
- **Links** — "Plan my product" goes to `/buildpath?solution=…`, which fills
  in BuildPath's first answer; the second link goes to the solution page.

Render it inside a section with the id `your-path`
(`YOUR_PATH_SECTION_ID`), which is what the cards link to.
