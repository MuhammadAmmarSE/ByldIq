"use client";

import { useId, useState, type CSSProperties } from "react";

import { BYLD_LOADERS, ByldLoader } from "@/components/ByldLoader";
import { Chip } from "@/components/Chip";
import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";

const surface = (background: string, ink: string, accent: string, quiet: string) =>
  ({
    background: `var(--color-${background})`,
    "--color-foreground": `var(--color-${ink})`,
    "--color-accent": `var(--color-${accent})`,
    "--color-muted": `var(--color-${quiet})`,
  }) as CSSProperties;

/** "Page" follows the visitor's theme. The rest pin a surface, whatever the theme is. */
const BACKDROPS: { label: string; style?: CSSProperties }[] = [
  { label: "Page" },
  { label: "Light", style: surface("neutral-0", "neutral-950", "primary-500", "neutral-500") },
  { label: "Dark", style: surface("neutral-950", "neutral-50", "primary-400", "neutral-400") },
  { label: "Brand", style: surface("primary-500", "neutral-0", "neutral-950", "neutral-200") },
];

const SPEEDS = [
  { label: "Slow", duration: "3.6s" },
  { label: "Normal", duration: "2.4s" },
  { label: "Fast", duration: "1.5s" },
];

interface ChoiceProps {
  label: string;
  options: { label: string }[];
  selected: number;
  onSelect: (index: number) => void;
}

function Choice({ label, options, selected, onSelect }: ChoiceProps) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-wrap items-center gap-2">
      <Text as="span" id={labelId} variant="caption" className="mr-1">
        {label}
      </Text>
      {options.map((option, index) => (
        <Chip
          key={option.label}
          variant={index === selected ? "accent" : "outline"}
          selected={index === selected}
          onClick={() => onSelect(index)}
          className="min-h-11 px-4"
        >
          {option.label}
        </Chip>
      ))}
    </div>
  );
}

/** Every loader, on any surface, at any speed and size. */
export function LoaderGallery() {
  const sizeId = useId();
  const [backdrop, setBackdrop] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [size, setSize] = useState(128);

  return (
    <section aria-labelledby="loaders-heading" className="space-y-8">
      <Heading variant="h2" id="loaders-heading">
        Six loaders, picked by the kind of wait
      </Heading>

      <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
        <Choice label="Backdrop" options={BACKDROPS} selected={backdrop} onSelect={setBackdrop} />
        <Choice label="Speed" options={SPEEDS} selected={speed} onSelect={setSpeed} />
        <div className="flex items-center gap-3">
          <label htmlFor={sizeId} className="text-muted text-sm">
            Size
          </label>
          <input
            id={sizeId}
            type="range"
            min={16}
            max={200}
            step={4}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
            className="accent-accent h-11 w-32"
          />
          <output htmlFor={sizeId} className="w-14 text-sm tabular-nums">
            {size}px
          </output>
        </div>
      </div>

      <ul className="border-border bg-border grid gap-px overflow-hidden rounded-xl border sm:grid-cols-2 lg:grid-cols-3">
        {BYLD_LOADERS.map(({ variant, title, use }) => (
          <li key={variant} className="bg-background flex flex-col">
            {/* Samples: nothing is loading, so nothing should be announced. */}
            <div
              aria-hidden="true"
              className="flex h-64 items-center justify-center overflow-hidden transition-colors"
              style={BACKDROPS[backdrop]?.style}
            >
              <ByldLoader variant={variant} size={size} duration={SPEEDS[speed]?.duration} />
            </div>
            <div className="border-border flex-1 space-y-2 border-t p-6">
              <Heading variant="h6" as="h3">
                {title}
              </Heading>
              <Text variant="caption">{use}</Text>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
