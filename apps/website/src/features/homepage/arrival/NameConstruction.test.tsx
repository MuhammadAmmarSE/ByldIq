import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NameConstruction } from "./NameConstruction";
import outline from "./name-outline.json";

describe("NameConstruction", () => {
  it.each(["empty", "guides", "outline", "solid"] as const)(
    "is one image named Byld IQ at the %s step",
    (step) => {
      render(<NameConstruction step={step} />);
      expect(screen.getByRole("img", { name: "Byld IQ" })).toBeInTheDocument();
    },
  );

  it("draws every letter of the name, in order", () => {
    expect(outline.glyphs.map((glyph) => glyph.char).join("")).toBe("ByldIQ");
  });

  it("keeps the same frame at every step, so nothing around it moves", () => {
    const { container, rerender } = render(<NameConstruction step="empty" />);
    const frame = container.querySelector("svg")?.getAttribute("viewBox");
    rerender(<NameConstruction step="solid" />);
    expect(container.querySelector("svg")?.getAttribute("viewBox")).toBe(frame);
  });
});
