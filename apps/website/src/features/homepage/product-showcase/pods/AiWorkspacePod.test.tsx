import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AiWorkspacePod } from "./AiWorkspacePod";

describe("AiWorkspacePod", () => {
  it("answers a sample question when it is picked", async () => {
    const user = userEvent.setup();
    const onInteraction = vi.fn();
    render(<AiWorkspacePod onInteraction={onInteraction} />);

    await user.click(screen.getByRole("button", { name: "How do I add a teammate?" }));

    expect(screen.getByText("Thinking…")).toBeInTheDocument();
    expect(await screen.findByText(/choose Invite/, {}, { timeout: 2000 })).toBeInTheDocument();
    expect(onInteraction).toHaveBeenCalledWith("message_sent");
  });

  it("answers the same question typed another way", async () => {
    const user = userEvent.setup();
    render(<AiWorkspacePod />);

    await user.type(screen.getByLabelText("Ask the assistant"), "what tier do we have?{Enter}");
    expect(await screen.findByText(/You're on Growth/, {}, { timeout: 2000 })).toBeInTheDocument();
  });

  it("says so when it doesn't know, instead of pretending", async () => {
    const user = userEvent.setup();
    render(<AiWorkspacePod />);

    await user.type(screen.getByLabelText("Ask the assistant"), "what's the weather?");
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(
      await screen.findByText(/only know a few sample answers/, {}, { timeout: 2000 }),
    ).toBeInTheDocument();
  });
});
