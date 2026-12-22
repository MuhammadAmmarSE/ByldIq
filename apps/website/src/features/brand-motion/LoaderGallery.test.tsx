import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { BYLD_LOADERS } from "@/components/ByldLoader";

import { LoaderGallery } from "./LoaderGallery";

const loaders = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>(".byl")];

describe("LoaderGallery", () => {
  it("shows every loader with its use, and announces none of them", () => {
    render(<LoaderGallery />);
    for (const { title } of BYLD_LOADERS) {
      expect(screen.getByRole("heading", { level: 3, name: title })).toBeInTheDocument();
    }
    expect(screen.queryByRole("status", { name: /loading/i })).not.toBeInTheDocument();
  });

  it("changes the speed of every loader", async () => {
    const { container } = render(<LoaderGallery />);
    await userEvent.click(screen.getByRole("button", { name: "Fast" }));
    expect(screen.getByRole("button", { name: "Fast" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Normal" })).toHaveAttribute("aria-pressed", "false");
    for (const loader of loaders(container)) {
      expect(loader.style.getPropertyValue("--byl-dur")).toBe("1.5s");
    }
  });

  it("changes the size of every loader", () => {
    const { container } = render(<LoaderGallery />);
    fireEvent.change(screen.getByLabelText("Size"), { target: { value: "40" } });
    for (const loader of loaders(container)) expect(loader).toHaveStyle({ width: "40px" });
  });
});
