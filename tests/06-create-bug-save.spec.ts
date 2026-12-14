import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

interface UserCredential {
  username: string;
  password: string;
}

interface Bug {
  id: number | string;
  title: string;
  severity: string;
  owner: string;
  description: string;
}

const users = JSON.parse(
  readFileSync(new URL("../users.json", import.meta.url), "utf8"),
) as UserCredential[];
const user = users[0];
if (!user) throw new Error("users.json must contain at least one user.");

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username").fill(user.username);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Login" }).click();
  // Wait for the board, otherwise the test starts while login is still in flight.
  await expect(page).toHaveURL(/\/board$/);
});

test("user can create a bug @06-create-bug AC3", async ({ page, request }) => {
  // Unique title so other tests can never match this bug.
  const bug = {
    title: `Playwright-created bug ${Date.now()}`,
    severity: "HIGH", // value we pick in the dropdown
    owner: user.username,
    description: "Created by the Playwright end-to-end test.",
  };

  try {
    await page.getByRole("button", { name: "New Bug" }).click();

    // Scope locators to the dialog so we never hit same-named fields behind it.
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByLabel("Title").fill(bug.title);
    await dialog.getByLabel("Severity").selectOption(bug.severity);
    await dialog.getByLabel("Owner").fill(bug.owner);
    await dialog.getByLabel("Description").fill(bug.description);
    await dialog.getByRole("button", { name: "Save" }).click();

    await expect(dialog).toBeHidden();
    // exact: true so "bug 17" can't match "bug 170".
    await expect(page.getByText(bug.title, { exact: true })).toBeVisible();

    // The board shows only the title; the API proves all four fields were stored.
    const bugs = (await (await request.get("/api/bugs")).json()) as Bug[];
    expect(bugs.find((b) => b.title === bug.title)).toMatchObject(bug);
  } finally {
    // Runs even if an assertion fails, so no test bugs are left behind.
    const bugs = (await (await request.get("/api/bugs")).json()) as Bug[];
    for (const b of bugs.filter((b) => b.title === bug.title)) {
      await request.delete(`/api/bugs/${b.id}`);
    }
  }
});