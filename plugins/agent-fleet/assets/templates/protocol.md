# {{name}}: fleet protocol

Goal: {{goal}}

Window: {{start}} → {{end}} ({{hours}} h). This folder is the fleet's shared board; every member reads this file first and follows it.
Board: `{{boardDir}}`. Dashboard: run `/agent-fleet:dashboard` (or open the URL the lead posted).

## Members

{{roster}}

Message a teammate with `SendMessage` and `to` = their session id from `ROSTER.md` (a desktop session) or their name (a subagent). A message to a busy session waits until its turn ends, so **the board is the channel and a message is only the doorbell**: assignments live in the tickets and `BOARD.md`, discussions in `threads/`, short news for everyone in `CHANNEL.md`, a message for one member in their inbox (`{{sendCmd}}`; it waits in `inbox/<id>.md` until they acknowledge it with `fleet ack <id> <n>`, and each prompt they get shows it), and everyone re-reads `BOARD.md`, the last lines of `CHANNEL.md`, greps `{{boardDir}}/tickets/` and `{{boardDir}}/threads/` for their id between tasks. The `team-communication` skill has the rules.

## Working together

When members must talk to get one piece of work done — a design choice, a question across areas, one ticket shared by several members — they do it in a **thread**: `threads/<topic>.md`, one file per discussion, opened by whoever needs it.

```markdown
# <topic: the question, in one line>

- Status: open | decided | closed
- Ticket: <ID, or —>
- Owner: <the member who decides>
- Members: <ids who must answer>
- Decide by: HH:MM
- Decision: <filled in by the owner>

## Context
What is being decided or done together, what is known, the options.

## Posts
### HH:MM <id> · <question | proposal | answer | concern | agree | decision | ready | blocked | handoff | status>
<text: self-contained, with `path:line`, ticket ids and command output where they matter>
```

Rules: append posts at the end, never edit another member's post; after posting, ring the doorbell — one `SendMessage` line to the members you need ("posted a proposal in threads/<topic>.md, answer by HH:MM"). Every member named in `Members` answers by `Decide by`; no answer by then counts as agreement. The owner decides, writes the `Decision` (and the ticket's `Decision` line), sets `Status: decided`; everyone follows it, and it is reopened only with new evidence. A ticket worked by several members names them in `- Crew:` and has a thread `threads/<ID>.md`. The `discuss-and-decide` and `swarm-ticket` skills say how.

A thread is the written record of a conversation, so write it as people talk in a meeting that keeps minutes, in the language of the mission's goal with its proper accents:

- **Each post opens with its point**: the question, your answer (agree, disagree, what must change) or what you need from whom, naming people as `@id`. The evidence — `path:line`, commits, command output — follows it and stays, since the thread is the record; it never comes first.
  - Not: `Review of ec28a33a (target-architecture.md, constraints-and-fit.md, ADR-0098, ADR-0099). Severity: medium …`
  - But: `@sa-platform I read ec28a33a: five names differ from mine, so the merged pack would contradict itself. Three are yours to fix, one is your pick, one already matches: …`
- **The opener asks**: the question in one sentence, the options, a recommendation and the default taken if nobody answers by `Decide by`.
- **Act on a point only once it is decided** (or its deadline has passed with the default): a change made while the owner may still choose otherwise is work undone a minute later.
- **The `Decision:` line is a plain sentence**: what was chosen and who does what. The dashboard shows it on the discussion, so it must read without the posts.
  - Not: `- Decision: sa-brain names adopted (…); codes = ADR-0099 decision 5. See post 23:51`
  - But: `- Decision: the edit-rules table is knowledge.wiki_restriction ("edit restriction"), page order is the order list in each folder's README, members get six tools; sa-platform updates the architecture pages.`

## Team channel

`CHANNEL.md` is the team's one shared line: short news that everyone may need in the next minutes and that fits no ticket or thread — "touching `src/contracts/items.ts` until 12:30", "the stack is down, restarting", "integration round in 5 min", "who knows why `api.test.ts` flakes?". One line per post, newest at the bottom:

```markdown
- HH:MM <id> · <heads-up | ask | answer | fyi>: <one line, with `path:line` or a ticket id where it matters>
```

- **Post with the fleet CLI**, never by editing the file: `{{sayCmd}}`. It takes the time from the clock and appends one line, so two members posting at once never erase each other.
- **Read the last lines** between tasks: `tail -n 30 {{boardDir}}/CHANNEL.md`. Answer an `ask` you can answer with an `answer` that names who asked.
- **Write it the way you would say it in a team chat**: one or two plain sentences that tell the reader what changed for them and who should do what, in the language of the mission's goal with its proper accents (never mixed with English or stripped of diacritics). Name people as `@id`; never open with your own id, the channel already shows who posted. The evidence — commits, test counts, command output — belongs in the ticket's Log; a ticket id is enough for the reader to open it.
  - Not: `dev-app tip f2b2fb7d: P-030 fixed e32f1f0a (db-roles one-shot service; api 64/64 files 408/408), P-033 3c784df1. My queue is empty`
  - But: `@pm P-030 and P-033 are fixed on my branch, all API tests pass. My queue is empty — what next?`
  - Not: `round 7 merged @ 6f95e6ec: P-008 (dc85ecb4+bab4b537), P-029, DC-002; full checks running (~10 min)`
  - But: `Round 7 is merged; full checks take about 10 minutes, please hold off on heavy test runs until then.`
- **Only what everyone needs now.** Work goes in its ticket, a question that needs a decision opens a thread, news for one member is a direct message. No acks, no thanks, no progress reports: a ticket moving to `fixed`, `integrated` or `verified` is already in the ticket and on the dashboard, so post only when someone must act on it now ("@qa2 round 7 is in, P-020 to P-034 are ready to verify").
- **No doorbell**: posting rings no one. If a member must act, write it in their ticket or thread and message them as usual.

## Timeline

{{timeline}}

## Files

| Path | Writer | What |
|---|---|---|
| `README.md` | the lead | this protocol |
| `ROSTER.md` | each member edits only their own row | session id, worktree, branch |
| `BOARD.md`, `NOTICES.md` | the delivery lead (or the lead) | summary, assignments, notices |
| `CHANNEL.md` | every member and the owner, one appended line at a time with `fleet say` | the team channel |
| `inbox/<id>.md`, `inbox/<id>.read` | anyone appends messages with `fleet send`; the member acknowledges with `fleet ack` | that member's direct messages |
| `tickets/<ID>.md` | see "Tickets" | one file per issue |
| `threads/<topic>.md` | its members append posts; its owner the header | one discussion or shared piece of work |
| `reports/<id>.md` | that member only | running notes and the end report |
| `FINAL-REPORT.md` | the delivery lead (or the lead) | the report for the owner |
| `briefs/<id>.md` | the lead | each member's brief |

## Writing to the board from a worktree

The board is one folder in the main checkout, `{{boardDir}}`, shared by every member. It is not in git (`.fleet/` is excluded), so a worktree has no copy of it and nothing on it travels through branches or merges. A member working in their own worktree:

1. Reads and writes board files only by their absolute path under `{{boardDir}}`. A relative `.fleet/…`, `tickets/…` or `threads/…` from the worktree points somewhere else; grep the same way: `grep -l <your id> {{boardDir}}/threads/*.md`.
2. Never creates `.fleet/` or board files inside the worktree, and never `git add`s or commits them: a board edit is seen by everyone the moment it is saved, and a commit carries product code only.
3. Records their worktree and branch in their row with the fleet CLI, run as is from the worktree: `{{rosterCmd}}`.
4. Writes paths in tickets and posts relative to the repository root (`src/api/users.ts:42`), never to their worktree, so they mean the same file to every member.
5. If a write to the board is refused (a declined permission prompt, a sandbox that allows only the worktree), stops and tells the lead with `SendMessage` what was refused; never works around it with a copy of the board in the worktree.

## Tickets

File name = ticket id. Each member numbers their own ids with their prefix (`{{prefixExample}}`), so ids never collide.

```markdown
# <ID>: <one-line title>

- Status: new
- Severity: critical | high | medium | low
- Effort: <optional: low | medium | high | xhigh | max — the effort its owner works it at; left empty, the severity decides>
- Area: <path or component>
- Owner: <member who fixes it; with a crew, the one who coordinates and integrates>
- Crew: <other members working on it, each on their own part — only for shared tickets>
- Verifier: <member who checks it>
- Decision: <do now | defer | won't do, and why>
- Fix: <branch @ commit>

## Problem
What happens, where (`path:line`), how to reproduce, expected vs actual.

## Acceptance criteria

## Log
- HH:MM <member>: <note>
```

Status flow: {{flow}}; also {{parked}}. Change a ticket with small edits, never rewrite a file someone else edits; anyone may append to `## Log`.

The `Status:` line holds the status word and nothing else (`- Status: duplicate`, not `duplicate → DA-004`): the reason, the other ticket, the commit go in `Decision:`, `Fix:` or the Log. Each move is made by the member who did the step, with a Log line, the moment it happens — never skip a status, since the dashboard and the delivery lead read where work stands from it.

**Move a status with the fleet CLI, never by editing the `- Status:` line**: `{{ticketCmd}}`. It refuses a move that skips a step, a move that is not yours (below) and a move without its evidence, sets `Owner`, `Verifier`, `Fix`, `Decision` or `Effort` when you pass them (`--owner`, `--verifier`, `--fix "<branch> @ <sha>"`, `--decision`, `--effort`), and writes the Log line with the clock's time. If it refuses a move you believe is right, ask the lead; only the lead passes `--force`. `fleet ticket list --owner <your id>` lists your tickets.


| To | Set by | When |
|---|---|---|
| `new` | whoever files it | the ticket is written (see `write-ticket`) |
| `triaged` | the product owner | severity, decision and acceptance criteria are written |
| `assigned` | the delivery lead (or the lead) | `Owner` and `Verifier` are set |
| `in-progress` | the owner | they start the ticket — before reading code for it, planning or committing; again when they start on a `reopened` one; one `in-progress` per member at a time |
| `fixed` | the owner | the commit is on the ticket's branch and the checks are green; `Fix:` names branch @ commit |
| `integrated` | the release manager (or the lead) | the fix is merged into the integration branch |
| `verified` | the verifier — never the owner or a crew member | checked on the integration branch against every criterion, with evidence |
| `reopened` | the verifier, a reviewer, or the release manager when the merge breaks the checks | the fix misses a criterion or breaks something, with evidence; the owner takes it back to `in-progress` |
| `deferred` | the product owner; the delivery lead at the freeze | not done in this window (out of time, not started before the freeze), with the reason in `Decision:` |
| `wont-fix` | the product owner | not a problem, or not worth its cost, with the reason in `Decision:` |
| `duplicate` | the product owner | the same problem as another ticket: `Decision: duplicate of <ID>`, the extra details copied into that ticket's Log |

Putting a ticket down before it is fixed (blocked, handed over) sets it back to `assigned` with a Log line saying why.

Log times are the local clock when you write the line: read it with `date +%H:%M`, never estimate it. Append Log lines at the end, oldest first.

## Git

The owner reads this history after the fleet is gone, next to the commits their team wrote by hand. Write it the way a careful teammate would; the project's own conventions (CLAUDE.md, AGENTS.md, CONTRIBUTING, commitlint, `git log` of `{{base}}`) win over anything below.

**One branch per ticket**, cut from the head of the integration branch (the release manager's branch in `ROSTER.md`; `{{base}}` while there is none): `git switch -c <type>/<ticket id>-<what it does> <integration branch>`, lowercase, the slug two to four words from the change, not the ticket title. If the name is taken, add a word.

- Good: `fix/da-004-expired-session-401`, `feat/p4-001-ranked-page-search`, `docs/wd-002-comment-api`
- Not: `claude/kwp2-dev-brain-0d09f0-P4-001`, `dev-api-2`, `da-004`, `fix-stuff`

The branch your worktree was created on is only your workspace: never commit on it, never name it in `Fix:`. A ticket that needs another one that is not yet `integrated` is cut from that ticket's branch, and both tickets say so; never merge a teammate's branch into yours.

**Commit messages** follow the project's convention; with none, Conventional Commits:

```
fix(api): return 401 when the session has expired

The auth middleware compared the expiry with the server's local time,
so sessions outlived their TTL by the UTC offset. Compare in UTC.

Refs: DA-004
```

- **Subject**: `type(scope): summary`, imperative and lowercase, at most 72 characters, no full stop. Say what the change does in the words a teammate would use in review: `add ranked page search`, not `add the ranked search of the pages`; `fix race when two tabs save a draft`, not `fix the issue`.
- **Body** (when the subject is not enough), after a blank line, wrapped at 72: why the change was needed and what it does differently — not a diary of the session, a list of files or the test output.
- **Trailer**: `Refs: <ticket id>` (several: `Refs: DA-004, DA-007`). The ticket id lives here, not in the subject.
- Never in a commit: the fleet, member ids, roles or your model ("builder 7", "dev-api", "as the tester asked"), worktree or branch names, emoji, `WIP`, `final`, `misc`, or a subject that only repeats the ticket title.
- One logical change per commit; one ticket is usually one commit. Fixing your own commit before it is merged: `git commit --amend` or a new commit on the same branch, not "fix typo" commits stacked for the release manager.

Merges into the integration branch are the release manager's (`integrate-branches`): `--no-ff`, a message that says what came in, never git's default and never a worktree name.

## Rules

1. Never commit to `{{base}}`, never push, never open pull requests: the owner reviews and merges.
2. Builders commit only on their ticket branches (see Git), with a test where tests exist. Each commit must merge on its own: never build a ticket on top of a commit whose ticket is not yet `integrated`, except as Git says. `Fix:` names the ticket branch @ commit. Work only on tickets assigned to you: never on one that is `deferred`, `wont-fix` or `duplicate` — a deferred ticket waits until the product owner brings it back.
3. Stay in your area (see Members). A change elsewhere: ask its owner.
4. Only one member runs the long-lived shared servers; kill processes by PID only, never by name. A short-lived dev server to check a change in the browser is fine: on a free port (never one a teammate's server holds), stopped by PID when you are done.
5. No secrets in tickets, reports or commits.
6. Keep working until your window ends. Never sit waiting on a teammate: do other work and re-read the thread between steps; with nothing else to do, wait in bounded stretches (`Monitor` with an until-loop on the thread file, ten minutes at most), not `sleep`. Before you stop, write `reports/<id>.md`.
7. Disagree in the thread with evidence, then follow the owner's decision.{{contextRule}}
