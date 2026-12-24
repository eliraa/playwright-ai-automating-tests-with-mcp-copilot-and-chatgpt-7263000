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

Chat sessions are saved in two cases: (1) when the user says **"Save this chat session"**, and (2) before creating or switching to another Git branch (see "Before any branch change"). There are no other commands or workflows.

## Where and how

1. Write a Markdown file in `docs/claude-chats/` named `YYYY-MM-DD_SS_CC_NN.md`: `YYYY-MM-DD` is the actual local date (run `date`), `SS` the course section, `CC` the clip, and `NN` a two-digit sequential session number for that date and lesson (start at `01`; check existing files). Take section/clip from the current lesson branch name (`SS_CC`); ask the user if it is unclear. Do not touch `docs/copilot-chats/`.
2. Verify against `git status`, `git diff`, `git log` and the actual files before writing. Never invent details, quotations, reasoning, instructor requirements or lesson titles; write "not recorded" instead. Label **Verified** (checked against git, command output or files), **Assumption** and **Proposed** items.
3. Never include secrets or sensitive data (tokens, passwords, personal data, local paths containing a username, email addresses).
4. Saving a session never commits, pushes, or switches branches by itself. No extra confirmation is needed just to save or update the document.
5. Do not store session history in `CLAUDE.md` or `AGENTS.md`.

## Branch and session boundaries

- One chat conversation can span several Git branches. Keep **one document per branch and chat session**.
- Keep updating the existing document while the work stays on the same branch and in the same chat session. Create a new document when starting a new branch or a new chat session.
- Finalize the outgoing branch's document before switching branches. Never alter a document of a different branch or session, except to add a clearly labelled retrospective correction.
- Keep the chronological order. A file cannot contain its own commit hash: record the implementation commit and update the document in the next save; label any metadata that is known to be stale.
- Do not carry uncommitted changes (including the session document) into another branch (see "Before any branch change").

## Session document structure

Every session document starts with a short metadata table (local date and time, course section and clip, branch, implementation commit hash, session number) and then has exactly these six sections:

1. **Lesson & Instructor Requirements.** Chapter (section) and exact lesson title; branch, date and session number; what the instructor explains; what the instructor expects us to implement; learning objectives. Keep **instructor requirements** separate from **additional improvements** (anything the user or Claude added). Use only what the user stated; write "not recorded" when unknown.
2. **Chronological Session History.** Numbered events in order: user questions, discussions and prompts; important AI responses and decisions; user feedback and corrections. Keep meaningful technical discussion, not only final results.
3. **Implementation & Code Examples.** What was implemented and why; files created, modified, moved or removed; important snippets and before-and-after examples; technical reasoning; how the components work together.
4. **Learning Takeaways.** Technical concepts covered, explained with examples from this project; understanding shown by the user's questions, reasoning and corrections; topics that still need practice. Do not assume the user understands code because AI implemented it.
5. **Mistakes, Corrections & Pending Findings.** Mistakes by Claude Code or ChatGPT, wrong assumptions and decisions; how each was discovered and corrected; actual impact, verification and prevention; unresolved defects, limitations and technical debt. Say who found it and separate real mistakes from design preferences, application defects and pre-existing test issues. Reference the `HR-nnn` entry in `HUMAN_REVIEW.md` when the user found or challenged the issue.
6. **Verification & Git Status.** Commands run and results; test and validation outcomes; checks not performed and why; implementation commits and push status; working tree status.

## Human review record

`HUMAN_REVIEW.md` is the single central record of the user's reviews, challenges, corrections and directions (stable IDs `HR-001`, `HR-002`, ..., chronological by branch). It is the only extra documentation file; do not create other review files, indexes, summaries or templates.

- When saving a session that contains a meaningful human intervention, add or update its entry there and link the session document. Cross-reference instead of repeating the full description. Do not record every minor question as a demonstrated competency.
- Each entry has: AI work; attribution (category, and who identified, proposed, implemented and verified); user contribution; outcome and evidence; demonstrated competency; link to the session document. Keep entries short; detail stays in the session document.
- **Attribution must be accurate.** Use exactly one category per entry: **User-identified**, **Collaborative review** or **AI-identified, user-directed**. Attribution follows who identified or initiated the issue: AI assistance with the solution, prompt wording or implementation does not change it (a user-identified issue stays user-identified, an AI-found issue stays AI-identified). Never credit an AI-found issue to the user, and do not treat relaying an AI-written prompt as independent identification or design. Use "my observation" or "my reasoning" only for what the user themselves originated. Mark information that comes only from the user's ChatGPT conversations as *external evidence, not independently verified*; do not present it as Claude Code chat history. Use the user's original wording where available; do not invent quotations, reasoning, instructor requirements or lesson titles; list unverified details explicitly. Do not overstate the user's coding contribution or technical understanding.

**Consult it before working (continuous human-in-the-loop feedback).** The record is also input for future work, not only a log. These rules are mandatory:

- **Consult first.** Before generating or refactoring tests, modifying the framework (helpers, configuration, agent files, rules) or reviewing AI-generated code, read the relevant entries of `HUMAN_REVIEW.md` (historical findings, corrections and technical decisions). Read only what is relevant; do not copy its contents into `CLAUDE.md`, code comments or other documents.
- **Apply the lessons.** Use what the relevant entries establish so that a previously identified mistake does not recur.
- **Classify what you find.** Distinguish a resolved issue (fixed and verified), a pending finding (documented, not fixed), a design decision (a deliberate choice that still applies) and a context-specific exception (valid only in its original situation, not a general rule). Say which one an entry is before relying on it.
- **Verify against history.** During verification, check whether the new implementation repeats any relevant previously documented mistake, and report the result.
- **Cite the entries.** Reference the applicable `HR-nnn` IDs when a historical finding influences an implementation or review decision (in the answer, the session document or the review notes).
- **Raise conflicts.** If a historical decision conflicts with the current requirements or instructions, state the conflict and ask the user; do not apply the old decision blindly, and do not silently override it.

## Before any branch change

Before creating or switching to another branch:

1. Check whether this chat session has a document for the outgoing branch in `docs/claude-chats/`, and whether any work was done since it was last saved (compare against the recorded commit hash, `git status`, and the conversation).
2. If the document is missing or outdated, tell the user, then automatically save or update it (rules above) without asking for confirmation. Update `HUMAN_REVIEW.md` if the session contains a meaningful human intervention.
3. Save it on the **outgoing** branch, before switching. Because uncommitted files travel with a switch, ask the user (per the uncommitted-changes rule) whether to commit the session document on the outgoing branch first; do not switch until the user decides, so the document is never lost or left on the destination branch by accident.
4. Follow all Git safety rules above: no changes or session documentation may be lost during the transition.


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


# Atomic test design (mandatory)

Applies to every Playwright test in `tests/` and `futureTests/`, whether generated by the Generator Agent, AI-assisted or written manually.

- **Atomic, not Grand Tour.** One test covers one primary behavior, so a failure points to one cause and is easy to debug. Do not chain several behaviors, searches or scenarios into one test; split them.
- **Arrange-Act-Assert.** Arrange the data and page state, perform the one action under test, then assert the outcome for that behavior (see "Keep the test readable" above).
- **Independent.** A test never relies on state left by another test or on test order; it creates what it needs and removes what it created.
- **Reuse.** Use the shared setup, cleanup and helpers described in "Shared Playwright helpers" above; do not duplicate them.
- **Isolated data, safe for parallel runs** (`fullyParallel` is on). Use unique data per test (`uniqueToken`, `uniqueTitle`, `buildBug`). Unique titles prevent duplicate-locator collisions, but they do not isolate search or list results: other tests' records can still match a query. Assert only on the test's own records, and never delete or depend on pre-existing records.
- **Keep the original scenario when splitting an exercise.** Splitting a Grand Tour must preserve the original behaviors, queries, data and expected results; do not add scenarios or change the search behavior.


# Filesystem safety rules

- **Never create temporary git worktrees (or any copy of the project) that contain junctions or symlinks to the project's `node_modules` directory.** Removing such a worktree, or deleting a junction with the wrong command, follows the link and deletes the real `node_modules` (this happened on 2026-12-21 and also crashed the running backend). To compare against an older version, use `git show <rev>:<path>`, `git diff`, or a fresh copy with its own `npm ci`.
- **Never perform destructive filesystem operations without explicit user approval.** This includes `rm -rf`, `git worktree remove --force`, `git clean`, recursive deletes, deleting or replacing directories, `npm ci` on an existing `node_modules`, and removing junctions. Verify the exact target first (including whether it is a link), and ask. Deleting test data this session created, by its tracked ID, is the only exception.

