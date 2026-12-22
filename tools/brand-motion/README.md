# Brand motion

Builds the Byld IQ loading states and their preview page into `kit/`.

```bash
pnpm install
node tools/brand-motion/build.mjs
```

Needs `ffmpeg` on the path. It uses the website's Playwright; if its browser
isn't installed, set `CHROMIUM_PATH` to any Chromium.

## What's in the kit

| Path                      | What it is                                                         |
| ------------------------- | ------------------------------------------------------------------ |
| `index.html`              | Preview page: every loader, sample screens, rules, code            |
| `code/ByldLoader.tsx`     | React 19 component with every loader, no dependencies              |
| `code/byldiq-loader.css`  | The same styles for plain HTML                                     |
| `code/byldiq-loader.html` | Markup for each loader                                             |
| `gif/`                    | White background, for email and anywhere that only takes a picture |
| `webp/`, `apng/`          | Transparent, for light backgrounds                                 |
| `dark/`                   | Transparent WebP, for dark backgrounds                             |
| `png/`                    | One still per loader                                               |

`kit/` is generated. Change the sources in `src/` and build again.

The build also writes the website's copy of the component
(`apps/website/src/components/ByldLoader/`), which the `/brand-motion` page
shows. Add `--out some/folder` for a trial build that touches neither.

## The loaders

| Loader    | Use it for                                    |
| --------- | --------------------------------------------- |
| Draft     | Route changes and full-page loads             |
| Wireframe | A card, table or panel that is still fetching |
| Survey    | Longer jobs that work through something       |
| Compass   | A generic spinner, when the wait has no shape |
| Stack     | Waits that end in something new               |
| Node      | Buttons, table cells and toolbars             |

Their shapes come from the blueprint language in CLAUDE.md Part 5. None of them
is the logo or a stand-in for it. Colors come from the site's tokens
(`--color-foreground`, `--color-accent`, `--color-muted`).

## Adding the logo

CLAUDE.md Part 28 keeps the logo to official files only, and there isn't one in
the repository yet. When there is, save it as
`apps/website/public/brand/byldiq-icon-master-transparent.svg` (and
`byldiq-wordmark.svg` if the name has its own lettering) and build again. That adds:

- four logo loaders: trace, assemble, light and read
- the logo in the opening build, and the official wordmark in place of the name
  set in the heading font

The generator reads the paths from the file and never edits them. Only opacity,
stroke reveal, light and position move, and every loop rests on the untouched
logo. Before building, it compares its copy with your file pixel by pixel and
stops with a plain message if they differ, so a file it can't copy exactly
(bitmaps, live text, clip paths, masks, filters, blend modes, patterns) never
turns into a slightly wrong logo.
