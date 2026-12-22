# ByldLoader

Byld IQ's branded loading states: `draft`, `wireframe`, `survey`, `compass`,
`stack` and `node`. See them all at `/brand-motion`.

`ByldLoader.tsx` and `ByldLoader.catalog.ts` are generated. Change the sources
in `tools/brand-motion/src` and run `node tools/brand-motion/build.mjs`.

## Usage

```tsx
<ByldLoader variant="draft" label="Loading page" />
<ByldLoader variant="node" size={20} duration="1.5s" label="Exporting" />
```

## Props

| Prop       | Type                | Default     | Notes                                         |
| ---------- | ------------------- | ----------- | --------------------------------------------- |
| `variant`  | `ByldLoaderVariant` | `"draft"`   | `BYLD_LOADERS` lists what each one suits.     |
| `size`     | `number`            | `96`        | Width and height in pixels.                   |
| `duration` | `string`            | `"2.4s"`    | One cycle. `1.5s` in buttons.                 |
| `label`    | `string`            | `"Loading"` | What screen readers hear. Say what's loading. |

## Accessibility

`role="status"` around hidden text, so the label is announced. Under
`prefers-reduced-motion` each loader rests in its finished state.

## Do / Don't

- Do pick by the kind of wait, not by looks.
- Don't use one where a `Skeleton` already matches the final layout.
- Don't treat any of them as the logo (CLAUDE.md Part 28).
