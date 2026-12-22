import { existsSync } from "node:fs";
import path from "node:path";

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

const { mockTrack } = vi.hoisted(() => ({ mockTrack: vi.fn() }));

vi.mock("@/providers/AnalyticsProvider", () => ({
  useAnalytics: () => ({ track: mockTrack }),
}));

import { DAVINCI_SPHERE_SCREENS } from "./data/davinci-sphere";
import { OurWork } from "./OurWork";

describe("OurWork", () => {
  afterEach(() => {
    mockTrack.mockClear();
  });

  it("links to the product and to its page here", async () => {
    const user = userEvent.setup();
    render(<OurWork from="home" />);

    expect(screen.getByRole("link", { name: /visit davincisphere\.com/i })).toHaveAttribute(
      "href",
      "https://davincisphere.com",
    );
    const page = screen.getByRole("link", { name: "What we built" });
    expect(page).toHaveAttribute("href", "/work/davinci-sphere");

    await user.click(page);
    expect(mockTrack).toHaveBeenCalledWith("davinci_sphere_link_clicked", {
      target: "case-study",
      from: "home",
    });
  });

  it("switches between the product's screens", async () => {
    const user = userEvent.setup();
    render(<OurWork from="home" />);
    expect(screen.getByRole("img", { name: /register/i })).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /ai assistant/i }));

    expect(screen.getByRole("img", { name: /assistant answering/i })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: /register/i })).not.toBeInTheDocument();
    expect(mockTrack).toHaveBeenCalledWith("davinci_sphere_screen_viewed", { screen: "assistant" });
  });

  it("has the picture for every screen", () => {
    for (const { image } of DAVINCI_SPHERE_SCREENS) {
      expect(existsSync(path.join(process.cwd(), "public", image)), image).toBe(true);
    }
  });
});
