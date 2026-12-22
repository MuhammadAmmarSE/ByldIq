import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockTrack, mockScroll } = vi.hoisted(() => ({
  mockTrack: vi.fn(),
  mockScroll: vi.fn(() => true),
}));

vi.mock("@/providers/AnalyticsProvider", () => ({
  useAnalytics: () => ({ track: mockTrack }),
}));
vi.mock("@/utils/scrollToSection", () => ({ scrollToSection: mockScroll }));

import { StoreProvider, useAppStore } from "@/providers/StoreProvider";

import { JourneySelector } from "./JourneySelector";

function CurrentJourney() {
  return <p data-testid="journey">{useAppStore((state) => state.journey) ?? "none"}</p>;
}

function renderSelector() {
  return render(
    <StoreProvider>
      <JourneySelector />
      <CurrentJourney />
    </StoreProvider>,
  );
}

describe("JourneySelector", () => {
  beforeEach(() => {
    // StoreProvider rehydrates the journey from localStorage on mount, so
    // one test's choice would leak into the next.
    localStorage.clear();
  });

  afterEach(() => {
    mockTrack.mockClear();
    mockScroll.mockClear();
  });

  it("offers five journeys, each linking to the section that answers it", () => {
    renderSelector();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(5);
    for (const link of links) {
      expect(link).toHaveAttribute("href", "#your-path");
      expect(link).not.toHaveAttribute("aria-current");
    }
  });

  it("stores the choice, tracks it, and takes the visitor to that section", async () => {
    const user = userEvent.setup();
    renderSelector();

    await user.click(screen.getByRole("link", { name: /startup/i }));

    expect(screen.getByTestId("journey")).toHaveTextContent("startup");
    expect(screen.getByRole("link", { name: /startup/i })).toHaveAttribute("aria-current", "true");
    expect(mockTrack).toHaveBeenCalledWith("journey_selected", {
      journey: "startup",
      previousJourney: null,
    });
    expect(mockScroll).toHaveBeenCalledWith("your-path");
  });

  it("works from the keyboard", async () => {
    const user = userEvent.setup();
    renderSelector();

    await user.tab();
    await user.tab();
    await user.keyboard("{Enter}");

    expect(screen.getByTestId("journey")).toHaveTextContent("enterprise");
    expect(mockScroll).toHaveBeenCalledWith("your-path");
  });

  it("leaves modified clicks to the browser", async () => {
    const user = userEvent.setup();
    renderSelector();

    await user.keyboard("{Control>}");
    await user.click(screen.getByRole("link", { name: /commerce/i }));
    await user.keyboard("{/Control}");

    expect(mockScroll).not.toHaveBeenCalled();
  });

  it("reflects a journey already in the store", () => {
    function Harness() {
      const setJourney = useAppStore((state) => state.setJourney);
      useEffect(() => setJourney("platform"), [setJourney]);
      return <JourneySelector />;
    }

    render(
      <StoreProvider>
        <Harness />
      </StoreProvider>,
    );

    expect(screen.getByRole("link", { name: /platform/i })).toHaveAttribute("aria-current", "true");
  });
});
