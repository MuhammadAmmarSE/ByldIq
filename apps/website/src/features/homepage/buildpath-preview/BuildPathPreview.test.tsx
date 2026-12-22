import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockTrack } = vi.hoisted(() => ({ mockTrack: vi.fn() }));

vi.mock("@/providers/AnalyticsProvider", () => ({
  useAnalytics: () => ({ track: mockTrack }),
}));

import { SOLUTIONS } from "@/features/solutions";
import { StoreProvider, useAppStore } from "@/providers/StoreProvider";
import type { Journey } from "@/types/journey";

import { BuildPathPreview } from "./BuildPathPreview";
import { BUILDPATH_GOALS } from "./data/goals";

function WithJourney({ journey }: { journey?: Journey }) {
  const setJourney = useAppStore((state) => state.setJourney);
  useEffect(() => {
    if (journey) setJourney(journey);
  }, [journey, setJourney]);
  return <BuildPathPreview />;
}

function renderPreview(journey?: Journey) {
  return render(
    <StoreProvider>
      <WithJourney journey={journey} />
    </StoreProvider>,
  );
}

const cta = () => screen.getByRole("link", { name: "Get my full roadmap" });

describe("BuildPathPreview", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    mockTrack.mockClear();
  });

  it("invites a choice before one is made, and still leads to BuildPath", () => {
    renderPreview();
    expect(screen.getByText(/pick a goal to see this step change/i)).toBeInTheDocument();
    expect(cta()).toHaveAttribute("href", "/buildpath");
  });

  it("changes the roadmap and the link when a goal is picked, and tracks it", async () => {
    const user = userEvent.setup();
    renderPreview();

    await user.click(screen.getByRole("button", { name: "Automate a workflow" }));

    expect(screen.getByText(/map the manual process/i)).toBeInTheDocument();
    expect(cta()).toHaveAttribute("href", "/buildpath?solution=automation");
    expect(mockTrack).toHaveBeenCalledWith("buildpath_preview_goal_selected", {
      goal: "automate",
    });
  });

  it("starts from the journey chosen at the top of the page, until the visitor picks another goal", async () => {
    const user = userEvent.setup();
    renderPreview("commerce");
    expect(cta()).toHaveAttribute("href", "/buildpath?solution=commerce");

    await user.click(screen.getByRole("button", { name: "Build an AI product" }));
    expect(cta()).toHaveAttribute("href", "/buildpath?solution=artificial-intelligence");
  });

  it("tracks the main button", async () => {
    const user = userEvent.setup();
    renderPreview();
    await user.click(cta());
    expect(mockTrack).toHaveBeenCalledWith("buildpath_preview_cta_clicked", {});
  });

  it("sends every goal to a solution BuildPath knows", () => {
    const slugs = SOLUTIONS.map(({ slug }) => slug);
    for (const goal of BUILDPATH_GOALS) expect(slugs).toContain(goal.solutionSlug);
  });
});
