import { readFileSync } from "node:fs";
import type { APIRequestContext, Page } from "@playwright/test";

interface UserCredential {
  username: string;
  password: string;
}

export const users = JSON.parse(
  readFileSync(new URL("../users.json", import.meta.url), "utf8"),
) as UserCredential[];

export const user = users[0];

if (!user) {
  throw new Error("users.json must contain at least one user.");
}

export async function login(page: Page): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Username").fill(user.username);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Login" }).click();
}

export interface BugInput {
  title: string;
  severity?: "high" | "mid" | "low";
  owner?: string;
  description?: string;
  state?: "open" | "closed";
}

export interface CreatedBug {
  id: number;
  title: string;
  severity: string;
  owner: string;
  description: string;
  state: string;
}

export type BugData = Required<Omit<BugInput, "state">> & Pick<BugInput, "state">;

/** Unique id for test data, e.g. `QA-1797678267370-k3j9xa` (timestamp + random, safe for parallel runs). */
export function uniqueId(label = "QA"): string {
  return `${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Unique letters-and-digits token, for data that must not be changed by punctuation normalization. */
export function uniqueToken(label = "QA"): string {
  return `${label}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

/** Unique title: the readable label followed by a unique id. */
export function uniqueTitle(label: string): string {
  return `${label} ${uniqueId()}`;
}

/** Bug test data with every field filled; override only what the scenario cares about. */
export function buildBug(overrides: Partial<BugData> = {}): BugData {
  return {
    title: uniqueTitle("Test bug"),
    severity: "mid",
    owner: user.username,
    description: "Created for a Playwright specification.",
    ...overrides,
  } as BugData;
}

/** All bugs from the API (fails the test when the request fails). */
export async function getBugs(request: APIRequestContext): Promise<CreatedBug[]> {
  const response = await request.get("/api/bugs");
  if (!response.ok()) {
    throw new Error(`Could not read bugs: ${response.status()}`);
  }
  return (await response.json()) as CreatedBug[];
}

export function createBugTracker() {
  const bugIds = new Set<number>();

  return {
    /** Creates a bug through the API. Accepts any 2xx response unless `expectedStatus` is given (e.g. 201). */
    async create(
      request: APIRequestContext,
      input: BugInput,
      options: { expectedStatus?: number } = {},
    ): Promise<CreatedBug> {
      // Seed through the API instead of the UI: it is much faster and keeps unrelated tests
      // from failing when the create-bug form itself is broken.
      const response = await request.post("/api/bugs", {
        data: {
          title: input.title,
          severity: input.severity ?? "mid",
          owner: input.owner ?? user.username,
          description: input.description ?? "Created for a Playwright specification.",
          ...(input.state ? { state: input.state } : {}),
        },
      });
      const { expectedStatus } = options;
      const accepted = expectedStatus === undefined ? response.ok() : response.status() === expectedStatus;
      if (!accepted) {
        const expected = expectedStatus === undefined ? "" : `expected ${expectedStatus}, got `;
        throw new Error(`Could not create test bug: ${expected}${response.status()}`);
      }
      const bug = (await response.json()) as CreatedBug;
      bugIds.add(bug.id);
      return bug;
    },
    /** Register a bug created through the UI so cleanup deletes it (only the bugs this test created). */
    track(id: number | string): void {
      bugIds.add(Number(id));
    },
    /** Register every bug with this exact title (the UI does not return the new bug's id). */
    async trackByTitle(request: APIRequestContext, title: string): Promise<void> {
      for (const bug of await getBugs(request)) {
        if (bug.title === title) bugIds.add(bug.id);
      }
    },
    /** Register every bug whose title starts with a unique, per-run prefix (fallback when an id is unknown). */
    async trackByPrefix(request: APIRequestContext, prefix: string): Promise<void> {
      for (const bug of await getBugs(request)) {
        if (bug.title.startsWith(prefix)) bugIds.add(bug.id);
      }
    },
    forget(id: number): void {
      bugIds.delete(id);
    },
    async cleanup(request: APIRequestContext): Promise<void> {
      // Delete only the bugs this test created (tracked by id) so parallel tests and the
      // shared DB are not affected; a failed delete throws so leaked data is noticed.
      for (const id of bugIds) {
        const response = await request.delete(`/api/bugs/${id}`);
        if (!response.ok()) {
          throw new Error(`Could not clean up test bug ${id}: ${response.status()}`);
        }
      }
      bugIds.clear();
    },
  };
}
