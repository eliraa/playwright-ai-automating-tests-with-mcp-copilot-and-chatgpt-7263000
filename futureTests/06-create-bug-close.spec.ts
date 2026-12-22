import { expect, test } from "@playwright/test";
import { login } from "../helpers/test-helpers";

test.beforeEach(async ({ page }) => {
  await login(page);
});

test("X closes the create-bug modal without saving", {
  tag: ["@06-create-bug"],
  annotation: { type: "requirement", description: "06-create-bug AC5" },
}, async ({ page }) => {
  const title = `closed-with-x-${Date.now()}`;
  await page.getByRole("button", { name: "New Bug" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title").fill(title);
  await dialog.getByLabel("Description").fill("Not saved.");
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
  await page.reload();
  // exact: true avoids substring matches; toHaveCount(0) retries until the bug is absent.
  await expect(page.getByText(title, { exact: true })).toHaveCount(0);
});
