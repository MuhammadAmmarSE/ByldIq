import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockTrack } = vi.hoisted(() => ({ mockTrack: vi.fn() }));

vi.mock("@/providers/AnalyticsProvider", () => ({
  useAnalytics: () => ({ track: mockTrack }),
}));

import {
  AiCompanionStoreProvider,
  useAiCompanionStore,
} from "@/providers/AiCompanionStoreProvider";
import { StoreProvider, useAppStore } from "@/providers/StoreProvider";
import type { Journey } from "@/types/journey";

import { AdaptiveHero } from "./AdaptiveHero";
import { HERO_CONTENT } from "./data/hero-content";

function Harness({ journey }: { journey?: Journey }) {
  const setJourney = useAppStore((state) => state.setJourney);
  const stored = useAppStore((state) => state.journey);
  const ctaHistory = useAiCompanionStore((state) => state.ctaHistory);
  useEffect(() => {
    if (journey) setJourney(journey);
  }, [journey, setJourney]);
  return (
    <>
      <AdaptiveHero />
      <p data-testid="journey">{stored ?? "none"}</p>
      <p data-testid="cta-history">{ctaHistory.join(", ")}</p>
    </>
  );
}

function renderHero(journey?: Journey) {
  return render(
    <StoreProvider>
      <AiCompanionStoreProvider>
        <Harness journey={journey} />
      </AiCompanionStoreProvider>
    </StoreProvider>,
  );
}

describe("AdaptiveHero", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    mockTrack.mockClear();
  });

  it("shows the first journey, without choosing it, until the visitor picks one", () => {
    renderHero();
    expect(
      screen.getByRole("heading", { name: HERO_CONTENT.startup.headline }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("journey")).toHaveTextContent("none");
  });

  it("shows the chosen journey with links that carry it on", () => {
    renderHero("commerce");

    expect(screen.getByRole("tab", { name: "Commerce" })).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByRole("heading", { name: HERO_CONTENT.commerce.headline }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Plan my product" })).toHaveAttribute(
      "href",
      "/buildpath?solution=commerce",
    );
    expect(screen.getByRole("link", { name: HERO_CONTENT.commerce.solutionLabel })).toHaveAttribute(
      "href",
      "/solutions/commerce",
    );
  });

  it("switches journey from the tabs, for the whole page", async () => {
    const user = userEvent.setup();
    renderHero();

    await user.click(screen.getByRole("tab", { name: "Platform" }));

    expect(
      screen.getByRole("heading", { name: HERO_CONTENT.platform.headline }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("journey")).toHaveTextContent("platform");
    expect(mockTrack).toHaveBeenCalledWith("journey_selected", {
      journey: "platform",
      previousJourney: null,
    });
  });

  it("loads a demo the visitor can use", async () => {
    const user = userEvent.setup();
    renderHero("startup");

    await user.click(await screen.findByRole("button", { name: /fix kitchen leak/i }));

    expect(screen.getByText("2 of 3 jobs done")).toBeInTheDocument();
    expect(mockTrack).toHaveBeenCalledWith("showcase_interaction", {
      pod: "startup",
      action: "toggle_job",
    });
  });

  it("tracks the main button and tells the AI companion about it", async () => {
    const user = userEvent.setup();
    renderHero("ai");

    await user.click(screen.getByRole("link", { name: "Plan my product" }));

    expect(mockTrack).toHaveBeenCalledWith("hero_cta_clicked", {
      journey: "ai",
      cta: "primary",
      label: "Plan my product",
    });
    expect(screen.getByTestId("cta-history")).toHaveTextContent("Plan my product");
  });
});
