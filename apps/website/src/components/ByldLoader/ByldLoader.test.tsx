import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ByldLoader } from "./ByldLoader";
import { BYLD_LOADERS } from "./ByldLoader.catalog";

describe("ByldLoader", () => {
  it("announces what is loading as text, not only as a label", () => {
    render(<ByldLoader label="Loading case studies" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading case studies");
  });

  it.each(BYLD_LOADERS)("draws $variant and hides the drawing from assistive tech", (loader) => {
    const { container } = render(<ByldLoader variant={loader.variant} />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(`.byl-${loader.variant}`)).toBeInTheDocument();
  });

  it("keeps ids unique when the same loader appears twice", () => {
    const { container } = render(
      <>
        <ByldLoader variant="wireframe" />
        <ByldLoader variant="wireframe" />
      </>,
    );
    const ids = [...container.querySelectorAll("[id]")].map((element) => element.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
