import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

interface UserCredential {
  username: string;
  password: string;
}

const users = JSON.parse(
  readFileSync(new URL("../users.json", import.meta.url), "utf8"),
) as UserCredential[];
const user = users[0];
if (!user) throw new Error("users.json must contain at least one user.");

test.describe('Seed test', () => {
test("login with first user from users.json", {
  tag: ["@seed"],
  annotation: { type: "requirement", description: "seed AC1" },
}, async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username").fill(user.username);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL(/\/board$/);
  await expect(page.getByRole('button', {name: 'Logout'})).toBeVisible();
});
});
