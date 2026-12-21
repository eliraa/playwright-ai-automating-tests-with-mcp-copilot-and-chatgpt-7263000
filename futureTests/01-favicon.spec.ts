import { expect, test } from "@playwright/test";

test("the app references the project favicon", {
  tag: ["@01-favicon"],
  annotation: { type: "requirement", description: "01-favicon AC1" },
}, async ({ page, request }) => {
  await page.goto("/login");

  const favicon = page.locator('link[rel="icon"]');
  await expect(favicon).toHaveAttribute("href", "/favicon.ico");
  // The <link> attribute alone does not prove the file exists; fetch it to catch a 404.
  const response = await request.get("/favicon.ico");
  expect(response.ok()).toBeTruthy();
});
