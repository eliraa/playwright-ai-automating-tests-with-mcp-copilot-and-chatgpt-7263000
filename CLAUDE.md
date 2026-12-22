# BuggyBoard: Use Specs as Context

When working on the **BuggyBoard** web app (bug tracker SUT for the Playwright course):

1. **Read the constitution** (`specs/constitution.md`) and the specs under `specs/` before implementing. Use at least:
   - `specs/product/vision.md` – what we're building
   - `specs/design/theme.md` – color theme and UI/UX design rules
   - `specs/engineering/tech-stack.md` – stack and constraints
   - `specs/engineering/coding-standards.md` – style and architecture
   - `specs/engineering/development-process.md` – spec-first, feature-by-feature, pause for review
2. **For a feature**, use the corresponding spec in `specs/features/` (e.g. `specs/features/01-login.md`).
3. **Update** `specs/PROGRESS.md` when a feature or step is completed.
4. **Pause for review** after each feature; do not start the next feature until the user directs.
5. **Ask the user** when a decision is unclear instead of assuming.


# Pre-push privacy and secrets check

When the user asks whether it is safe to push (or similar, e.g. "is it safe to push?"):

1. Run a **read-only** check. Do NOT modify any file.
2. Scope: everything staged or untracked-and-not-ignored (`git status`, `git diff --cached --name-only`), plus `docs/copilot-chats/*`, `docs/test-review.md`, `tests/`, `playwright.config.ts`, `package.json`, `package-lock.json`, `tsconfig.json` and `.gitignore`.
3. Look for: API keys, tokens, passwords, bearer/auth headers, private keys, connection strings (`ghp_`, `github_pat_`, `sk-`, `AKIA`, `xox`, `eyJ`, `password=`, `token=`); `.env` files or values copied from environment variables or Codespaces secrets; personal data (real emails, phone numbers, home addresses, full real names beyond a public GitHub handle, local absolute paths containing a username); URLs with tokens or session IDs (Codespaces forwarded-port URLs are fine to mention but are not secrets); credentials for real services. The course's demo test users (e.g. in `users.json`) are expected and fine.
4. Report a table: file | line | what was found | risk (High/Medium/Low) | suggested fix. NEVER print a full secret or personal value: show only the first 3 characters, then `***`. If nothing is found, say "No sensitive data found" and list the files checked.
5. Always end with a clear verdict: **SAFE TO PUSH** or **DO NOT PUSH**, with the reasons.


# Course Git workflow: section/clip branches

Permanent rules for the "Playwright with AI Agents" course. Apply them throughout the course.

## Branch naming

- When the user gives a section number and a clip number, create the corresponding branch from the current lesson branch and switch to it.
- Naming convention: `SS_CC` (two-digit section, two-digit clip). "Section 1, Clip 1" → `01_01`; "Section 2, Clip 3" → `02_03`.

## Starting a lesson (user gives section and clip)

1. **Check state first.** Run `git status` and `git branch --show-current` before switching. Make sure previous lesson changes are safely preserved.
2. **Save the chat session first.** Apply the "Before any branch change" rules in "Saving chat sessions" below. Do this before creating or switching to any branch.
3. **Uncommitted changes:** ask the user before committing them (this includes the session document). Do not commit on their behalf without asking, and do not switch while the session document would be left uncommitted on the wrong branch (see below).
4. **Branch exists:** switch to it (`git switch SS_CC`). Do not create a duplicate.
5. **Branch does not exist:** create it from the current lesson branch (`git switch -c SS_CC`) so previous progress is retained.
6. **Confirm** the active branch and wait for the user's next instructions.

## Completing a lesson (only when the user confirms it is complete)

1. **Review the changes:** `git status` and `git diff` (staged, unstaged, and untracked files).
2. **Check for sensitive data** (read-only; see the pre-push check above). If anything is found, stop, report it (never print full values), and do not commit or push until the user decides.
3. **Commit** on the current lesson branch with a clear message.
4. **Push** the lesson branch (`git push -u origin SS_CC`). Never force.
5. **Report:** the active branch, commit hash, push status, and working tree status.

## Safety rules

- Preserve all previous lesson branches.
- Never merge into `main`.
- Never force-push (no `--force` or `--force-with-lease`).
- Never delete existing branches, local or remote.
- Never overwrite or discard existing changes (no `reset --hard`, `checkout --`, `clean -f`, forced switches, or stash drops without explicit approval).
- Outside the "Completing a lesson" step, do not push unless the user explicitly requests it.


# Saving chat sessions

Chat sessions are saved in two cases: (1) when the user says **"Save this chat session"**, and (2) before creating or switching to another Git branch (see "Before any branch change").

## How to save

1. Write a Markdown file in `docs/claude-chats/` named `YYYY-MM-DD_SS_CC_NN.md`: `YYYY-MM-DD` is the actual local date (run `date`), `SS` the course section, `CC` the clip, and `NN` a two-digit sequential session number for that date and lesson (start at `01`; check existing files). Take section/clip from the current lesson branch name (`SS_CC`); ask the user if it is unclear.
2. **One document per session.** If this chat session already has a document, update that same file (add the new work, refresh the branch, commit hash and date/time metadata) instead of creating a new one. Never overwrite or alter a document of a different session, and never create duplicates. Do not touch `docs/copilot-chats/`.
3. Verify against `git status`, `git diff`, `git log` and the actual files before writing. Clearly label **Verified** results versus **Assumptions** and **Proposed** changes. Never invent details.
4. Never include secrets or sensitive data (tokens, passwords, personal data, local paths containing a username, email addresses).
5. Each document must include:
   - Actual local date and time
   - Course section and clip
   - Current Git branch and commit hash
   - Session objectives
   - Detailed chronological summary of the work
   - Files created, modified, moved, renamed, or deleted
   - Technical implementation details and reasoning
   - Relevant before-and-after code snippets
   - Commands executed and their purpose
   - Problems encountered, root causes, and solutions
   - Test execution and validation results
   - Important technical concepts and learning points
   - Remaining issues and next steps
6. Do not store session history in `CLAUDE.md` or `AGENTS.md`.
7. Saving a session never commits, pushes, or switches branches by itself. No extra confirmation is needed just to save or update the document.

## Before any branch change

Before creating or switching to another branch:

1. Check whether this chat session has a document in `docs/claude-chats/`, and whether any work was done since it was last saved (compare against the document's recorded commit hash, `git status`, and the conversation).
2. If the document is missing or outdated, tell the user, then automatically save or update it (rules above) without asking for confirmation.
3. Save it on the **outgoing** branch, before switching. Because uncommitted files travel with a switch, ask the user (per the uncommitted-changes rule) whether to commit the session document on the outgoing branch first; do not switch until the user decides, so the document is never lost or left on the destination branch by accident.
4. Follow all Git safety rules below: no changes or session documentation may be lost during the transition.


# Playwright MCP test execution reports

After every test execution with Playwright MCP, report it as a structured QA Test Execution Report. Apply this automatically to all test executions. This replaces any earlier reporting format; do not use a generic "execution summary".

## Required content

- **Test Case ID** and **Test Case Name**. Use the IDs in the test plan. If the plan has none, use a feature-based convention such as `CB-001` for Create Bug (number in plan order), and state that the ID is assigned.
- **Environment and browser** (app URL, browser/engine, how it was launched).
- **Preconditions**.
- **Individually numbered steps** (Step 1, Step 2, ...). Keep the original step numbering and expected results from the test plan; never merge separate steps.
- For every step: **Action**, **Expected Result**, **Actual Result**, **Status** (✅ PASS, ❌ FAIL, ⚠️ BLOCKED, or NOT EXECUTED). Use individual checkmarks (✅ / ❌) for each validation within a step.
- At the end: **Total steps**, **Passed**, **Failed**, **Blocked / not executed**, **Overall result**, **Additional findings** (only if applicable), and **Cleanup status**.

## Style

Use clear Markdown headings, horizontal separators (`---`) between sections and steps, bold labels, and inline code for UI elements, field names, values, URLs, and API endpoints. Be evidence-based and concise: no introductory or closing paragraphs.

## Template

```markdown
# QA Test Execution Report

**Test Case ID:** `CB-001`
**Test Case Name:** ...
**Environment:** ...
**Browser:** ...

**Preconditions:**
- ...

---

## Step 1: <short title>

**Action:** ...
**Expected Result:** ...
**Actual Result:**
- ✅ validation 1
- ✅ validation 2

**Status:** ✅ PASS

---

## Test Summary

**Total steps:** N  |  **Passed:** N  |  **Failed:** N  |  **Blocked / not executed:** N
**Overall result:** ✅ PASSED / ❌ FAILED / ⚠️ PARTIALLY VERIFIED

**Additional findings:** (only if applicable)
**Cleanup status:** ...
```


# Test plan and test file organization

- Keep all test plans under `specs/testing/`. There is one comprehensive application plan (`BUGGYBOARD_TEST_PLAN.md`) and one active feature plan per feature (for Create Bug: `specs/testing/create-bug.md`).
- Keep automated test scripts under `tests/` (active) or `futureTests/` (not run by default). Do not keep plans or other documents there.
- Update the existing test plans instead of creating duplicate, backup, or alternate copies. Git history is the backup.
- Present test plan review findings (retain / consolidate / remove) directly in the chat for the user's approval. Do not create separate review Markdown files, and do not delete or merge plan files before the user approves.
- Document approved test plan changes in the existing Claude chat session document in `docs/claude-chats/`.

# Playwright test naming and metadata convention (mandatory)

Applies to every Playwright test in `tests/` and `futureTests/` (and subdirectories), whether generated by the Generator Agent, AI-assisted or written manually.

1. **Title:** only the Test Case ID (when the test has one, e.g. `CB-001`, `BS-001`) followed by a clear, descriptive name. No `@tags`, no `AC` references and no other metadata in the title.
2. **Tags:** use Playwright's native `tag` property (e.g. `tag: ["@06-create-bug"]`). Existing tags such as `@seed` must be kept, because `npm test` filters with `--grep-invert @seed`.
3. **Requirements:** put acceptance criteria and requirement references in the native `annotation` property, as `{ type: "requirement", description: "<feature> AC<n>" }` (e.g. `"06-create-bug AC3"`; several criteria in one description, e.g. `"03-login AC11 AC12"`).
4. **Do not invent metadata.** Only record Test Case IDs, tags and requirement references that exist in the test plan or feature spec.

```ts
test(
  "CB-001 user can create a HIGH bug",
  {
    tag: ["@06-create-bug"],
    annotation: { type: "requirement", description: "06-create-bug AC3" },
  },
  async ({ page }) => {
    // test logic
  },
);
```

The Generator Agent workflow (`.github/agents/playwright-test-generator.agent.md`) must follow this convention when it calls `generator_write_test`. Changing the metadata format must not change test logic, assertions, locators, data, cleanup or which tests are in the active suite.


# Shared Playwright helpers (reuse before adding)

Shared technical helpers live in one file, `helpers/test-helpers.ts`. Tests in `tests/` and `futureTests/` import from `../helpers/test-helpers` (or `../../helpers/test-helpers` in a subfolder).

- **Reuse first.** Before writing any new setup, login, data, API or cleanup code, read `helpers/test-helpers.ts` and use what exists: `login`, `user`/`users`, `uniqueId`, `uniqueToken`, `uniqueTitle`, `buildBug`, `getBugs`, and `createBugTracker()` (`create`, `track`, `trackByTitle`, `trackByPrefix`, `forget`, `cleanup`). Do not copy this logic into a test file.
- **Add to the helper only when needed:** if a technical step is needed by more than one test and does not exist yet, add one small function to `helpers/test-helpers.ts` instead of duplicating it. Do not create additional helper files, classes, Page Object Models or custom fixtures.
- **Keep the test readable (Arrange-Act-Assert).** Scenario-specific data, UI actions and business assertions stay visible in the test; only repetitive technical details go in helpers.
- **Cleanup deletes only what the test created:** create bugs through `bugs.create` (API setup) or register UI-created bugs with `bugs.track`/`bugs.trackByTitle` (or `bugs.trackByPrefix` for a unique per-run prefix), and call `bugs.cleanup(request)` in `afterEach` or `finally`, nested so that cleanup still runs when the lookup throws. Never delete pre-existing records.
- A scenario that tests creating a bug (for example CB-001) must still create it through the UI; API setup is for the data a scenario needs but does not test.


# Filesystem safety rules

- **Never create temporary git worktrees (or any copy of the project) that contain junctions or symlinks to the project's `node_modules` directory.** Removing such a worktree, or deleting a junction with the wrong command, follows the link and deletes the real `node_modules` (this happened on 2026-12-21 and also crashed the running backend). To compare against an older version, use `git show <rev>:<path>`, `git diff`, or a fresh copy with its own `npm ci`.
- **Never perform destructive filesystem operations without explicit user approval.** This includes `rm -rf`, `git worktree remove --force`, `git clean`, recursive deletes, deleting or replacing directories, `npm ci` on an existing `node_modules`, and removing junctions. Verify the exact target first (including whether it is a link), and ask. Deleting test data this session created, by its tracked ID, is the only exception.

