# Homepage

This document covers `apps/website/src/app/page.tsx` and what it composes.
It assumes `docs/architecture.md` (the layering contract) and CLAUDE.md
Parts 9–19 (the product spec) as background.

## One line of thought

The homepage asks one question and leads from the answer to a next step.
Each section has one job and hands over to the one below it:

```
app/page.tsx                          Server Component — composition root
├── ArrivalExperience                 fixed overlay, first visit only
├── ScrollDepthTracker                client boundary for useScrollDepth()
└── HomepageSection × 5               <section id="…"> + Container + analytics
    ├── #journey-selection      → JourneySelector       choose (owns the h1)
    ├── #your-path              → AdaptiveHero          try a working demo of it
    ├── #our-work               → OurWork               see a real product: Davinci Sphere
    ├── #buildpath-preview      → BuildPathPreview      see how it would start
    └── #conversion-experience  → ConversionExperience  take the next step
```

- **A choice always goes somewhere.** The five cards are links to
  `#your-path`; `scrollToSection()` (`utils/`) adds the glide, the focus
  move and the address. Without JavaScript the plain anchor still works.
- **The choice carries on.** It sets the stored `journey`, which picks the
  demo, the BuildPath goal and the recommended next step. Every "Plan my
  product" link passes `?solution=`, so BuildPath doesn't ask again.
- **Show, don't describe.** Keep the page under about 700 words of markup
  text (`e2e/homepage.spec.ts` checks it). Depth belongs on its own page.
- **Nothing that can't be delivered.** No booking, newsletter or download form
  until something real receives it. "Contact us" under the cards opens
  `/contact`.

### What was removed, and where it lives now

The page used to have fourteen sections (about 2,400 words, 19 screens on a
desktop and 34 on a phone). These left it; their modules are still in
`features/homepage/` with their tests and stories:

| Section                                           | Now                                                     |
| ------------------------------------------------- | ------------------------------------------------------- |
| Problem Statement                                 | not shown                                               |
| What We Build                                     | `/solutions`, the menu, the footer                      |
| Technology Ecosystem                              | `/technology`                                           |
| Product Thinking timeline, Engineering Excellence | `/about` covers both topics                             |
| Proof Engine                                      | `/work`; its cards are still used across the site       |
| Social Proof                                      | not shown: the quotes and companies are fictional       |
| Product Showcase                                  | five of its demos are in `#your-path`                   |
| AI Companion Highlight                            | the floating button, and "Ask Byld" in the last section |
| Knowledge Center preview                          | `/knowledge`                                            |

## Davinci Sphere

`features/davinci-sphere/` holds Byld IQ's own product: `OurWork` (homepage
and `/work`), `DavinciSphereScreens` (the screen switcher) and the copy in
`data/davinci-sphere.ts`. Everything restates what davincisphere.com says
publicly. The screens in `public/work/davinci-sphere/` are that site's own,
from its demo store. `/work/davinci-sphere` is a page of its own rather
than a `CASE_STUDIES` entry, because that template needs client metrics
and a client quote.

## Search engines

`e2e/seo.spec.ts` reads every page in the sitemap the way a crawler
without JavaScript does, and fails on a missing or repeated title, a wrong
canonical, a missing picture, an empty `<main>`, or any `localhost` address.

- **Address:** `lib/env.ts` never lets a production build use localhost.
- **Canonicals:** each page sets its own. The root layout has none, since
  every page without one would inherit it and point at the homepage.
- **Sharing:** spread `sharedOpenGraph` (`lib/metadata.ts`) into a page's
  `openGraph`; Next.js replaces the parent's instead of merging it.
- **No root `loading.tsx`:** React sends a large page inside a loading
  boundary after `</main>` in a hidden block, so anything that doesn't run
  JavaScript sees only the grey placeholder. Add one to a slow route only.
- **`htmlLimitedBots: /.*/`** (`next.config.ts`) keeps the title and
  description in `<head>` on dynamic pages.
- **Imports in `app/layout.tsx`** come from data files, not feature
  indexes: an index put 438 KB of script on every page.

## State management

- **`useAppStore` (Zustand, `store/app-store.ts`)** — the one piece of
  state nearly every module reads: `journey` (the selected visitor
  journey, or `null`) and `hasSeenIntro`. Persisted to `localStorage`
  (falling back to an in-memory `Map` if storage is blocked, per CLAUDE.md
  Part 10's "Storage blocked → Session memory").
- **`useJourneyContent(contentMap)`** (`features/homepage/shared`) — the
  single pattern every journey-adaptive module uses: pass a
  `Record<Journey, T> & { default: T }`, get back whichever entry applies.
  This is what makes "changing journey updates every module instantly, no
  reload" (CLAUDE.md Part 10) fall out for free — every module
  re-renders from the same store subscription rather than each
  hand-rolling its own branch.
- **`useAiCompanionStore`** — separate from `useAppStore` on purpose: the
  companion's open/closed state and message log are session-only and
  unrelated to journey preference (see `ai-companion-store.ts`). As of
  Milestone 9 it also holds `currentSection` (kept in sync by every
  `HomepageSection` via `useCurrentSectionSync`), `recentlyViewed` (built
  for free from every `setPageContext` call site), and `ctaHistory`
  (recorded from the hero and Conversion Experience's decision cards) —
  see `features/homepage/ai-companion/AiCompanion.docs.md`.
- **Local component state** — everything else (BuildPath preview's
  selected goal, which FAQ is expanded, each demo's own data) is plain `useState`, per `docs/architecture.md`'s "state
  belongs as close as possible to where it's used."

## Rendering strategy

`page.tsx` is a **Server Component** (`export default async function
HomePage()`) that reads the `byld_intro_seen` cookie via `cookies()` and
passes it to `<ArrivalExperience initialHasSeenIntro={…} />`, so a
returning visitor's very first server-rendered HTML never includes the
intro overlay — no flash before it disappears. This is the only reason
the page is a Server Component; every module it renders is a Client
Component, since interaction is the entire point of each one (CLAUDE.md
Part 26: "Client Components only when interaction requires it," and here
it always does).

Reading `cookies()` forces per-request rendering, which the page declares
explicitly (`export const dynamic = "force-dynamic"`) per Part 26's "every
route must explicitly choose a rendering strategy" rather than leaving it
as an implicit side effect of the `cookies()` call. The tradeoff — no
static prerender for `/` — buys the zero-flash returning-visitor skip
Part 9 requires ("Returning visitors: 0 seconds").

`ScrollDepthTracker` exists solely because of this: `useScrollDepth()` is
a client-only hook, and the page itself can't call hooks directly since
it's an async Server Component. It's a one-line client boundary that
mounts the hook and renders `null`.

## Motion architecture

Three animation patterns cover the entire homepage:

1. **`Reveal`** (`components/Reveal`) — scroll-triggered fade + slide-up,
   `whileInView`, fires once. Not used above the fold: Journey
   Selection is what visitors wait for, so it's simply there.
2. **`staggerContainer` / `staggerItem`** (`lib/motion-variants.ts`) — for
   content that should animate in together on mount (not scroll-tied),
   e.g. on the solution pages. The Adaptive Hero fades each journey in
   as one piece.
3. **The Arrival Experience's own stage timeline** (`useArrivalSequence`)
   — a bespoke `setTimeout`-driven sequence, not a Motion variant, since
   it needs to coordinate multiple sequential reveals (outline → fill →
   tagline → navigation) against a fixed budget (CLAUDE.md Part 9: under
   2 seconds).

All three respect `prefers-reduced-motion` — Motion-based ones
automatically via `MotionProvider`'s `reducedMotion="user"`, the Arrival
Experience via its own `skipIntro` check. Per CLAUDE.md Part 6 ("replace
movement with opacity" — not remove animation outright), reduced motion
still allows opacity fades; only translation/scale is suppressed. This
matters for a11y testing: a scan taken mid-fade can catch a genuinely
transient, sub-second low-contrast frame that isn't a real defect (see
`e2e/homepage.spec.ts`'s accessibility test, which waits for the demo to
finish fading in before scanning).

**Bug found and fixed during this milestone:** `useReducedMotion` always
reports `false` during SSR/hydration (its `getServerSnapshot`), so a
reduced-motion visitor with no `byld_intro_seen` cookie mounts with
`skipIntro: false` and only flips to `true` once the client media query
resolves, one render later. `useArrivalSequence`'s effect handled that
transition's `onComplete` callback but never updated `stage`, so the
visitor got stuck on `stage: "initial"` — the full-screen overlay never
unmounted and blocked every click underneath it. Fixed in
`useArrivalSequence.ts` (`setStage("complete")` in the `skipIntro`
branch), with a regression test covering the flip-after-mount case.

## Accessibility

- **Heading hierarchy is deliberate, not incidental.** Most modules were
  built and tested in isolation across earlier phases, each with no
  top-level heading of its own — fine for an isolated Storybook story,
  but it breaks heading order once nine of them are stacked on one real
  page (e.g. Journey Selection had no heading at all, and the Adaptive
  Hero's headline defaulted to a second `<h1>`). Phase 12 gave every
  section a real `<h2>` title — verbatim from CLAUDE.md's own headline
  options where the spec provides them (Parts 13, 15, 18), quoted spec
  prose where it doesn't (Parts 10, 12, 14, 17) — and let Journey
  Selection's new heading own the page's single `<h1>`, since it's the
  first section in the documented flow (Journey Selection → Hero, not the
  other way around). See `Heading`'s `variant`/`as` split
  (`components/Heading`): `variant` controls visual size, `as` controls
  the semantic tag, so a card title can look like an `h5` while rendering
  as whatever `h2`–`h6` the surrounding document outline actually needs.
  Every Milestone 9 section follows the same discipline via `SectionHeader`
  (default `headingVariant="h2"`), so the outline stays intact as sections
  are added.
- **Verified, not assumed.** `e2e/homepage.spec.ts` runs a full
  `@axe-core/playwright` scan (`wcag2a`, `wcag2aa`, `best-practice`)
  against the real built page — zero violations. This is in addition to,
  not instead of, the per-component Storybook a11y gate
  (`docs/architecture.md`'s "primary accessibility gate") every module
  already passes in isolation.
- **Lighthouse (mobile, simulated slow phone, local production build):**
  Performance 82, Accessibility 100, Best Practices 100, SEO 100. An
  earlier version of this page dismissed "Document does not have a meta
  description" as a false positive. It was real: the tag was streamed into
  the body (see "Search engines", above).

## Fictional data

Several modules need realistic content Byld IQ doesn't have yet (no
client history, no published case studies). Per CLAUDE.md Part 13's
"never invent numbers" and Part 7's honesty requirements, every module
using invented content says so in its own `.docs.md` and keeps the
fabrication contained and consistent:

- **`FICTIONAL_COMPANIES`** (`features/case-studies/data/`) — one roster
  of clearly-fictional companies (Fieldnote, Atlas Logistics, Nova
  Commerce, Northwind AI, Harborline Cloud, Acme Health), reused by the
  case studies under `/work` and the demos in `#your-path`, so the same fictional client doesn't
  accidentally get contradictory details in two places.
- **`TESTIMONIALS`** (`features/case-studies/data/testimonials.ts`) —
  invented quotes from invented people. No longer on the homepage: next to
  the heading "What clients say" they read as real endorsements. Don't
  bring them back; use real ones.
- **`KNOWLEDGE_ARTICLES`** (`features/knowledge/data/`) — local typed data,
  deliberately _not_ wired to the `content-collections` MDX pipeline (see
  "Scope boundaries," below).

## Scope boundaries

This milestone builds the homepage experience honestly, which means
several modules are real, working UI in front of no backend at all — and
say so in their own copy rather than pretending otherwise (CLAUDE.md Part
19: "clicking a slot or submitting an email genuinely updates state...
but neither has a backend yet... Both say so in their own copy"):

| What looks real                                      | What it actually is                                                                                                                                                                                       |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Byld AI Companion conversation                       | Keyword-regex intent matching (`engine/intents.ts`) against a fixed response table (`engine/responses.ts`) — **not** a live LLM. "Thinking…" is a fixed `setTimeout` delay, not token streaming.          |
| Online booking (`/contact`, `/book`)                 | Live, from the hub in `.env.production` (`NEXT_PUBLIC_BOOKING_API_URL`). While nothing can be booked there, the pages ask visitors to email some times. See `features/booking/README.md`.                 |
| Newsletter signup (Knowledge Center only)            | Subscribing opens an email to the inbox. Connect a mailing list service when there is one.                                                                                                                |
| `/buildpath` and `/knowledge` routes                 | Real, minimal Next.js pages (with real `generateMetadata`/`generateStaticParams`) rather than modals or dead links — but a teaser of the full CLAUDE.md Part 17/18 products, not the products themselves. |
| The five demos in `#your-path`                       | Working mini-products over local made-up data, labeled as such on the page.                                                                                                                               |
| Knowledge Center articles, Proof Engine case studies | Local typed data (see "Fictional data," above), not a CMS.                                                                                                                                                |

None of this is a shortcut taken silently — every one of these decisions
is documented in the relevant module's own `.docs.md`, and none of them
block a real backend from being added later without changing the UI
contract (e.g. `useAiCompanion`'s `sendMessage` already has the shape a
real API call would need).

## Testing

- **Unit** (`*.test.tsx`, Vitest + Testing Library): one per component,
  per the standard contract.
- **Storybook a11y** (`vitest --project=storybook`): every module's
  stories pass the same axe gate as every design-system primitive.
- **E2E** (`e2e/homepage.spec.ts`, `e2e/not-found.spec.ts`, Playwright):
  the real composed page — arrival skip, every section rendering in
  order, a choice leading to its demo and on to BuildPath, the Back button,
  Davinci Sphere's screens, opening the AI Companion, theme switching, and
  the full-page axe scan. `e2e/seo.spec.ts` covers "Search engines", above.
