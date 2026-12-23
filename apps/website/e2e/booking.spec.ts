import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test.use({ timezoneId: "America/Chicago" });
test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));

/** Each test takes its own day: they run at the same time, on one calendar. */
async function pickTime(page: Page, day: number) {
  await page.getByRole("button", { name: "Next month" }).click();
  await page
    .getByRole("button", { name: /times free/ })
    .nth(day)
    .click();
  await page
    .getByRole("list", { name: /^Free times/ })
    .getByRole("button")
    .first()
    .click();
}

async function book(page: Page, day: number) {
  await pickTime(page, day);
  await page.getByLabel("Your name").fill("Alex Kim");
  await page.getByLabel("Email").fill("visitor@example.com");
  await page.getByLabel("Company").fill("Example Co");
  await page.getByLabel("Budget range").click();
  await page.getByRole("option", { name: "Not sure yet" }).click();
  await page.getByLabel("Project summary").fill("A booking tool for a small clinic.");
  await page.getByRole("button", { name: /^Book \d/ }).click();
  await expect(page.getByRole("heading", { name: "You're booked" })).toBeFocused();
}

async function expectAccessible(page: Page) {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

test("a visitor books, moves and cancels a call", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByLabel("Time zone")).toHaveValue("America/Chicago");
  await book(page, 0);
  await expect(page.getByText("9:00 AM to 9:30 AM")).toBeVisible();
  await expectAccessible(page);

  await page.getByRole("link", { name: "Move or cancel the call" }).click();
  await expect(page.getByRole("heading", { name: "Discovery call" })).toBeVisible();
  // The private part of the link never stays in the address.
  await expect(page).toHaveURL(/\/book\/manage$/);
  await expectAccessible(page);

  await page.reload();
  await page.getByRole("button", { name: "Move the call" }).click();
  await page.getByRole("button", { name: "9:30 AM" }).click();
  await page.getByRole("button", { name: /^Move it to .*9:30 AM$/ }).click();
  await expect(page.getByText(/Your call has a new time/)).toBeVisible();

  await page.getByRole("button", { name: "Cancel the call" }).click();
  await page.getByRole("button", { name: "Cancel the call" }).click();
  await expect(page.getByRole("heading", { name: "This call is canceled" })).toBeVisible();
});

test("the calendar works from the keyboard", async ({ page }) => {
  await page.goto("/book");
  await page
    .getByRole("button", { name: /times free/ })
    .first()
    .focus();
  const day = () => page.evaluate(() => (document.activeElement as HTMLElement).dataset.day ?? "");
  const first = await day();
  await page.keyboard.press("PageDown");
  await expect.poll(day).not.toBe(first);
  await page.keyboard.press("End");
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("[data-day]:focus")).toHaveAttribute("aria-label", /times free/);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("list", { name: /^Free times/ })).toBeVisible();
});

test("the form is accessible in dark mode, errors included", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/book");
  await expectAccessible(page);
  await pickTime(page, 3);
  await page.getByRole("button", { name: /^Book \d/ }).click();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await expectAccessible(page);
});

test("every step fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
  await page.goto("/book");
  await expect(page.getByRole("button", { name: /times free/ }).first()).toBeVisible();
  expect(await overflow()).toBe(0);
  await book(page, 4);
  expect(await overflow()).toBe(0);
  await page.getByRole("link", { name: "Move or cancel the call" }).click();
  await page.getByRole("button", { name: "Move the call" }).click();
  await expect(page.getByRole("button", { name: /times free/ }).first()).toBeVisible();
  expect(await overflow()).toBe(0);
});

test("the pages offer email while nothing can be booked", async ({ page }) => {
  // The stand-in answers "closed" for this link.
  await page.goto("/book/closed");
  await expect(page.getByText(/Online booking isn't open right now/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Suggest a time" })).toHaveAttribute(
    "href",
    /^mailto:support@byldiq\.com\?subject=Booking/,
  );
  await expect(page.getByRole("grid")).toHaveCount(0);
});
