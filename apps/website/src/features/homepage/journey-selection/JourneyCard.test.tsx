import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";

import { JOURNEY_DEFINITIONS, type JourneyDefinition } from "./data/journeys";
import { JourneyCard } from "./JourneyCard";

function requireFirstJourney(): JourneyDefinition {
  const [first] = JOURNEY_DEFINITIONS;
  if (!first) throw new Error("JOURNEY_DEFINITIONS must not be empty");
  return first;
}

const startup = requireFirstJourney();

function renderCard(props: Partial<ComponentProps<typeof JourneyCard>> = {}) {
  return render(<JourneyCard journey={startup} href="#your-path" isSelected={false} {...props} />);
}

describe("JourneyCard", () => {
  it("is a link to where the journey continues, with its title and description", () => {
    renderCard();
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "#your-path");
    expect(link).toHaveTextContent(startup.title);
    expect(link).toHaveTextContent(startup.description);
  });

  it("marks the chosen journey for assistive technology", () => {
    renderCard({ isSelected: true });
    expect(screen.getByRole("link")).toHaveAttribute("aria-current", "true");
  });

  it("reports hover and selection with the journey's id", async () => {
    const user = userEvent.setup();
    const onHover = vi.fn();
    const onSelect = vi.fn();
    renderCard({ onHover, onSelect });

    await user.click(screen.getByRole("link"));
    expect(onHover).toHaveBeenCalledWith(startup.id);
    expect(onSelect).toHaveBeenCalledWith(expect.anything(), startup.id);
  });
});
