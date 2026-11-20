---
name: verify-before-done
description: Prove a claim before you make it — identify the command that proves it, run it fresh, read the whole output, attach the evidence — before marking a ticket fixed, integrated or verified, posting `ready` in a thread, or reporting work as done; check what users see in a browser; and never trust a teammate's "done" without checking it. Use every time you are about to say something works, passes, is ready or is finished.
---

# Verify before you call it done

In a fleet, one false "done" costs three members: the builder who moves on, the release manager who merges it, the tester who finds it again — and every teammate who builds on a `ready` that was not. A status is a claim, and a claim needs fresh evidence that anyone can check.

## The rule

**No status change, no `ready`, no "done" without the command and its output, run after your last change.**

## The gate

Before any claim:

1. **Identify** the command that proves it — the acceptance criterion and what exercises it.
2. **Run** it now, complete, on the code the claim is about (your commit; the integration branch for `integrated` and `verified`).
3. **Read** the whole result: exit code, failures, skipped tests, errors printed above the summary.
4. **Compare**: does the output show the claim? No → state the real status with the output. Yes → state the claim **with** the output: the exact command, and the passed, failed and skipped counts.

**Skipped is not passed.** A suite that finds no database, no `.env` or no service often skips itself and still exits 0. Read the skipped count: if the tests that prove your claim were skipped, or more were skipped than the baseline (the release manager's, or your own first run), the claim is unproven — make them run (copy the `.env` into your worktree, start the service, pass the variable through the task runner) and run again.

```markdown
- 14:32 dev-api: fixed on fix/da-004-expired-session-401 @ 3f2a1c9 — `pnpm --filter api test` → 214 passed, 0 failed, 0 skipped; `pnpm --filter api typecheck` → 0 errors; repro from the ticket now returns 200 (output below)
```

## What proves what

| Claim | Needs | Not enough |
|---|---|---|
| tests pass | the test command's output: 0 failures, and the tests that matter not skipped | an earlier run; "should pass"; a green exit with the suite skipped |
| the bug is fixed | the original repro now behaves as expected | the code changed |
| the regression test works | it failed before the fix and passes after | it passes once |
| types/lint clean | that tool's output: 0 errors | the build passing |
| an acceptance criterion is met | that criterion exercised, line by line | the test suite passing |
| a UI change works | the page opened in a browser, the criterion clicked through, what the page showed, console errors and failed requests (below) | the component's unit tests; the build passing; reading the JSX |
| a teammate's or subagent's work is done | the diff (`git show`) and its checks run by you | their message saying so |
| `ready` for teammates | committed, the path and sha, the consumer's view working (an import compiles, an endpoint answers) | "pushed to my branch" |

## Check what users see in a browser

Anything a person sees or clicks — a page, a form, a dialog, a layout, a redirect after sign-in — is proven in a browser, not by tests alone. A desktop session has a built-in browser pane (the `mcp__Claude_Browser__*` tools); use it unless the owner asked for their own Chrome (`mcp__claude-in-chrome__*`). Load the tools you need with ToolSearch in one call when they are deferred.

1. **Serve the code the claim is about** — your ticket branch for `fixed`, the integration branch for `verified` — from your worktree: the project's dev command in the background on a free port (never one a teammate's server holds: check it first with `netstat -ano | findstr :<port>` on Windows, `lsof -i :<port>` elsewhere), then `preview_start` with `url: http://localhost:<port>` (or with `name`, when `.claude/launch.json` has the app). Note the PID; stop it by PID when you are done.
2. **Walk the acceptance criteria as a user would**: `navigate`, `find` or `read_page` for the element, `computer` to click and type, then `read_page` / `get_page_text` for what the page now says. Prefer reading the page to screenshots; take a screenshot for layout, and `resize_window` (`mobile`, `colorScheme: "dark"`) when the criterion is about a viewport or a theme — reset it to `desktop` afterwards.
3. **Read what the page hides**: `read_console_messages` with `onlyErrors: true`, and `read_network_requests` for the calls the step makes (a 4xx/5xx, a request that never fires). An error there fails the check even when the page looks right.
4. **Write the evidence as text** in the Log — the URL, the steps, what the page showed, the counts — since a screenshot does not reach the board:

```markdown
- 15:05 test-web: verified on integration/wiki-phase-2 @ 8c41d2e — http://localhost:5174/wiki/a: typed "@an" in a comment → list shows "Anna Ng"; picked her → chip "@Anna Ng", Save → toast "Comment posted"; POST /api/comments 201; console 0 errors; mobile 375 px: list fits, no horizontal scroll
```

Never type real passwords, keys or personal data into a page: use the project's seed or test accounts, on a local or staging host only. Sign-in pages that need the owner's account are theirs to complete. A member with no browser tools (a headless `claude -p` member, a sandbox) writes `Unverified in a browser: <what and why>` and asks the lead for a member who has one — it does not mark a UI criterion verified from the code.

When you file a UI bug (`write-ticket`), reproduce it the same way and put the steps, the URL, the console error and the failing request in the ticket.

## Red flags — stop and run the check

"should", "probably", "seems to", "looks right", "I'm confident", "just this once", "the linter passed so it builds", "they said it works", satisfaction before evidence ("Done!", "Perfect!"), or being tired and wanting to move on.

## Who may set what

| Status | Who | Evidence |
|---|---|---|
| `fixed` | the owner | the new test failing before and passing after; the package's checks green |
| `integrated` | the release manager | the merge commit; the full check suite green on the integration branch |
| `verified` | the verifier — never the owner or a crew member | each acceptance criterion exercised on the integration branch, with output |
| `reopened` | the verifier, a reviewer, or the release manager on a red merge | the criterion that failed (or the check that broke), the command and its output |

The full table of who moves each status, `new` to `duplicate`, is in the protocol (`README.md` of the board).

## When the check fails

Say so plainly, with the output. A red result is information; a hidden one is a defect in the report. Set the status that is true (`in-progress`, `reopened`) and write the next step.

## When you cannot check

If the check needs something you do not have (a service, credentials, a platform), do not guess: write exactly what is unverified and why, leave the status where it is, and tell the delivery lead. "Unverified: needs the staging DB" is a fine Log line; "verified" without it is not.
