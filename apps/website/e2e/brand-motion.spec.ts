import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Brand motion page", () => {
  test("shows every loader and replays the opening build", async ({ page }) => {
    await page.goto("/brand-motion");
    await expect(
      page.getByRole("heading", { level: 1, name: "Loading states drawn like plans" }),
    ).toBeVisible();
    for (const name of ["Draft", "Wireframe", "Survey", "Compass", "Stack", "Node"]) {
      await expect(page.getByRole("heading", { level: 3, name, exact: true })).toBeVisible();
    }
    await page.getByRole("button", { name: "Play again" }).click();
    await expect(page.getByRole("main").getByRole("img", { name: "Byld IQ" })).toBeVisible();
  });

  test("rests in a finished state under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/brand-motion");
    await expect(page.getByRole("button", { name: "Play again" })).toHaveCount(0);
    // The page itself fades in once on load; nothing may still be moving after that.
    await expect
      .poll(() =>
        page.evaluate(
          () => document.getAnimations().filter((a) => a.playState === "running").length,
        ),
      )
      .toBe(0);
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`has no accessibility violations in ${colorScheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto("/brand-motion");
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test("fits a phone without sideways scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/brand-motion");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBe(0);
  });
});
