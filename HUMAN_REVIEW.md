# Human Review & Critical Thinking in AI-Assisted Test Automation

This document records, in short form, where the user reviewed, challenged, corrected or directed AI-assisted work in the BuggyBoard Playwright course, and how much of each contribution was independent. Technical detail, commands and verification results stay in the session documents linked from each entry.

## Evidence and attribution notes

**Evidence sources**
- **Claude Code chat / repository (Verified):** the recorded Claude Code conversation, committed documents and `git` history.
- **External ChatGPT conversations (supplied by the user, not independently verified):** the user's own ChatGPT conversations were not accessible to Claude Code. Attribution corrections that rely on them are marked *(ext.)*. They are treated as conversation evidence, not as verified Claude Code history.
- **Not recorded:** said as such. What the instructor explained is not recorded.

**Course context (from the user's ChatGPT conversations, *ext.*).** Course: *Playwright with AI: Agents, Context, and Test Automation Patterns*. Only the `03_01` title is confirmed as the instructor's exact title; the others are descriptive topics, not verified lesson titles.

| Branch | Topic | Title status |
| --- | --- | --- |
| 02_02 | Playwright configuration, seed test and initial test generation | Descriptive |
| 02_03 | Planner Agent, exploratory execution, spec-driven review and practical exercise | Descriptive |
| 03_01 | Converting test plans into Playwright test scripts | Confirmed instructor title |
| 03_02 | Atomic tests and shared helper refactoring | Descriptive |
| 03_03 | Splitting the Search Grand Tour into atomic tests (instructor repo branches `03_03b`/`03_03e`) | Lesson title not recorded |

Course material is separated from refactoring initiated during this work (for example the `CLAUDE.md` safety rules, `expectedStatus` and the documentation reorganization); where a finer split is not recorded, entries say so.

**Attribution categories**
- **User-identified:** the user noticed the problem or made the decision on their own.
- **Collaborative review:** the problem or solution was developed jointly by the user and an AI assistant.
- **AI-identified, user-directed:** an AI assistant found the problem or proposed the solution; the user relayed, requested, approved or directed the work.

Each entry separates who **identified** the problem, who **proposed** the solution, who **implemented** it (Claude Code, unless stated) and who **verified** it. Relaying a prompt written by ChatGPT does not mean the user independently found every issue or designed every solution. These entries show review and direction; they do not claim that the user wrote the code or that the user's understanding of the implementation was tested.

Session documents: [02_02](docs/claude-chats/2026-12-14_02_02_01.md) · [02_03 (12-14)](docs/claude-chats/2026-12-14_02_03_01.md) · [02_03 (12-19)](docs/claude-chats/2026-12-19_02_03_01.md) · [03_01](docs/claude-chats/2026-12-20_03_01_01.md) · [03_02](docs/claude-chats/2026-12-21_03_02_01.md) · [03_03](docs/claude-chats/2026-12-22_03_03_01.md)

## Independent Human Contributions

| Entry ID | User observation or intervention | Demonstrated competency |
| --- | --- | --- |
| [HR-002](#hr-002-overlapping-test-plans-consolidated) | Identified overlapping test plans and unnecessary documentation | Test asset hygiene; approval-gated cleanup |
| [HR-003](#hr-003-the-happy-path-must-be-scenario-1) | Challenged the scenario order and prioritized the Create Bug happy path | Test prioritization |
| [HR-007](#hr-007-use-the-existing-cb-001-test-do-not-duplicate-it) | Noticed that the Create Bug automated test already existed | Avoiding duplicate automation |
| [HR-008](#hr-008-generator-exercise-redirected-to-board-search) | Corrected ChatGPT's recommendation and redirected the Generator exercise to Board Search | Critical evaluation of AI advice |
| [HR-010](#hr-010-test-titles-tags-and-requirement-metadata-separated) | Requested separation of tags from test titles and insisted on applying the convention globally | Consistent, reportable test conventions |
| [HR-011](#hr-011-repetitive-technical-logic-moved-into-shared-helpers) | Identified excessive technical logic in test scripts and proposed extracting reusable logic into a helper | Readability and maintainability judgement |
| [HR-012](#hr-012-inspect-and-reuse-existing-helpers) | Requested inspection of existing repository helpers before introducing new ones | Reuse before new code |
| [HR-017](#hr-017-seed-test-stays-a-starting-point-not-run-alone) | Corrected ChatGPT's recommendation to execute the seed test separately, referring to the instructor's guidance | Following the course workflow over AI advice |
| [HR-019](#hr-019-chat-sessions-and-git-branches-are-different-boundaries) | Identified the distinction between chat session boundaries and Git branch documentation boundaries | Traceability of documentation to repository state |
| [HR-020](#hr-020-documentation-kept-proportional) | Challenged excessive documentation complexity and unnecessary file creation | Proportionality |
| [HR-023](#hr-023-instructors-search-scenarios-preserved) | Challenged putting the unique token into the search query and kept the review within the instructor's three original scenarios | Preserving exercise scope; critical evaluation of AI advice |

## Summary of all entries

| ID | Branch | Intervention | Attribution |
| --- | --- | --- | --- |
| HR-001 | 02_02 | Workflow rules moved from `AGENTS.md` to `CLAUDE.md` | Collaborative review |
| HR-002 | 02_03 | Overlapping test plans consolidated | User-identified |
| HR-003 | 02_03 | Happy path first | User-identified |
| HR-004 | 02_03 | Create Bug plan: spec-driven review | Collaborative review |
| HR-005 | 02_03 | Exploratory result and coverage reporting | AI-identified, user-directed |
| HR-006 | 02_03 | Board Search plan review and conditions | AI-identified, user-directed |
| HR-007 | 03_01 | Existing CB-001 test reused | User-identified |
| HR-008 | 03_01 | Generator exercise redirected to Board Search | User-identified |
| HR-009 | 03_01 | Code review of the generated BS-001 test | AI-identified, user-directed |
| HR-010 | 03_01 | Titles, tags and annotations separated | User-identified |
| HR-011 | 03_02 | Shared helper for repetitive logic | User-identified |
| HR-012 | 03_02 | Inspect and reuse existing helpers | User-identified |
| HR-013 | 03_02 | Weakened HTTP 201 assertion restored | AI-identified, user-directed |
| HR-014 | 03_02 | Prefix-based cleanup fallback restored | AI-identified, user-directed |
| HR-015 | 03_02 | Cleanup when the lookup throws | AI-identified, user-directed |
| HR-016 | 03_02 | Safety rules after the `node_modules` incident | AI-identified, user-directed |
| HR-017 | 03_02 | Seed test not run separately | User-identified |
| HR-018 | 03_02 | Backward-compatible `expectedStatus` | AI-identified, user-directed |
| HR-019 | 03_02 | Session versus branch documentation boundaries | User-identified |
| HR-020 | 02_03 to 03_02 | Documentation kept proportional | User-identified; structure collaborative |
| HR-021 | 03_02 | Scrutiny of Python-based file edits | User scrutiny of AI tooling |
| HR-022 | 03_03 | Code review of the atomic search tests | AI-identified, user-directed |
| HR-023 | 03_03 | Instructor's search scenarios preserved | User-identified; final decision collaborative |

---

## Branch 02_02

### HR-001: Workflow rules belong in `CLAUDE.md`, not `AGENTS.md`
- **AI work:** Claude Code created `AGENTS.md` with the course Git rules at the user's request (Verified). ChatGPT's earlier guidance about `AGENTS.md` was incorrect for Claude Code *(ext.)*.
- **Attribution:** Collaborative correction. Who first noticed is not recorded. Moving the rules to `CLAUDE.md` was requested by the user (Verified); Claude Code implemented it; `git` history (`db964a2`) verifies it.
- **Outcome:** Rules live in `CLAUDE.md`; `AGENTS.md` is only a pointer; `docs/claude-chats/` was created.
- **Competency:** Placing agent instructions where the tool reads them, without duplication.
- **Session:** [02_02](docs/claude-chats/2026-12-14_02_02_01.md)

## Branch 02_03

### HR-002: Overlapping test plans consolidated
- **AI work:** Four plans overlapped (`06-create-bug.md`, `BUGGYBOARD_TEST_PLAN.md`, `create-bug.md`, `plan-backup.md`). Claude Code had just added `create-bug.md`; who created the others is not recorded.
- **Attribution:** User-identified documentation problem (overlapping plans and unnecessary documentation); the consolidation procedure was developed with ChatGPT *(ext.)*.
- **User contribution:** Asked for one comprehensive plan and one feature plan, a content comparison, approval before deletion, and a check of the unique details against the feature specs ("Do not treat observed application behavior as a confirmed requirement").
- **Outcome and evidence:** Claude Code showed `plan-backup.md` identical after path normalization, mapped all 18 scenarios of `06-create-bug.md`, removed two files with `git rm` after approval; commit `8058dd9`.
- **Competency:** Test asset hygiene; traceability to requirements; approval-gated deletion.
- **Session:** [02_03 (12-14)](docs/claude-chats/2026-12-14_02_03_01.md)

### HR-003: The happy path must be Scenario 1
- **AI work:** The plan Claude Code wrote listed modal inspection first. When asked to run "the first scenario", Claude Code followed that order. This is not recorded as an independent AI execution error.
- **Attribution:** User-identified prioritization issue.
- **User contribution:** Required the successful create-and-save flow to be Scenario 1 and to be executed first, including persistence after reload.
- **Outcome and evidence:** Plan reordered; `CB-001` run, 7 of 7 steps passed, test bug deleted.
- **Competency:** Test prioritization (critical path first).
- **Session:** [02_03 (12-14)](docs/claude-chats/2026-12-14_02_03_01.md)

### HR-004: Create Bug plan reviewed against the specs
- **AI work:** The first plan encoded observed behavior as expected results (default `MID`, trimming, duplicate titles).
- **Attribution:** Collaborative review. The objective (a plan that describes required behavior, with the specs as source of truth) was instructor-led *(ext.)*. Claude Code identified findings F-01 to F-25. The approval conditions were formulated with ChatGPT *(ext.)* and relayed by the user.
- **User contribution:** Approved with conditions: keep length testing exploratory and invent no limits (F-01); verify the documented API contract before relaxing severity assertions (F-07); remove only real duplicates (F-15); defer F-24 and F-25.
- **Outcome and evidence:** Plan rewritten (28 scenarios, `[Spec]`/`[Observed]`/`[Impl]`/`[Exploratory]` tags, 13 requirement clarifications). For F-07 Claude Code searched `specs/` and found no documented response shape, status code or casing; commit `8cce3e9`.
- **Competency:** Directing a spec-driven review; approving AI findings selectively.
- **Session:** [02_03 (12-14)](docs/claude-chats/2026-12-14_02_03_01.md)

### HR-005: Exploratory result and coverage reporting
- **AI work:** The rewritten plan had no rule for undefined behavior, and "9 of 9 criteria covered" could be read as executed.
- **Attribution:** AI-identified reporting improvements, user-directed. The user's pre-commit instruction (Verified) required that exploratory scenarios not receive PASS automatically and that design coverage be separated from execution coverage.
- **Outcome and evidence:** Claude Code added a "Recording results" convention and an "Execution coverage" table (2 of 28 executed); commit `8cce3e9`. `OBSERVED` is the reporting convention adopted in this project for undefined behavior, not a universal rule for exploratory testing; it was used for BS-008, BS-016 and BS-017.
- **Competency:** Requiring unambiguous status semantics.
- **Sessions:** [02_03 (12-14)](docs/claude-chats/2026-12-14_02_03_01.md), [02_03 (12-19)](docs/claude-chats/2026-12-19_02_03_01.md)

### HR-006: Board Search plan review and approval conditions
- **AI work:** Claude Code's first 16-scenario plan.
- **Attribution:** AI-identified, user-directed. ChatGPT identified the review points (scenario counts, title-only scope, BUG-001 not pre-assigned FAIL, whitespace versus RC-04, the `login`/`log-in` example, completeness and correctness checks, no arbitrary performance threshold) and proposed the approval conditions *(ext.)*. Claude Code performed the detailed review (F-01 to F-19) and implemented the changes.
- **User contribution:** Relayed the review points and approved with conditions: independent expected sets (F-08), exploratory boundaries without invented limits (F-12), cleanup by tracked IDs with a run-prefix fallback, never deleting pre-existing records (F-17).
- **Outcome and evidence:** 17 scenarios; execution 13 PASS, 1 FAIL (BS-006, BUG-001 reproduced), 3 OBSERVED; cleanup confirmed, the six pre-existing bugs unchanged; commit `590c864`.
- **Competency:** Approving and directing a plan review; insisting on independent oracles and safe cleanup.
- **Session:** [02_03 (12-19)](docs/claude-chats/2026-12-19_02_03_01.md)

## Branch 03_01

### HR-007: Use the existing CB-001 test, do not duplicate it
- **AI work:** The first Generator request (interrupted) was for the first Create Bug scenario.
- **Attribution:** User-identified: the user noticed an automated Create Bug test already existed. The correction prompt was formulated by ChatGPT *(ext.)*.
- **Outcome and evidence:** Claude Code extended `tests/06-create-bug-save.spec.ts` only where CB-001 coverage was missing; the Generator tools were not used for it (edited directly). The first run failed on severity casing and was fixed. `npm test` 2 passed.
- **Competency:** Gap analysis between plan and existing automation.
- **Session:** [03_01](docs/claude-chats/2026-12-20_03_01_01.md)

### HR-008: Generator exercise redirected to Board Search
- **AI work:** ChatGPT first recommended implementing CB-001 even though a Create Bug test already existed, and then suggested CB-002 *(ext.)*.
- **Attribution:** User-identified course alignment correction *(ext.)*: the user challenged that direction and pointed out that the Generator exercise should use the Board Search plan created in the previous chapter's practical exercise. ChatGPT then provided the corrected BS-001 Generator prompt; the user relayed it and Claude Code executed it with the Playwright MCP Generator workflow.
- **Outcome and evidence:** Claude Code ran the MCP generator tools and wrote `tests/board-search/find-by-title.spec.ts`; the test passed and no test data remained.
- **Competency:** Critical evaluation of AI advice against the course goal.
- **Session:** [03_01](docs/claude-chats/2026-12-20_03_01_01.md)

### HR-009: Code review of the generated BS-001 test
- **AI work:** The generated BS-001 test passed.
- **Attribution:** AI-identified, user-directed. ChatGPT performed the technical code review after the user supplied the generated code *(ext.)*. The user requested that the findings and the learning takeaway be documented and decided to keep the test unchanged for this lesson (its goal was to understand the Generator workflow).
- **Findings (as recorded):** no explicit GET and DELETE status assertions; prefix-based assertion does not prove all unrelated results are excluded; cleanup does not check that pre-existing records are unchanged; duplicated login. Takeaway: a passing AI-generated test is not necessarily correct or complete.
- **Outcome and evidence:** Recorded as pending. Items 1 and 4 were later partly mitigated by helpers that throw on non-OK GET/DELETE and by the shared `login`; items 2 and 3 remain open.
- **Note:** The 03_01 document labels this review "human reviewer"; the retrospective supplement there corrects the attribution.
- **Session:** [03_01](docs/claude-chats/2026-12-20_03_01_01.md)

### HR-010: Test titles, tags and requirement metadata separated
- **AI work:** Titles carried inline tags and AC references.
- **Attribution:** User-identified. The user requested the separation and its global application; ChatGPT assisted with the native Playwright `tag`/`annotation` syntax and the implementation prompt *(ext.)*. Claude Code implemented it; comparison against `HEAD` verified it.
- **Outcome and evidence:** 65 tests in 29 files; 0 metadata mismatches; `--grep @seed` still works; commit `485116b`. `futureTests` were listed, not executed.
- **Competency:** Consistent, reportable test conventions.
- **Session:** [03_01](docs/claude-chats/2026-12-20_03_01_01.md)

## Branch 03_02

### HR-011: Repetitive technical logic moved into shared helpers
- **AI work:** Login, data setup and cleanup details were repeated inside test scripts.
- **Attribution:** User-identified. The user identified the readability concern and proposed a helper; ChatGPT assisted with the technical solution and prompt formulation *(ext.)*, and the specific functions were implemented by Claude Code.
- **User contribution:** Kept scenario data, UI actions and business assertions in the test (Arrange-Act-Assert); CB-001 still creates its bug through the UI; no extra helper files, classes, POMs or fixtures.
- **Outcome and evidence:** `helpers/test-helpers.ts` created by Claude Code; `npm test` 2 passed, `tsc` clean; commit `68f079c`.
- **Competency:** Separating intent from plumbing; limiting abstraction.
- **Session:** [03_02](docs/claude-chats/2026-12-21_03_02_01.md)

### HR-012: Inspect and reuse existing helpers
- **Attribution:** User-identified. The user asked that existing repository helpers be inspected before new ones are added; ChatGPT assisted by inspecting the repository and proposing the shared helper structure *(ext.)*. Claude Code implemented the reuse rule in `CLAUDE.md` and the Generator agent file.
- **Evidence:** Rule text in `CLAUDE.md` and `.github/agents/playwright-test-generator.agent.md`.
- **Competency:** Preventing duplicated utility code in AI-generated tests.
- **Session:** [03_02](docs/claude-chats/2026-12-21_03_02_01.md)

### HR-013: HTTP 201 assertion restored
- **AI work:** The refactor replaced BS-001's exact 201 check with `response.ok()`.
- **Attribution:** AI-identified, user-directed: ChatGPT identified the weakened assertion *(ext.)*; the user asked for it to be restored ("Do not weaken existing assertions during refactoring", Verified). Claude Code's first fix forced 201 for all callers (see HR-018).
- **Competency:** Directing an assertion-integrity fix.
- **Session:** [03_02](docs/claude-chats/2026-12-21_03_02_01.md)

### HR-014: Prefix-based cleanup fallback restored
- **Attribution:** AI-identified, user-directed: ChatGPT identified that the refactor removed BS-001's run-prefix cleanup *(ext.)*. The guarantee matches the F-17 condition of HR-006. Claude Code added `trackByPrefix`.
- **Evidence:** After runs the board holds only the six pre-existing bugs.
- **Session:** [03_02](docs/claude-chats/2026-12-21_03_02_01.md)

### HR-015: Cleanup when the lookup throws
- **Attribution:** AI-identified, user-directed. ChatGPT identified the risk that cleanup may be skipped when `trackByTitle` throws *(ext.)*; the user asked to verify it. Claude Code nested the lookup in `try/finally` and, by fault injection, itself discovered the residual leak: if `GET /api/bugs` fails after the UI save, the bug cannot be registered.
- **Outcome:** Failing assertion: cleanup ran. Throwing lookup: cleanup attempted, bug leaked (deleted by ID). Limitation recorded as open.
- **Session:** [03_02](docs/claude-chats/2026-12-21_03_02_01.md)

### HR-016: Safety rules after the `node_modules` deletion
- **Attribution:** AI-identified, user-directed. Claude Code caused and reported the incident (junction in a temporary worktree). ChatGPT proposed the safety rules and verification requirements *(ext.)*; the user directed them (verify `package*.json`, document the incident, two rules in `CLAUDE.md`).
- **Evidence:** `package.json` and `package-lock.json` unchanged; rules in `CLAUDE.md`.
- **Session:** [03_02](docs/claude-chats/2026-12-21_03_02_01.md)

### HR-017: Seed test stays a starting point, not run alone
- **AI work:** ChatGPT had recommended running the seed test separately *(ext.)*, and the user's refactoring request included that step (Verified). The user explicitly challenged that recommendation, referring to the instructor's guidance; no instructor quotation is recorded. Claude Code also refactored the seed test to use the shared `login`.
- **Attribution:** User-identified: the user challenged the standalone run, referring to the instructor's guidance ("following the course approach", Verified; the instructor's wording is not recorded). Restoring the inline login was a subsequent AI recommendation that the user accepted.
- **Outcome and evidence:** Seed restored (no diff against `HEAD`), excluded from `npm test`, not run.
- **Competency:** Following the course workflow over AI advice.
- **Session:** [03_02](docs/claude-chats/2026-12-21_03_02_01.md)

### HR-018: Backward-compatible `expectedStatus`
- **AI work:** The HR-013 fix made `create` require exactly 201 for every caller, including `futureTests`.
- **Attribution:** AI-identified, user-directed. ChatGPT identified the backward-compatibility issue and proposed an optional `expectedStatus` *(ext.)*; Claude Code implemented it.
- **Evidence:** `create(request, input, { expectedStatus })` keeps the `response.ok()` default; BS-001 passes 201; `futureTests` were not re-run (by instruction).
- **Session:** [03_02](docs/claude-chats/2026-12-21_03_02_01.md)

### HR-019: Chat sessions and Git branches are different boundaries
- **AI work:** The earlier `CLAUDE.md` rule ("one document per session") did not separate chat sessions from branches.
- **Attribution:** User-identified (the user independently challenged the boundary confusion *(ext.)*). Claude Code wrote the new rules.
- **Outcome:** `CLAUDE.md` now has "Branch and session boundaries" and the six-section structure.
- **Competency:** Documentation traceability to repository state.
- **Session:** [03_02](docs/claude-chats/2026-12-21_03_02_01.md)

### HR-020: Documentation kept proportional
- **Attribution:** User-identified: the user repeatedly challenged unnecessary documentation complexity and file creation. Verified examples: no separate review files or backup plans (plan consolidation and reviews), no separate review document for BS-001, no new commands for session saving, a single new file in the latest reorganization. The final structure was developed collaboratively.
- **Outcome:** One extra document (this file), no templates or indexes.
- **Competency:** Proportionality.
- **Sessions:** [02_03 (12-14)](docs/claude-chats/2026-12-14_02_03_01.md), [03_01](docs/claude-chats/2026-12-20_03_01_01.md), [03_02](docs/claude-chats/2026-12-21_03_02_01.md)

### HR-021: Scrutiny of Python-based file edits
- **AI work:** During the shared helper refactoring on branch `03_02`, a Python script was used to modify TypeScript files. The repository also records one-off Python edit scripts earlier (the metadata change in the 03_01 document).
- **Attribution:** User scrutiny of AI tooling and execution methods, not an independently identified functional defect. The user noticed the commands and asked why Python was involved; ChatGPT explained that Python was only a file-editing mechanism, not part of the project's technology stack, and recommended targeted native Edit operations *(ext.)*. The exact date is not confirmed.
- **Outcome:** No rule requiring native Edit operations was added to `CLAUDE.md`; none is claimed.
- **Competency:** Questioning how AI tools change files.

## Branch 03_03

### HR-022: Code review of the atomic search tests
- **AI work:** Claude Code split the instructor's Search Grand Tour into three atomic tests (`tests/search-bug/search-atomic.spec.ts`) and described the per-test title token as preventing parallel tests from seeing each other's rows.
- **Attribution:** AI-identified, user-directed. ChatGPT reviewed the file and identified the findings *(ext.)*; the user relayed and directed the review. Claude Code made the mistake (the comment) and corrected it.
- **Findings *(ext.)*:** the three tests follow the atomic structure and Arrange-Act-Assert. The token prevents duplicate locator matches but does not isolate search results from other parallel tests (the comment was misleading). The first test shows the ten matching bugs but does not independently prove that non-matching results are excluded. The module-level tracker, a redundant type declaration and position-based separation of test data are maintainability concerns, not blocking issues.
- **Outcome and evidence:** only the comment was corrected (`tsc` exit 0). The assertion limitation and maintainability points are documented, not refactored.
- **Session:** [03_03](docs/claude-chats/2026-12-22_03_03_01.md)

### HR-023: Instructor's search scenarios preserved
- **AI work:** ChatGPT considered `.fill(token)` and then proposed adding a non-matching bug to the first test *(ext.)*.
- **Attribution:** User-identified (the challenge to unnecessary changes and the preservation of the instructor's scope); the final decision was collaborative. The user questioned whether the token had to be in the search query and independently proposed `.fill(token)`; the discussion showed that it would change the original search behavior. The user then redirected the review to the instructor's three scenarios, and ChatGPT withdrew the non-matching-bug recommendation because it would overlap with the subset-matching scenario *(ext.)*.
- **Outcome:** the three behaviors (all, subset, no matches), queries, data and assertions were preserved; no test logic was changed.
- **Competency:** Preserving exercise scope; critical evaluation of AI advice.
- **Session:** [03_03](docs/claude-chats/2026-12-22_03_03_01.md)

---

## Remaining uncertainty

- The ChatGPT-based attributions marked *(ext.)* rest on the user's account; they are not in the Claude Code history.
- Only the 03_01 lesson title is confirmed; the other lesson descriptions are descriptive. Instructor explanations and the instructor's exact guidance (seed test) are not recorded.
- The origin of the three older test plans and who first noticed the `AGENTS.md` issue are not recorded.
- The exact date of the Python-edit question (branch 03_02) is not confirmed.
- The 03_03 review and discussion (HR-022, HR-023) come only from the user's ChatGPT conversation; the lesson title and the instructor's explanations are not recorded.

## Maintenance

Add an entry when a session contains a meaningful human intervention; keep it short, link the session document, and use the three attribution categories exactly. Do not record every minor question, and do not credit AI-found issues to the user.
