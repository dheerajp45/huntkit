# huntkit — change log

Single running record of **every change and update** to this project. Many
different agents (Claude, Cursor, Codex, …) and people work on huntkit, so this
file is how they stay in sync: read the top entries before you start, and add a
new entry for anything you change.

## How to use this log

- **Append an entry for every change** — code, docs, config, dependencies,
  renames, deletions — and for notable project updates or decisions.
- **Newest entry goes at the top** of the "Entries" section (reverse
  chronological).
- Keep each entry short: what changed, why, and how to find it (PR / commit /
  files). One entry per logical change, not per file.
- If a change reverses or supersedes an earlier one, say so and link the entry
  it replaces — don't edit or delete old entries (this log is append-only).
- Use ISO dates (`YYYY-MM-DD`). Record the author/agent so others know who to
  ask.

### Entry template

```
### YYYY-MM-DD — <short title>
- **What:** <what changed>
- **Why:** <reason / goal>
- **By:** <person or agent>
- **Refs:** <PR #, commit, or files>
```

> This is a project/development log. It is **not** a candidate's job-application
> tracker — per-user job progress belongs in that user's local `my-data/`
> folder, which is gitignored and never committed.

---

## Entries

### 2026-12-23 — Fixes from a live test of job search
- **What:** Tested the search steps on the live web. `find-jobs.md` now starts with LinkedIn's public job-search address and its "posted in the last 7 days" filter. This returned current jobs without a login, while `site:linkedin.com` web searches mostly returned old, closed jobs. Added a warning to go slowly, because LinkedIn returned "429 Too Many Requests" after about four quick requests. `job-sites.md` gained the public job-list addresses for Greenhouse, Lever and Ashby (the Greenhouse one was tested and works) and a note that Naukri, Indeed and Glassdoor often block agents (Naukri returned 403). From a dry read: `SKILL.md` now checks for due follow-ups at the start of every session and finishes missing setup steps before a search. `setup.md` ticks the Setup boxes in `progress.md`. Added two troubleshooting rows to the README.
- **Why:** The first version would have shown old LinkedIn jobs and gotten stuck on blocked sites. Follow-up reminders lived in a file the agent never opens at the start of a session.
- **By:** Claude (Opus 5.5) with Dheeraj.
- **Refs:** `skill/SKILL.md`, `skill/find-jobs.md`, `skill/job-sites.md`, `skill/setup.md`, `skill/write-email.md`, `skill/templates/progress.md`, `README.md`.

### 2026-12-23 — Rebuilt as an instruction-only skill (no code)
- **What:** Removed the TypeScript engine, the web UI, the tests and all npm files (`src/`, `web/`, `tests/`, `package.json`, `tsconfig.json`). huntkit is now only instruction files that any agent can follow, with nothing to install. New `skill/` layout: `SKILL.md` (menu), `rules.md`, `setup.md`, `update.md`, `find-jobs.md`, `find-startups.md`, `job-sites.md`, `write-email.md`, `writing-style.md`, `resume.md`, `backup.md` and `templates/`. All private data moved into one folder, `my-data/`, replacing `inbox/`, `profile/`, `research/` and `out/`. New behavior: every fact has its source on the same line; every job and startup is tracked in `my-data/jobs.md` and `my-data/startups.md` so nothing repeats; the agent shows a list, waits for the person to pick, and drafts one email at a time; contact emails are labeled published, seen in a post, or guessed (only with two published examples of the pattern). The resume is now an HTML template that prints to PDF from the browser, or a copy of the person's `.tex` compiled on Overleaf. Optional private backup of `my-data/` as its own repo, so remote agents can be used. AGENTS.md rule 6 now points to `my-data/`, and rule 7 (sources next to every fact) was added. Rewrote `README.md` and `AGENTS.md`.
- **Why:** The goal is that anyone can use huntkit with minimal effort, including people on free agents. Installing Git and Node and running npm commands was the main barrier. The agent is better than fixed rules at research and writing, and the engine's template emails sounded robotic. This follows the owner's workflow: one-time setup and full review, incremental updates, daily job and startup searches, pick then draft, human-sounding writing, full tracking, local data.
- **By:** Claude (Opus 5.5) with Dheeraj.
- **Refs:** Supersedes the engine described in all entries below. The last engine version is commit `77d1588` in the `dheerajp45/huntkit` history.

### 2026-12-22 — Beginner-proof README
- **What:** Rewrote the README for first-time users. Added "Before you start" (an agent that can run commands, web browsing for research, Git and Node). Step 1 now covers installing Git and Node, checking their versions, the exact `git clone` and `cd` commands, and opening the folder. The daily prompt now says "follow skill/SKILL.md" instead of "use the huntkit skill", plus a note to allow terminal commands. Removed "harness" jargon. Split the outputs table into agent-written files (safe from scans) and engine files (replaced on every scan). Added `AGENTS.md` and the pointer files to the project layout, a note that the web UI only scans, a troubleshooting table, and a plain-language "How huntkit stays honest" section. Also fast-forwarded `main` to include the safer hand-off commit (`397f409`).
- **Why:** A beginner following the old README would get stuck on cloning, browsing, command permissions and a skill that is no longer installed separately. The outputs table was also out of date.
- **By:** Claude (Opus 5.5) with Dheeraj.
- **Refs:** `README.md`; committed directly to `main` at the owner's request.

### 2026-12-22 — Safer hand-off between agents
- **What:** The skill now saves `out/progress.md` after every step instead of at the end of a session, and saves each intake answer as soon as it is given. `progress.md` gained a "Notes from the candidate" section for preferences said in chat. Checked email drafts now go to `out/final-emails.md` and resume notes to `out/final-resume-notes.md`, because every scan rewrites `cold-emails.json` and `resume-draft.docx`. `AGENTS.md` opens with "read `out/progress.md` first", and its file table marks which files the engine overwrites. The README's daily prompt now starts with "Read AGENTS.md and follow it" and explains that switching agents is safe.
- **Why:** People on free plans switch agents (Antigravity, Claude, OpenCode, Cursor) when their usage runs out. A session that stops without warning used to lose everything since the last save, and a rescan wiped edited drafts. Some agents may not load `AGENTS.md` on their own.
- **By:** Claude (Opus 5.5) with Dheeraj.
- **Refs:** `skill/SKILL.md`, `AGENTS.md`, `README.md`.

### 2026-12-22 — MIT license, shared agent rules, cross-agent progress file
- **What:** Added an MIT `LICENSE`. Added `AGENTS.md` as the single rules file for every agent, plus pointer files that only redirect to it: `CLAUDE.md`, `GEMINI.md`, `.cursor/rules/huntkit.mdc` and `.github/copilot-instructions.md`. The skill now starts with "Step 0 — check for earlier progress" and ends every session by writing `out/progress.md` (private, gitignored). The README now lists which file each agent reads, so manually copying the skill is no longer needed.
- **Why:** Others need legal permission to use the code. People switch between agents (Claude, Cursor, Codex, OpenCode, Gemini, …), so every agent must follow the same rules and continue from the same saved state rather than relying on chat history.
- **By:** Claude (Opus 5.5) with Dheeraj.
- **Refs:** `LICENSE`, `AGENTS.md`, pointer files, `skill/SKILL.md`, `README.md`, `package.json`.

### 2026-12-22 — Updating guide and simpler skill rules
- **What:** Added an `npm run update` script (git pull, install, build) and an "Updating to a new version" section in the README. It explains that personal data folders are gitignored and survive updates, and says to use `git clone` rather than a ZIP. Rewrote `skill/SKILL.md` for smaller agents: 7 golden rules up front, then 10 short steps (each with its command and output file), a field cheat-sheet table and a "when you are stuck" section.
- **Why:** Friends who receive the project need a safe, one-command update path. Small models were losing rules buried in long paragraphs.
- **By:** Claude (Opus 5.5) with Dheeraj.
- **Refs:** `package.json`, `README.md`, `skill/SKILL.md`.

### 2026-12-22 — Chat-driven skill, deeper code analysis, beginner README
- **What:** SKILL.md now states the candidate works entirely through chat and the agent writes all files (intake, notes, research) — never asking the candidate to edit JSON. Strengthened the review step to analyze the whole project's **actual code** (real source files, functions, tests, history), not the README, file/folder names or dependency lists. Reworked the README "How to use" into a beginner-friendly Setup → Add materials → Daily usage flow, with CLI/UI kept as "other ways to run".
- **Why:** Candidates shouldn't hand-edit files, reviews must judge real code rather than surface signals, and beginners needed a clear setup-then-daily workflow.
- **By:** Claude (Opus 4.8) with Dheeraj.
- **Refs:** `skill/SKILL.md`, `README.md`.

### 2026-12-21 — Add this change log
- **What:** Added `log.md` as the single append-only record of changes and updates, with a format all agents follow.
- **Why:** Many agents and people will work on huntkit; a shared log keeps context consistent and prevents re-litigating settled changes.
- **By:** Claude (Opus 4.8) with Dheeraj.
- **Refs:** this file; pointer added in `README.md`.

### 2026-12-20 — generalize to all levels + sponsorship
- **What:**  Generalized screening beyond internships: a candidate **target** (seniority levels, regions, work authorization, sponsorship need) now drives matching, discovery queries and outreach. Added first-class visa-**sponsorship** handling and a formalized local intake at `profile/intake.json` (read by the scanner).
- **Why:** The old name read as malicious and the tool was hardwired to internships; it should work for any level and situation (interns, new grads, B.Tech/MS/PhD, experienced, US/EU/AU/UK/remote, sponsorship cases) and be shareable.
- **By:** Claude (Opus 4.8) with Dheeraj.
- **Refs:** PR #1 (dheerajp45/huntkit), commit `2ce4061`. No regression: with no intake, behavior defaults to the prior internship/entry-level search. Typecheck clean, 18/18 tests pass.

### 2026-12-20 — Initial engine
- **What:** Initial local hybrid match engine — inbox scan → profile, harness research import, match screening, cold-email drafts, Word/LaTeX resume edits, localhost UI and CLI.
- **Why:** Project starting point.
- **By:** Dheeraj.
- **Refs:** commit `729b775`.
