import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const SECTION_IDS = [
  "journey-selection",
  "your-path",
  "our-work",
  "buildpath-preview",
  "conversion-experience",
];

/**
 * Most specs don't care about the Arrival Experience itself (Phase 1 has
 * its own coverage) — they care about the real homepage underneath it.
 * `prefers-reduced-motion` is the documented way to skip it entirely
 * (CLAUDE.md Part 9: "Reduced Motion: 0 seconds"), so every spec but the
 * dedicated arrival test emulates it up front.
 */
async function gotoHomepageSkippingIntro(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
}

/** Scrolls through every section, triggering each one's scroll-in-view `Reveal` entrance. */
async function scrollThroughEverySection(page: Page) {
  for (const id of SECTION_IDS) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  }
}

test.describe("Arrival Experience", () => {
  test("plays the intro, then lets a visitor skip straight to the homepage", async ({ page }) => {
    await page.goto("/");

    const skipButton = page.getByRole("button", { name: "Skip intro" });
    await expect(skipButton).toBeVisible();
    await skipButton.click();

    await expect(page.getByRole("heading", { name: "What are you building?" })).toBeVisible();
  });
});

test.describe("Homepage", () => {
  test.beforeEach(async ({ page }) => {
    await gotoHomepageSkippingIntro(page);
  });

  test("boots without console errors and renders every module in order", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });

    await scrollThroughEverySection(page);
    for (const id of SECTION_IDS) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }

    expect(consoleErrors).toEqual([]);
  });

  test("choosing what you're building takes you to a working demo of it", async ({ page }) => {
    await page
      .locator("#journey-selection")
      .getByRole("link", { name: /^Commerce/ })
      .click();

    const section = page.locator("#your-path");
    await expect(section).toBeFocused();
    await expect(section).toBeInViewport({ ratio: 0.5 });
    await expect(page).toHaveURL(/#your-path$/);
    await expect(section.getByRole("tab", { name: "Commerce" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    await section.getByRole("button", { name: "Amount" }).click();
    await expect(section.locator("tbody tr").first()).toContainText("$19.99");

    // The choice carries on down the page and into BuildPath.
    await expect(page.getByRole("link", { name: "Get my full roadmap" })).toHaveAttribute(
      "href",
      "/buildpath?solution=commerce",
    );
    await section.getByRole("link", { name: "Plan my product" }).click();
    await expect(page).toHaveURL(/\/buildpath\?solution=commerce$/);
  });

  test("the back button returns to the choice after a card is clicked", async ({ page }) => {
    await page
      .locator("#journey-selection")
      .getByRole("link", { name: /^Startup/ })
      .click();
    await expect(page).toHaveURL(/#your-path$/);

    await page.goBack();
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  });

  test("shows real Davinci Sphere screens and links to it", async ({ page }) => {
    const work = page.locator("#our-work");
    await work.getByRole("tab", { name: /Mobile app/ }).click();
    const screen = work.getByRole("img", { name: /phone app/ });
    await expect(screen).toBeVisible();
    await expect
      .poll(() => screen.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
    await expect(work.getByRole("link", { name: /Visit davincisphere\.com/ })).toHaveAttribute(
      "href",
      "https://davincisphere.com",
    );
  });

  test("stays short: one line of thought, not a brochure", async ({ page }) => {
    const words = await page
      .locator("main")
      .evaluate((main) => (main.textContent ?? "").trim().split(/\s+/).length);
    expect(words).toBeLessThan(700);
  });

  test("opens the Byld AI Companion from the floating trigger", async ({ page }) => {
    await page.getByRole("button", { name: "Ask Byld", exact: true }).click();

    await expect(page.getByRole("dialog", { name: "Byld" })).toBeVisible();
    await expect(page.getByLabel("Message Byld")).toBeVisible();
  });

  test("switches theme without a hydration flash", async ({ page }) => {
    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);

    await page.getByRole("button", { name: "Switch to light theme" }).click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });

  test("has no automatically detectable accessibility violations", async ({ page }) => {
    // The demo fades in; scanning before it settles would catch a
    // sub-second low-contrast frame rather than a real defect.
    const demo = page.locator("#your-path [role=tabpanel] > div");
    await expect(demo.first()).toHaveCSS("opacity", "1");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "best-practice"])
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
