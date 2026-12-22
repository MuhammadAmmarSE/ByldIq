import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { MobileProductPod } from "./MobileProductPod";

describe("MobileProductPod", () => {
  it("moves the day's progress as jobs are finished", async () => {
    const user = userEvent.setup();
    const onInteraction = vi.fn();
    render(<MobileProductPod onInteraction={onInteraction} />);
    expect(screen.getByText("1 of 3 jobs done")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /fix kitchen leak/i }));
    await user.click(screen.getByRole("button", { name: /meter replacement/i }));

    expect(screen.getByText(/all done/i)).toBeInTheDocument();
    expect(onInteraction).toHaveBeenCalledWith("toggle_job");
  });

  it("searches the job list", async () => {
    const user = userEvent.setup();
    render(<MobileProductPod />);

    await user.click(screen.getByRole("button", { name: "Search" }));
    await user.type(screen.getByLabelText("Search jobs"), "mill");
    expect(screen.getByText("Fix kitchen leak")).toBeInTheDocument();
    expect(screen.queryByText("Boiler service")).not.toBeInTheDocument();

    await user.type(screen.getByLabelText("Search jobs"), "zzz");
    expect(screen.getByText(/no jobs match/i)).toBeInTheDocument();
  });

  it("goes off duty from the profile", async () => {
    const user = userEvent.setup();
    render(<MobileProductPod />);

    await user.click(screen.getByRole("button", { name: "Profile" }));
    await user.click(screen.getByRole("switch", { name: "Available for jobs" }));
    expect(screen.getByText(/won't get new jobs/i)).toBeInTheDocument();
  });
});
