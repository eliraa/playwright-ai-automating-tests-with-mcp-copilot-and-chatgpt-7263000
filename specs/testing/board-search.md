# Board Search End-to-End Test Plan

BuggyBoard lets a signed-in user filter the bug board by title with the search field in the title bar (left of the `New Bug` button). Requirements come from `specs/features/11-search-board.md` (the source of truth), with `13-bug-status.md` (search together with the state filter) and `10-sort-board-columns.md` (sorting). Behavior seen on the live app (explored 2026-12-19) is recorded separately and is never treated as a requirement.

## Suite: Board Search

### Seed

`tests/seed.spec.ts` (logs in as the first user from `users.json` and lands on `/board`). The application runs at `http://localhost:5173` (the frontend and `/api/bugs` answered with `200` before the exploration). Related plans: `specs/testing/create-bug.md` (structure reference) and `specs/testing/BUGGYBOARD_TEST_PLAN.md`. Do not duplicate Create Bug scenarios here; temporary bugs are only test data.

### Conventions

**Expected-result tags** (same as `create-bug.md`):

| Tag | Meaning |
| --- | --- |
| **[Spec]** | Confirmed requirement from a feature spec (reference given). A failure is a defect. |
| **[Observed]** | Behavior seen on the live app. Not a requirement. A difference is a finding to review. |
| **[Impl]** | Implementation behavior found by code inspection. Not a requirement. |
| **[Exploratory]** | Record the behavior; do not pass or fail on it. |
| **[Requirement clarification needed]** | The spec is silent or ambiguous. See `RC-xx` at the end. |
| **[Postcondition]** | Cleanup result that must hold after the scenario. |

**Scenario types.** Every scenario is exactly one of:
- **Specification-based**: every expected result is a `[Spec]` result.
- **Mixed**: a specification-based core plus steps that only record observations or clarifications.
- **Exploratory**: nothing is asserted against a requirement; behavior is recorded.

**Acceptance criteria (AC) numbering** follows the order in `specs/features/11-search-board.md`: AC1 blank field shows all bugs, AC2 typing filters by title, AC3 case, whitespace and punctuation normalization (including the `login` example), AC4 the X control clears the search, AC5 sorting is preserved, AC6 no-results message. `11 Design` means the Design section of that spec; `13` and `10` are the state-filter and sorting specs.

**Recording results** (follows `CLAUDE.md`; report each run in the QA Test Execution Report format).
- Specification-based scenarios: **PASS** only when every `[Spec]` result is verified; **FAIL** when a `[Spec]` result is violated; **BLOCKED** or **NOT EXECUTED** otherwise.
- `[Observed]` and `[Impl]` results are evidence only; a difference is a finding to review.
- Exploratory scenarios and steps tagged `[Requirement clarification needed]` or `[Exploratory]` never receive PASS. Record **OBSERVED** with the actual behavior. If an observation violates a confirmed `[Spec]` requirement, record **FAIL** for that requirement and flag a defect candidate.
- No execution result is assigned in this plan. Statuses exist only after a run.

**Known defect candidate BUG-001** (`docs/known-bugs.md`, status Open): searching `login` does not show `Issue with log-in`, which `11 Examples` and AC3 require. It is documented here only as background. Expectations stay as the spec states them and must not be rewritten to match the application. The status of BS-006 is assigned only when it is executed.

**General rules**
- Test case IDs (`BS-001`, ...) are permanent. Never renumber or reuse one; new scenarios take the next number.
- Start each scenario from the seed: logged in, on `/board`, `Open` filter (the default), search field blank.
- The database holds other bugs and the count is unknown. Never assert absolute row counts. Judge results only on the bugs the scenario created.
- **Independent expected results.** Every query lists, by hand, the bugs that must be present and the bugs that must be absent, written from the documented rules and the title text. Never compute expected results with the application's normalization logic or a re-implementation of it, because that could hide an implementation defect. Verify both directions: every expected bug is present (completeness) and every other bug the scenario created is absent (correctness).
- **Pre-existing bugs** may appear for plain (unprefixed) queries. Do not assert on them. If a visible pre-existing row clearly does not contain a punctuation-free query, record it as a finding.
- **Positive control.** A scenario that asserts a bug is absent also shows, in the same run, that the bug is findable (for example by its unique title), so a missing bug cannot cause a false pass.
- Use retrying assertions, never fixed sleeps. They are not a performance requirement.

**Test data.** Create only the bugs a scenario lists. Titles are `<prefix> <text>` where `<prefix>` = `BSQA<timestamp><random>` (letters and digits only, so it is unaffected by punctuation normalization), unique per run. Owner `bsqa-owner`, description `bsqa-description-marker` unless stated. Setup and cleanup use the API (`POST /api/bugs`, `PUT /api/bugs/{id}` to close a bug, `DELETE /api/bugs/{id}`); these are **[Impl]** because the API contract is undocumented (RC-09).

| Data | Title text (after the prefix) | Severity | State |
| --- | --- | --- | --- |
| D1 | `Login fails` | HIGH | Open |
| D2 | `Issue with log-in` | LOW | Open |
| D3 | `LOGIN Page   Spacing` (three spaces) | MID | Open |
| D4 | `Special: (brackets) & "quotes" #1` | HIGH | Open |
| D5 | `Closed Login fails` | LOW | Closed |
| D6 | `Zeta` | MID | Open |
| D7 | `Beta` | HIGH | Open |
| D8 | `Café résumé` | MID | Open |
| D9 | `Don't crash` | LOW | Open |
| D10 | `C++ crash` | MID | Open |

**Cleanup is a postcondition, performed even when a step fails.**
1. Record the `id` returned for every bug the scenario creates. Delete exactly those IDs.
2. If setup fails partway and an ID is unknown, delete only bugs whose title starts with this run's unique `<prefix>`.
3. Never delete a pre-existing record. Afterwards confirm that none of the scenario's bugs remain and that the set of pre-existing IDs is unchanged.

**Locators.** The search field is `getByRole('search', { name: 'Search bugs by title' })`; the clear control is `getByRole('button', { name: 'Clear search' })`; scope state-filter buttons to the group `Filter by bug state` and use exact names (`Open` also matches table rows named like bugs). Board rows are `button` elements containing `cell`s.

### Scenarios

#### BS-001. Find an existing bug by its title

**Objective:** A user can type a bug's title and see that bug, without unrelated bugs.

**Type:** Specification-based (happy path). **Traces to:** AC2; 11 Design.

**Suggested file:** `tests/board-search/find-by-title.spec.ts`

**Preconditions:** Seed login done; on `/board`; `Open` filter selected; search blank. Data: D1, D6, D7.

**Test data:** query `<prefix> Login fails`.

**Steps:**
  1. Click the search field and type the query.
    - expect: [Spec AC2] Present: D1 (its title is the query)
    - expect: [Spec AC2] Absent: D6 and D7 (their titles do not contain the query)
    - expect: [Spec AC2] No other row shown contains text unrelated to the query (any pre-existing row is reported, not asserted)
    - expect: [Spec 11 Design] The clear control appears next to the field (it shows when the field is not blank)

**Postcondition / cleanup (always performed, even on failure):** delete D1, D6, D7 by their recorded IDs (fallback: this run's prefix); confirm none remain.

#### BS-002. The blank search state shows the open bugs and no message

**Objective:** The initial board is unfiltered and the search UI is in its resting state.

**Type:** Specification-based. **Traces to:** AC1; 11 Design (field placement, X when not blank); 13 (default `Open` filter; RC-10).

**Suggested file:** `tests/board-search/blank-state.spec.ts`

**Preconditions:** Seed login done; on `/board`. Data: D1 (Open), D5 (Closed).

**Test data:** none.

**Steps:**
  1. Inspect the title bar and the table without typing.
    - expect: [Spec 11 Design] The search field is in the title bar to the left of `New Bug`
    - expect: [Spec AC1] The search field is blank
    - expect: [Spec AC1] Present: D1 (an open bug)
    - expect: [Spec 13] Absent: D5 (the default `Open` filter excludes closed bugs). AC1 says "all bugs"; read with spec 13 it means all open bugs (RC-10)
    - expect: [Spec AC1] No "no bugs matched" message is shown
    - expect: [Spec 11 Design, implied] The clear control is not shown while the field is blank (the spec says it appears when the field is not blank)

**Postcondition / cleanup (always performed, even on failure):** delete D1, D5 by their recorded IDs; confirm none remain.

#### BS-003. Partial title matches (prefix, middle, end)

**Objective:** Matching is a substring match on the title.

**Type:** Specification-based. **Traces to:** AC2.

**Suggested file:** `tests/board-search/partial-matches.spec.ts`

**Preconditions:** Seed login done; on `/board`. Data: D1, D3, D6.

**Test data:** queries `<prefix> Login` (start of a title), `ogin fai` (middle), `fails` (end). The full-title query is covered by BS-001.

**Steps:**
  1. Type `<prefix> Login`.
    - expect: [Spec AC2] Present: D1 and D3 (both titles begin with `<prefix>`, then `Login` / `LOGIN`; case is ignored by AC3)
    - expect: [Spec AC2] Absent: D6
  2. Replace the query with `ogin fai`.
    - expect: [Spec AC2] Present: D1 (`Login fails` contains `ogin fai`)
    - expect: [Spec AC2] Absent: D3 (its title continues `LOGIN Page`) and D6
  3. Replace the query with `fails`.
    - expect: [Spec AC2] Present: D1
    - expect: [Spec AC2] Absent: D3 and D6

**Postcondition / cleanup (always performed, even on failure):** delete D1, D3, D6 by their recorded IDs; confirm none remain.

#### BS-004. Case-insensitive matching

**Objective:** Upper and lower case in the query or title make no difference.

**Type:** Specification-based. **Traces to:** AC3 (case insensitive).

**Suggested file:** `tests/board-search/case-insensitive.spec.ts`

**Preconditions:** Seed login done; on `/board`. Data: D1 (`Login fails`), D3 (`LOGIN Page   Spacing`), D6.

**Test data:** queries `<prefix> login`, `<prefix> LOGIN`, `<prefix> LoGiN fails`.

**Steps:**
  1. Type `<prefix> login`, then replace it with `<prefix> LOGIN`.
    - expect: [Spec AC3] For both queries: present D1 and D3; absent D6. The two results are identical
  2. Type `<prefix> LoGiN fails`.
    - expect: [Spec AC3] Present: D1
    - expect: [Spec AC3] Absent: D3 (its title does not contain `login fails`) and D6

**Postcondition / cleanup (always performed, even on failure):** delete D1, D3, D6 by their recorded IDs; confirm none remain.

#### BS-005. Whitespace handling

**Objective:** Record what the documented whitespace rule does, and what is left open.

**Type:** Mixed. **Traces to:** AC3 (collapse whitespace); RC-04 for the undocumented parts.

**Suggested file:** `tests/board-search/whitespace.spec.ts`

**Preconditions:** Seed login done; on `/board`. Data: D1 (`Login fails`), D3 (`LOGIN Page   Spacing`, three spaces), D6.

**Test data:** queries `<prefix> login   fails` (three spaces), `<prefix> login page spacing` (single spaces), `  <prefix> login fails  ` (leading and trailing spaces), a query of three spaces only, and `<prefix> login` + non-breaking space (`U+00A0`) + `fails`.

**Steps:**
  1. Type `<prefix> login   fails`.
    - expect: [Spec AC3, collapse whitespace] Present: D1 (several spaces in the query count as one)
    - expect: [Spec AC3] Absent: D3 and D6
  2. Type `<prefix> login page spacing`.
    - expect: [Spec AC3, collapse whitespace] Present: D3 (several spaces inside a title count as one)
    - expect: [Spec AC3] Absent: D1 and D6
  3. Type `  <prefix> login fails  ` (leading and trailing spaces).
    - expect: [Requirement clarification needed, RC-04] Whether surrounding spaces are ignored. The spec says only "collapse whitespace"
    - expect: [Exploratory] Record which of D1, D3, D6 are shown. Observed during exploration with `  login  `: results equal those of the trimmed query
  4. Replace the query with three spaces only.
    - expect: [Requirement clarification needed, RC-04] Whether a whitespace-only query counts as blank
    - expect: [Exploratory] Record whether the board is unfiltered and whether the clear control shows. Observed during exploration: unfiltered, no clear control
  5. Type `<prefix> login` + non-breaking space + `fails`.
    - expect: [Requirement clarification needed, RC-04] Which characters count as whitespace
    - expect: [Exploratory] Record whether D1 is shown

**Postcondition / cleanup (always performed, even on failure):** delete D1, D3, D6 by their recorded IDs; confirm none remain.

#### BS-006. Spec example: `login` finds `Login fails` and `Issue with log-in`

**Objective:** Verify the one documented example of normalized matching.

**Type:** Specification-based. **Traces to:** AC3; 11 Examples. Related known defect candidate: BUG-001 (see Conventions).

**Suggested file:** `tests/board-search/spec-example-login.spec.ts`

**Preconditions:** Seed login done; on `/board`. Data: D1 (`Login fails`), D2 (`Issue with log-in`), D3, D6. Pre-existing bugs may also match the plain query; judge only the scenario's own bugs.

**Test data:** the plain query `login` (a prefixed query would hide the `log-in` case).

**Steps:**
  1. Type `login`.
    - expect: [Spec AC3, 11 Examples] Present: D1 (`Login fails`) and D2 (`Issue with log-in`)
    - expect: [Spec AC3] Present: D3 (`LOGIN Page   Spacing`; case and spaces are normalized)
    - expect: [Spec AC3] Absent: D6
    - expect: [Observed, 2026-12-19, exploration only] D2 was not shown. This is the reported BUG-001 behavior; it is evidence and not an execution result

**Postcondition / cleanup (always performed, even on failure):** delete D1, D2, D3, D6 by their recorded IDs; confirm none remain.

#### BS-007. Matching when query and title contain punctuation

**Objective:** Record how punctuation behaves beyond the single documented example.

**Type:** Mixed. **Traces to:** AC3 (normalize punctuation on both sides); RC-01 and RC-08 for the undocumented parts.

**Suggested file:** `tests/board-search/punctuation.spec.ts`

**Preconditions:** Seed login done; on `/board`. Data: D2 (`Issue with log-in`), D4 (`Special: (brackets) & "quotes" #1`), D9 (`Don't crash`), D10 (`C++ crash`), D6. Judge only the scenario's own bugs.

**Test data:** queries `log-in`, `(brackets)`, `"quotes"`, `don't`, `c++`, and the undocumented variants `log in`, `log  -  in`, `don t`, `dont`.

**Steps:**
  1. Type `log-in`.
    - expect: [Spec AC3] Present: D2 (the same punctuation appears on both sides)
    - expect: [Spec AC3] Absent: D6
  2. Type `(brackets)`, then `"quotes"`.
    - expect: [Spec AC3] For each: present D4; absent D6
  3. Type `don't`.
    - expect: [Spec AC3] Present: D9; absent D6
  4. Type `c++`.
    - expect: [Spec AC2] Present: D10 (the text appears in the title); absent D6
    - expect: [Requirement clarification needed, RC-08] Whether `+` counts as punctuation
  5. Type `log in`, then `log  -  in`.
    - expect: [Requirement clarification needed, RC-01] Whether a space, a hyphen and spaced hyphen are equivalent. Only the `login` / `log-in` example is documented
    - expect: [Exploratory] Record whether D2 is shown. Observed during exploration: shown for both
  6. Type `don t`, then `dont`.
    - expect: [Requirement clarification needed, RC-01] Whether these should find `Don't crash`
    - expect: [Exploratory] Record whether D9 is shown. Observed during exploration: `don t` shows D9; `dont` shows no D9

**Postcondition / cleanup (always performed, even on failure):** delete D2, D4, D6, D9, D10 by their recorded IDs; confirm none remain.

#### BS-008. Metacharacters and punctuation-only queries (exploratory)

**Objective:** Unusual query text does not break the board, and its results are recorded.

**Type:** Exploratory. **Traces to:** AC2, AC3; no spec rule applies (RC-02).

**Suggested file:** none (exploratory; run manually).

**Preconditions:** Seed login done; on `/board`. Data: D6 (positive control).

**Test data:** queries `.*`, `[`, `\`, `%`, `_`, `&`, `-`, `...`.

**Steps:**
  1. For each query, type it, record the visible result, and clear the field.
    - expect: [Exploratory] The search field, table and `New Bug` stay usable; no page error, crash or blank screen
    - expect: [Requirement clarification needed, RC-02] What a punctuation-only query should show. Observed during exploration: the board is unfiltered, as for a blank field
  2. Type `<prefix> Zeta`.
    - expect: [Spec AC2] Positive control: D6 is shown after the unusual queries, so the board still filters

**Postcondition / cleanup (always performed, even on failure):** delete D6 by its recorded ID; confirm it is gone.

#### BS-009. Accented characters and Unicode case

**Objective:** Record how case and accent differences behave for non-ASCII text.

**Type:** Mixed. **Traces to:** AC3 (case insensitive); RC-03 for accents.

**Suggested file:** none (exploratory steps; run manually).

**Preconditions:** Seed login done; on `/board`. Data: D8 (`Café résumé`), D6.

**Test data:** queries `café`, `RÉSUMÉ`, `cafe`, and `cafe` + combining acute accent (`U+0301`, the decomposed form of `é`).

**Steps:**
  1. Type `<prefix> café`.
    - expect: [Spec AC2] Present: D8; absent D6
  2. Type `RÉSUMÉ` (capital letters).
    - expect: [Spec AC3, case insensitive] Present: D8 (the case rule is not limited to ASCII); absent D6
  3. Type `cafe`.
    - expect: [Requirement clarification needed, RC-03] Whether accents are ignored
    - expect: [Exploratory] Record whether D8 is shown. Observed during exploration: not shown
  4. Type `cafe` + combining acute accent.
    - expect: [Requirement clarification needed, RC-03] Whether composed and decomposed forms are equal
    - expect: [Exploratory] Record whether D8 is shown

**Postcondition / cleanup (always performed, even on failure):** delete D8, D6 by their recorded IDs; confirm none remain.

#### BS-010. Search matches the title only

**Objective:** A bug is not shown just because its owner, severity, description or ID contains the query.

**Type:** Specification-based. **Traces to:** 11 Design (the board filters out bugs that do not contain the text in their title); AC2; user story (search by title). 11 Out of Scope lists description, owner and severity search as not required.

**Suggested file:** `tests/board-search/title-only.spec.ts`

**Preconditions:** Seed login done; on `/board`. Data: one bug B1 titled `<prefix> Alpha`, severity HIGH, owner `ownertoken<random>`, description `desctoken<random>`, with its ID recorded.

**Test data:** queries `ownertoken<random>`, `desctoken<random>`, `high`, and B1's ID as text (use it only if the digits appear neither in `<prefix>` nor in B1's title; otherwise skip that query). Pre-existing bugs may match `high`; judge only B1.

**Steps:**
  1. Type `<prefix> Alpha`.
    - expect: [Spec AC2] Positive control: B1 is shown
  2. Type the owner token, then the description token.
    - expect: [Spec 11 Design] For each: B1 is not shown (its title does not contain the text)
  3. Type `high`.
    - expect: [Spec 11 Design] B1 is not shown
  4. Type B1's ID as text (if allowed above).
    - expect: [Spec 11 Design] B1 is not shown

**Postcondition / cleanup (always performed, even on failure):** delete B1 by its recorded ID; confirm it is gone.

#### BS-011. No matching results message

**Objective:** A query with no matches shows the message and no bug rows.

**Type:** Mixed. **Traces to:** AC6; 13 (message when a state has no matches); RC-05 for the layout.

**Suggested file:** `tests/board-search/no-results.spec.ts`

**Preconditions:** Seed login done; on `/board`. Data: D6.

**Test data:** query `zzzz<random>` (a string no title contains), then `<prefix> Zeta`.

**Steps:**
  1. Type `zzzz<random>`.
    - expect: [Spec AC6] A message saying that no bugs matched is displayed (match it case-insensitively as "no bugs matched"; the exact wording is not specified)
    - expect: [Spec AC6] The table shows no bug rows
    - expect: [Observed] The wording is `No bugs matched.`
    - expect: [Requirement clarification needed, RC-05] The design says the message replaces the table. Observed: the header row stays and one row holds the message
  2. Replace the query with `<prefix> Zeta`.
    - expect: [Spec AC2, AC6] D6 is shown and the "no bugs matched" message is gone

**Postcondition / cleanup (always performed, even on failure):** delete D6 by its recorded ID; confirm it is gone.

#### BS-012. Clear the search

**Objective:** The search can be cleared in one click and the board resets.

**Type:** Mixed. **Traces to:** AC4; 11 Design (X when not blank); AC1; RC-12 for keyboard use.

**Suggested file:** `tests/board-search/clear-search.spec.ts`

**Preconditions:** Seed login done; on `/board`. Data: D1, D3, D6.

**Test data:** queries `<prefix> login`, `zzzz<random>`.

**Steps:**
  1. Type `<prefix> login`.
    - expect: [Spec 11 Design] The clear control (`Clear search`, shown as x) appears next to the field
    - expect: [Spec AC2] Present: D1, D3; absent: D6
  2. Click the clear control.
    - expect: [Spec AC4] The search field is blank
    - expect: [Spec AC4] All open bugs are displayed again: D1, D3 and D6 are all present
    - expect: [Spec 11 Design] The clear control disappears
  3. Type `zzzz<random>`, then click the clear control.
    - expect: [Spec AC4, AC1] The no-match message is gone; D1, D3 and D6 are present
  4. Type `<prefix> login`, then delete the text by hand (select all and delete).
    - expect: [Spec 11 Design] The clear control disappears when the field is blank
    - expect: [Spec AC1] D1, D3 and D6 are all present
  5. Type `<prefix> login`, move focus to the clear control with the keyboard, and press `Enter`.
    - expect: [Requirement clarification needed, RC-12] Keyboard activation and focus after clearing are not specified
    - expect: [Exploratory] Record whether the field is cleared. Do not assert where focus goes

**Postcondition / cleanup (always performed, even on failure):** delete D1, D3, D6 by their recorded IDs; confirm none remain.

#### BS-013. Results update as the user types

**Objective:** The board filters while typing, without pressing Enter, and also when text is deleted.

**Type:** Specification-based. **Traces to:** 11 Design (filtering happens as the user types); AC2. The performance statement has no acceptance criterion and is not asserted (RC-07).

**Suggested file:** `tests/board-search/filter-as-you-type.spec.ts`

**Preconditions:** Seed login done; on `/board`. Data: D1, D3, D6.

**Test data:** the text `<prefix> login` typed one character at a time, then deleted back; `<prefix> z`.

**Steps:**
  1. Type `<prefix>` (all of the prefix, then a space), without pressing Enter.
    - expect: [Spec AC2] Present: D1, D3, D6 (all three titles start with the prefix)
  2. Type `l`, then `o`, `g`, `i`, `n` one at a time.
    - expect: [Spec 11 Design] After `<prefix> l` and after every later character: present D1 and D3; absent D6. No submit action is needed
  3. Press backspace until the text is `<prefix>` again.
    - expect: [Spec 11 Design] D6 is present again together with D1 and D3 (deleting text broadens the results)
  4. Replace the text with `<prefix> z` at once.
    - expect: [Spec AC2] Present: D6; absent: D1 and D3. The final state matches the final text
    - expect: [Requirement clarification needed, RC-07] No response time is defined; assert the final state with retrying assertions and no timing limit

**Postcondition / cleanup (always performed, even on failure):** delete D1, D3, D6 by their recorded IDs; confirm none remain.

#### BS-014. Sort order is preserved while searching

**Objective:** Searching never changes the active sort, and sorting keeps the search.

**Type:** Specification-based. **Traces to:** AC5; 10 (default sort Severity descending, indicator, click toggling); RC-11 (ties and title collation are not asserted).

**Suggested file:** `tests/board-search/sort-preserved.spec.ts`

**Preconditions:** Seed login done; on `/board`. Data: D7 (`Beta`, HIGH), D1 (`Login fails`, HIGH), D6 (`Zeta`, MID), D2 (`Issue with log-in`, LOW). The first letters B, I, L, Z differ, so the expected order does not depend on case rules. Compare only the relative order of these four bugs.

**Test data:** queries `<prefix>` (all four), `e` (D7 `Beta`, D2 `Issue`, D6 `Zeta` contain `e`; D1 `Login fails` does not; pre-existing bugs may also appear and are ignored).

**Steps:**
  1. Without searching, read the order of the four bugs and the header indicators.
    - expect: [Spec 10] Default sort: Severity descending. D1 and D7 (HIGH, either order) come before D6 (MID), which comes before D2 (LOW)
    - expect: [Spec 10] `Severity` shows the descending indicator and no other header shows one
  2. Type `<prefix>`.
    - expect: [Spec AC5] The same relative order as step 1 and the same `Severity` indicator
  3. Click the `Title` header once (search still active).
    - expect: [Spec 10] `Title` shows the ascending indicator; order is D7, D2, D1, D6 (Beta, Issue, Login, Zeta)
  4. Replace the query with `e`.
    - expect: [Spec AC5] Present: D7, D2, D6 in this order (Beta, Issue, Zeta); absent: D1
    - expect: [Spec AC5] `Title` still shows the ascending indicator
  5. Click the `Title` header again.
    - expect: [Spec 10, AC5] Order is D6, D2, D7 (Zeta, Issue, Beta); `Title` shows the descending indicator
  6. Clear the search.
    - expect: [Spec AC5] The sort is unchanged: Title descending, so the order is D6, D1, D2, D7
  7. Reload the page (default sort returns), type `<prefix>`, then click the `Severity` header once.
    - expect: [Spec 10] Severity toggles to ascending: D2 (LOW) first, then D6 (MID), then D1 and D7 (HIGH, either order); the search text stays

**Postcondition / cleanup (always performed, even on failure):** delete D1, D2, D6, D7 by their recorded IDs; confirm none remain.

#### BS-015. Search together with the Open and Closed state filter

**Objective:** Search applies to the bugs of the selected state.

**Type:** Mixed. **Traces to:** 13 Design (searching works the same with the state filters; message when no bugs match); AC2, AC6; RC-06 for query retention.

**Suggested file:** `tests/board-search/state-filter.spec.ts`

**Preconditions:** Seed login done; on `/board`. Data: D1 (Open, `Login fails`), D5 (Closed, `Closed Login fails`), D6 (Open, `Zeta`).

**Test data:** query `login fails`; `zzzz<random>`; `<prefix> zeta`. Pre-existing bugs may also match the plain query; judge only the scenario's own bugs.

**Steps:**
  1. With the `Open` filter selected, type `login fails`.
    - expect: [Spec 13, AC2] Present: D1; absent: D5 (closed) and D6
  2. Select `Closed`.
    - expect: [Spec 13] Present: D5; absent: D1 and D6 (the filter and the search combine)
    - expect: [Requirement clarification needed, RC-06] Whether the typed query stays in the field when the filter changes
    - expect: [Observed] The query stays in the field
  3. With `Closed` selected, type `zzzz<random>`.
    - expect: [Spec 13, AC6] A message that no bugs matched is displayed
  4. Select `Open` and type `<prefix> zeta`.
    - expect: [Spec 13, AC2] Present: D6; absent: D1 and D5

**Postcondition / cleanup (always performed, even on failure):** delete D1, D5, D6 by their recorded IDs (D5 is the closed bug); confirm none remain.

#### BS-016. Search text and state filter after a page reload (exploratory)

**Objective:** Record whether the search text and the state filter survive a reload.

**Type:** Exploratory. **Traces to:** none; the spec is silent (RC-06).

**Suggested file:** none (exploratory; run manually).

**Preconditions:** Seed login done; on `/board`. No data needed.

**Test data:** query `login`; `Closed` filter selected.

**Steps:**
  1. Select `Closed`, type `login`, then reload the page.
    - expect: [Requirement clarification needed, RC-06] Whether the search text and the state filter should persist
    - expect: [Exploratory] Record the field text and the selected filter. Observed during exploration: the field is blank and `Open` is selected

**Postcondition / cleanup:** none (no data created).

#### BS-017. Boundary queries (exploratory)

**Objective:** Record how the board behaves with unusual query sizes and content. No limit or behavior is required.

**Type:** Exploratory. **Traces to:** AC2; no spec rule applies.

**Suggested file:** none (exploratory; run manually).

**Preconditions:** Seed login done; on `/board`. Data: D6 (positive control).

**Test data:** a single character (`z`); a very long query (for example 2,000 repeated characters); text containing a line break pasted into the field; an emoji (`🐞`); the text `<script>alert(1)</script>`.

**Steps:**
  1. Enter each query in turn, record what the board shows, then clear the field.
    - expect: [Exploratory] The search field accepts the text and the board stays usable; record any page error, freeze or unexpected dialog
    - expect: [Exploratory] Record whether the long query is truncated or changed; no length limit is required
  2. Type `<prefix> Zeta`.
    - expect: [Spec AC2] Positive control: D6 is shown, so the board still filters after the boundary queries

**Postcondition / cleanup (always performed, even on failure):** delete D6 by its recorded ID; confirm it is gone.

### Scenario classification

| Classification | Scenarios | Count |
| --- | --- | --- |
| Specification-based | BS-001, BS-002, BS-003, BS-004, BS-006, BS-010, BS-013, BS-014 | 8 |
| Mixed (specification-based core plus clarification or observation steps) | BS-005, BS-007, BS-009, BS-011, BS-012, BS-015 | 6 |
| Exploratory | BS-008, BS-016, BS-017 | 3 |
| **Total** | | **17** |

8 + 6 + 3 = 17. Each scenario appears in exactly one row.

### Traceability (design coverage, not execution)

Design coverage maps requirements to scenarios. It says nothing about whether they have been run. "Confirmed" rows are acceptance criteria or design rules in the spec; unresolved questions are listed separately under "Requirement clarifications".

| Confirmed requirement | Scenarios | Open clarifications |
| --- | --- | --- |
| AC1 blank search shows all bugs, no message | BS-002, BS-012 | RC-10 |
| AC2 typing filters bugs by title | BS-001, BS-003, BS-010, BS-013, BS-015, BS-017 | none |
| AC3 case insensitive | BS-004, BS-009 | RC-03 (accents) |
| AC3 collapse whitespace | BS-005 | RC-04 |
| AC3 normalize punctuation and the `login` example | BS-006, BS-007 | RC-01, RC-02, RC-08 |
| AC4 X clears the search and resets the board | BS-012 | RC-12 |
| AC5 sorting preserved while searching | BS-014 | RC-11 |
| AC6 no-results message | BS-011, BS-015 | RC-05 |
| 11 Design: field in the title bar left of `New Bug`; X only when not blank | BS-002, BS-012 | none |
| 11 Design: filtering as the user types | BS-013 | RC-07 |
| 11 Design: performance should not be impacted | none (no acceptance criterion; no assertion) | RC-07 |
| 11 Design: title-only scope | BS-010 | none |
| 13: search applies to the selected state | BS-002, BS-015 | RC-06 |
| 10: default sort and indicators | BS-014 | RC-11 |

All 6 acceptance criteria are mapped to scenarios.

### Execution coverage (as of 2026-12-19)

| Item | Status |
| --- | --- |
| Design coverage | 6 of 6 acceptance criteria mapped to scenarios |
| Scenarios executed as written | 17 of 17 (Playwright MCP, headed Chromium, `http://localhost:5173`, 2026-12-19) |
| Execution results | PASS 13 (7 specification-based, 6 mixed with all `[Spec]` steps passing), FAIL 1 (BS-006), OBSERVED 3 (BS-008, BS-016, BS-017), BLOCKED 0, NOT RUN 0 (13 + 1 + 3 = 17) |
| Acceptance criteria verified by a passing `[Spec]` step | AC1, AC2, AC3 (case, whitespace), AC4, AC5, AC6 |
| Acceptance criteria with a failing `[Spec]` step | AC3 punctuation normalization (BS-006, BUG-001) |
| Cleanup | All temporary bugs deleted by tracked ID after every scenario; pre-existing bugs (IDs 46, 56, 105, 113, 158, 169) verified unchanged after every scenario |
| Automated tests | None for this plan |

Expected results in the scenarios above were not changed to match the observed behavior.

#### Actual execution results (2026-12-19)

| Scenario | Result | Actual result |
| --- | --- | --- |
| BS-001 | PASS | `<prefix> Login fails` showed D1 only; D6 and D7 absent; X control shown |
| BS-002 | PASS | Search field left of `New Bug`; blank; Open bug D1 shown, closed D5 absent; no message; no X control |
| BS-003 | PASS | `<prefix> Login` showed D1, D3 (D6 absent); `ogin fai` showed D1; `fails` showed D1 |
| BS-004 | PASS | `login` and `LOGIN` returned the same rows (D1, D3); `LoGiN fails` returned D1 |
| BS-005 | PASS (spec steps); RC-04 OBSERVED | `login   fails` matched D1; `<prefix> login page spacing` matched D3 only. Observed: leading/trailing spaces ignored, whitespace-only query behaves as blank, non-breaking space treated as a space |
| BS-006 | **FAIL** | Query `login` showed D1 and D3 but **not D2 (`Issue with log-in`)**. The spec expectation (D2 present) is unchanged. **BUG-001 reproduced.** |
| BS-007 | PASS (spec steps); RC-01 OBSERVED | `log-in`, `(brackets)`, `"quotes"`, `don't`, `c++` each found the expected bug. Observed: `log in` and `log  -  in` found D2; `don t` found D9; `dont` did not find D9 |
| BS-008 | OBSERVED | `.*`, `[`, `\`, `%`, `_`, `&`, `-`, `...` each left the board unfiltered (like a blank field), no message, no page errors; positive control `<prefix> Zeta` showed D6 (RC-02) |
| BS-009 | PASS (spec steps); RC-03 OBSERVED | `café` and `RÉSUMÉ` found D8. Observed: `cafe` and decomposed `café` did not find D8 |
| BS-010 | PASS | Positive control (title) found B1; owner text, description text, severity text and the bug ID matched nothing and showed the no-match message |
| BS-011 | PASS (spec step); RC-05 OBSERVED | `zzzz<random>` showed the message `No bugs matched.` and no bug rows. Observed: the table and header row stay visible with the message inside the table |
| BS-012 | PASS (spec steps); RC-12 OBSERVED | X cleared the field and restored D1, D3, D6, then X disappeared; same after no-match + X; select-all + Delete restored all rows. Observed: Enter on the focused X cleared the field; focus then moved to `BODY` |
| BS-013 | PASS | Each typed character filtered immediately without pressing Enter; backspacing restored the rows; no timing asserted |
| BS-014 | PASS | Default `Severity ↓` order kept while searching; `Title ↑` gave D7, D2, D1, D6 and D7, D2, D6 with query `e`; `Title ↓` gave D6, D2, D7; clearing kept `Title ↓` (D6, D1, D2, D7); after reload `Severity ↑` with query gave D2, D6, then D7 and D1 (D1 and D7 tie, either order accepted) |
| BS-015 | PASS (spec steps); RC-06 OBSERVED | Open + `login fails` showed D1; Closed showed D5 only; `zzzz<random>` on Closed showed the message; Open + `<prefix> zeta` showed D6. Observed: the query stayed in the field when the filter changed |
| BS-016 | OBSERVED | After selecting `Closed`, typing `login` and reloading: the field was blank and `Open` was selected (RC-06) |
| BS-017 | OBSERVED | `z`, a 2,000-character query (not truncated), a line break (the field converted it to a space), `🐞` and `<script>alert(1)</script>` were accepted; no page error, dialog or freeze; positive control `<prefix> Zeta` showed D6 |

Totals: PASS 13, FAIL 1, OBSERVED 3, BLOCKED 0, NOT RUN 0 (17 scenarios).

Note on counting: the scenarios marked "PASS (spec steps)" also contain `[Requirement clarification needed]` or `[Observed]` steps that are recorded as observations, not as PASS.

Confirmed defect: **BUG-001** (search `login` does not match `Issue with log-in`), reproduced in BS-006.

### Requirement clarifications

| ID | Question for the product owner | Scenarios |
| --- | --- | --- |
| RC-01 | What does "normalize punctuation" mean beyond the documented example? Documented: `login` matches `Login fails` and `Issue with log-in`, and punctuation is normalized on both the query and the titles. Undocumented: the set of punctuation characters, whether punctuation is removed or replaced by a space, and whether `log in`, `log  -  in`, `don t` and `dont` should find `log-in` or `Don't`. See BUG-001. | BS-006, BS-007 |
| RC-02 | What should a query made only of punctuation (for example `&`, `-`, `...`) do? Observed: it behaves like a blank field. | BS-008 |
| RC-03 | Are accents ignored (`cafe` finding `Café`), and are composed and decomposed forms equal? Observed: `cafe` does not find `Café`. | BS-009 |
| RC-04 | Documented: "collapse whitespace" on both sides (a run of spaces equals one space). Undocumented: whether leading and trailing spaces are trimmed (collapse alone would turn `  login  ` into ` login `), whether a whitespace-only query is blank, and which characters count as whitespace (tab, newline, non-breaking space). | BS-005 |
| RC-05 | Does the no-results message replace the table (design text) or appear inside it with the table showing no bug rows (acceptance criteria)? Observed: the header row stays and one row holds the message. | BS-011 |
| RC-06 | Should the query and the state filter persist when the other changes, and after a reload? Observed: the query stays when the filter changes; both reset on reload. | BS-015, BS-016 |
| RC-07 | "Performance should not be impacted" has no measurable limit and no acceptance criterion. Is there a response-time or debounce requirement? No timing is asserted until one exists. | BS-013 |
| RC-08 | Are symbols such as `+` and `$` punctuation? Observed: kept, so `c++` finds `C++ crash`. | BS-007 |
| RC-09 | The API contract (request and response shapes, status codes) is undocumented; only the `/api` prefix is. Setup and cleanup rely on implementation behavior. | all |
| RC-10 | AC1 says "all bugs" but spec 13 makes `Open` the default filter. Should AC1 read "all open bugs"? | BS-002 |
| RC-11 | How are titles compared when sorting (case, accents) and how are ties ordered? Spec 10 is silent, so the plan avoids asserting either. | BS-014 |
| RC-12 | Can the clear control be used from the keyboard, and where should focus go afterwards? | BS-012 |
