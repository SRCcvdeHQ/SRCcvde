import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const path of [
  "/",
  "/services",
  "/start",
  "/privacy",
  "/terms",
  "/cookies",
  "/accessibility",
]) {
  test(`${path} has a direct route, metadata, and accessible content`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    expect(response?.headers()["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    );
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      `https://srccvde.com${path === "/" ? "/" : path}`,
    );
    expect(errors).toEqual([]);
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });
}
test("retired pages redirect to their home sections", async ({ request }) => {
  for (const [from, to] of [
    ["/process", "/#process"],
    ["/work", "/#work"],
    ["/about", "/#about"],
  ]) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    expect(res.headers()["location"]).toContain(to);
  }
});
test("unknown URL returns a real 404", async ({ page }) => {
  expect((await page.goto("/not-a-real-page"))?.status()).toBe(404);
});
test("failed intake preserves the brief", async ({ page }) => {
  await page.route("**/api/inquiry", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "Please retry later." }),
    }),
  );
  await page.goto("/start");
  await page.getByLabel("Your name").fill("Test User");
  await page.getByLabel("Email", { exact: false }).fill("person@example.test");
  await page.getByRole("button", { name: "Website", exact: true }).click();
  await page
    .getByLabel("Tell us the idea")
    .fill("A small website for an isolated automated test.");
  await page.getByRole("button", { name: "Send my idea" }).click();
  await expect(page.getByRole("status")).toContainText("Please retry later.");
  await expect(page.getByLabel("Your name")).toHaveValue("Test User");
});
test("sticky mobile button waits until the hero has scrolled away", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "only shown on phones");
  await page.goto("/");
  const sticky = page.locator("a.mcta");
  await expect(page.locator(".hero .btn")).toBeVisible();
  await expect(sticky).toBeHidden();
  await page.locator("#pricing").scrollIntoViewIfNeeded();
  await expect(sticky).toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(sticky).toBeHidden();
  await page.goto("/services");
  await expect(sticky).toBeInViewport();
});
test("picking a project in the hero brings it forward with its own link", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".deck-cap")).toContainText("Last Bite Standing");
  await page.getByRole("button", { name: "Show Nexus" }).press("Enter");
  await expect(page.locator(".deck-cap")).toContainText("Nexus");
  await expect(page.locator(".deck-cap a")).toHaveAttribute(
    "href",
    "https://nexus.sciencebyhugs.com",
  );
});
test("a pricing plan link opens the form with that plan picked", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Start with Members" }).click();
  await expect(page).toHaveURL(/\/start\?plan=members$/);
  await expect(
    page.getByRole("button", { name: "Members · $300" }),
  ).toHaveAttribute("aria-pressed", "true");
});
