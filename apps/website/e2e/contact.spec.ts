import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("a visitor can reach Contact from the menu, the footer, the homepage and a solution", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const region of [
    page.getByRole("navigation", { name: "Primary" }),
    page.getByRole("contentinfo"),
  ]) {
    await expect(region.getByRole("link", { name: "Contact", exact: true })).toHaveAttribute(
      "href",
      "/contact",
    );
  }
  await expect(page.getByRole("contentinfo").getByText("support@byldiq.com")).toHaveAttribute(
    "href",
    "mailto:support@byldiq.com",
  );

  await page.locator("#conversion-experience").getByRole("link", { name: "Contact us" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.getByRole("heading", { level: 1, name: "Talk to us" })).toBeVisible();

  await page.goto("/solutions/startup");
  await page.locator("#get-started").getByRole("link", { name: "Contact us" }).click();
  await expect(page).toHaveURL(/\/contact$/);
});

test("the contact page copies the address and never invents a calendar", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/contact");

  await page.getByRole("button", { name: "Copy address" }).click();
  await expect(page.getByText("Email address copied", { exact: true }).first()).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("support@byldiq.com");

  await expect(page.getByText(/online booking is coming soon/i)).toBeVisible();
  await expect(page.getByRole("link", { name: "Suggest a time" })).toHaveAttribute(
    "href",
    /^mailto:support@byldiq\.com\?subject=Booking/,
  );
});

test("the contact page fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/contact");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test("the contact page has no automatically detectable accessibility violations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/contact");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
