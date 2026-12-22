import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockTrack, mockPush } = vi.hoisted(() => ({
  mockTrack: vi.fn(),
  mockPush: vi.fn(),
}));

vi.mock("@/providers/AnalyticsProvider", () => ({
  useAnalytics: () => ({ track: mockTrack }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

import {
  AiCompanionStoreProvider,
  useAiCompanionStore,
} from "@/providers/AiCompanionStoreProvider";
import { StoreProvider } from "@/providers/StoreProvider";
import { ToastProvider } from "@/components/Toast";

import { ConversionExperience } from "./ConversionExperience";

function renderConversionExperience() {
  return render(
    <StoreProvider>
      <AiCompanionStoreProvider>
        <ToastProvider>
          <ConversionExperience />
        </ToastProvider>
      </AiCompanionStoreProvider>
    </StoreProvider>,
  );
}

describe("ConversionExperience", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    mockTrack.mockClear();
    mockPush.mockClear();
  });

  it("starts BuildPath from the recommended card", async () => {
    const user = userEvent.setup();
    renderConversionExperience();

    await user.click(screen.getByRole("button", { name: "Start planning" }));

    expect(mockPush).toHaveBeenCalledWith("/buildpath");
    expect(mockTrack).toHaveBeenCalledWith("conversion_decision_selected", {
      decision: "buildpath",
      wasRecommended: true,
    });
  });

  it("goes to Davinci Sphere", async () => {
    const user = userEvent.setup();
    renderConversionExperience();

    await user.click(screen.getByRole("button", { name: "See Davinci Sphere" }));
    expect(mockPush).toHaveBeenCalledWith("/work/davinci-sphere");
  });

  it("offers nothing that can't be delivered yet: no booking, no newsletter", () => {
    renderConversionExperience();
    expect(screen.queryByText(/discovery call|availability/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("opens the AI companion when Ask Byld is chosen", async () => {
    const user = userEvent.setup();

    function Harness() {
      const isOpen = useAiCompanionStore((state) => state.isOpen);
      return (
        <>
          <ConversionExperience />
          <p data-testid="ai-open-state">{isOpen ? "open" : "closed"}</p>
        </>
      );
    }

    render(
      <StoreProvider>
        <AiCompanionStoreProvider>
          <ToastProvider>
            <Harness />
          </ToastProvider>
        </AiCompanionStoreProvider>
      </StoreProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Ask a question" }));
    expect(screen.getByTestId("ai-open-state")).toHaveTextContent("open");
  });

  it("records the chosen decision card in the AI Companion's ctaHistory", async () => {
    const user = userEvent.setup();

    function Harness() {
      const ctaHistory = useAiCompanionStore((state) => state.ctaHistory);
      return (
        <>
          <ConversionExperience />
          <p data-testid="cta-history">{ctaHistory.join(", ")}</p>
        </>
      );
    }

    render(
      <StoreProvider>
        <AiCompanionStoreProvider>
          <ToastProvider>
            <Harness />
          </ToastProvider>
        </AiCompanionStoreProvider>
      </StoreProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Start planning" }));
    expect(screen.getByTestId("cta-history")).toHaveTextContent("Plan your product");
  });

  it("expands an FAQ answer on click", async () => {
    const user = userEvent.setup();
    renderConversionExperience();

    await user.click(screen.getByRole("button", { name: "Can you sign an NDA?" }));
    expect(screen.getByText(/happy to sign one/i)).toBeInTheDocument();
  });
});
