# huntkit

Find jobs, internships and startup outreach targets using **the AI agent you already have** (Claude, Cursor, Codex, OpenCode, Antigravity, …). You get an honest review of your work and job suggestions backed by sources. It works for **any** level and situation.

Works for interns, new grads and B.Tech / master's / PhD students, and for experienced and senior hires, across the US, EU, AU, UK and remote — including visa-sponsorship cases (F-1 / STEM OPT, H-1B, Blue Card and similar). You tell it your target in a short chat; it screens roles against *your* situation.

Your AI agent does the thinking and the web research. huntkit is the local tool it uses: it reads your files, checks the research and writes the results. huntkit has no AI of its own and needs no API key — it uses your agent's existing plan. A company raising money is a hint, never a promise that it will hire you.

- Runs on **your computer** — nothing is uploaded by huntkit
- Uses **your** AI agent and your existing plan (free plans work too)
- You drop files in one folder: `inbox/`
- Results appear in: `out/`

---

## How to use

You use huntkit **entirely through chat** with your AI coding agent (Cursor, Claude Code, Codex, …). You never edit JSON or config by hand — **you talk, and the agent writes the files for you.**

### Before you start — what you need

- **An AI coding agent** that can open a folder, read files and run terminal commands — for example Claude Code, Cursor, Codex, OpenCode or Antigravity. Free plans are fine.
- **Web browsing in that agent**, for job research. If your agent can't browse, huntkit still reviews your work and prepares search ideas, but it can't check real job listings, so any jobs it mentions are unverified.
- **Git** and **Node.js 20 or newer** (installed in Step 1).

### Step 1 — One-time setup

Do this once:

1. Install **Git**: [git-scm.com/downloads](https://git-scm.com/downloads).
2. Install **Node.js** (version 20 or newer): [nodejs.org](https://nodejs.org) — pick the "LTS" version.
3. Check both installed. Open a terminal and run:

   ```bash
   git --version
   node --version
   ```

   You should see version numbers, and Node should start with `v20` or higher.

4. Download huntkit and go into its folder:

   ```bash
   git clone https://github.com/dheerajp45/huntkit.git
   cd huntkit
   ```

5. Install huntkit's dependencies:

   ```bash
   npm install
   ```

6. Open the `huntkit` folder in your AI agent (for example in Cursor: **File → Open Folder**).

That's it. You don't need to install the skill anywhere. When you open this folder in your agent, it reads the rules file automatically:

| Your agent | File it reads |
| --- | --- |
| Codex, OpenCode, Cursor, Windsurf, Zed, T3 Code | `AGENTS.md` |
| Claude Code | `CLAUDE.md` → points to `AGENTS.md` |
| Gemini CLI | `GEMINI.md` → points to `AGENTS.md` |
| Cursor (older versions) | `.cursor/rules/huntkit.mdc` → points to `AGENTS.md` |
| GitHub Copilot | `.github/copilot-instructions.md` → points to `AGENTS.md` |

All of these lead to the same rules in `AGENTS.md`. You can switch agents at any time: your progress is saved in files (`profile/`, `research/`, `out/progress.md`), so the new agent continues where the old one stopped.

If your agent isn't in the table, that's fine — the daily message in Step 3 starts with "Read AGENTS.md and follow it", which works in any agent.

### Step 2 — Add your materials

Drop anything that shows your work into the **`inbox/`** folder — the only folder you ever touch:

- LinkedIn PDF / data export
- Resume (`.docx`, `.pdf`, `.tex`)
- Old work documents
- Local project folders or git clones
- A plain note with your LinkedIn + GitHub URLs

No need to rename or organize them — just drop them in.

### Step 3 — Daily usage

Each time you want to job-hunt, start a **new chat** in the project and paste this. It works the same in every agent — Claude, Cursor, OpenCode, Antigravity, Codex or any other:

> Read AGENTS.md and follow it. Then follow skill/SKILL.md step by step. If out/progress.md exists, continue from where it says. Otherwise interview me about my target role, level, regions, work authorization and visa-sponsorship needs, and save it for me. Then review my actual work candidly, research matching roles, verify fit and eligibility, and draft truthful outreach I can review.

**When the agent asks to run a command, allow it.** It needs to run huntkit commands like `npm run cli -- scan` in the terminal. These only read your files and write results into `out/`. They never send anything.

**Switching agents is safe.** Free plans run out, so you may use Antigravity today and Claude or Cursor tomorrow. The agent saves your progress to files after every step, so the next agent picks up where the last one stopped. Paste the same message above and it will continue. If you're about to switch on purpose, say "save my progress" first.

The agent then does everything through chat:

1. **Interviews you** — asks about your target level, regions, work authorization and sponsorship, and writes your answers to `profile/intake.json` *for you*. You just answer in chat.
2. **Reviews your real work** — reads your actual code and materials and tells you candidly where you are strong, weak or unproven.
3. **Researches roles** — finds and verifies openings at your target level in your regions, using its own browsing.
4. **Writes results into `out/`** for you to read:
   - `candidate-review.md` — candid review of your abilities and gaps
   - `opportunity-review.md` — researched roles with apply / skip reasons
   - `final-emails.md` — checked outreach drafts ready for you to review (A/B subjects + follow-ups)
   - `progress.md` — where your job hunt stands and what's next
   - `matches.json`, `profile.json`, `assessment.json`, `resume-suggestions.md`, `resume-draft.docx`
5. **You decide and send.** huntkit never sends anything — you review every draft and send it yourself.

Repeat whenever you have new materials or want fresh research.

### Updating to a new version

When a new version of huntkit is released, run this inside the huntkit folder:

```bash
npm run update
```

It pulls the latest code, installs any new dependencies and rebuilds. Your agent picks up the new rules automatically.

**Your data is safe.** Everything personal lives in folders that git ignores — `inbox/`, `profile/intake.json`, `research/opportunities.json` and `out/` — so updating never changes or deletes them.

Two things to remember:

- **Get huntkit with `git clone`, not a ZIP download.** A ZIP can't update itself; replacing the folder with a new ZIP would wipe your data folders.
- **Don't edit huntkit's own code files.** Keep your changes to `inbox/` and let the agent manage `profile/` and `research/`. Then updates never conflict.

### Other ways to run

Chat (Step 3) is the main way to use huntkit. These are extras.

**Local web UI** — upload files and run a scan in your browser:

```bash
npm start
```

Open [http://127.0.0.1:8787](http://127.0.0.1:8787) → upload files → **Scan + match**.

The web UI only scans. It does **not** interview you, review your code or research jobs — only your AI agent does those. If you use the UI alone, you get a profile and unverified company leads, but no real job matches. It does use your `profile/intake.json` if a chat has already created one.

**Command line** — run the engine yourself (this is what your agent runs for you):

```bash
npm run cli -- scan --linkedin https://www.linkedin.com/in/you --github https://github.com/you
npm run cli -- scan --project C:\path\to\your\repo
npm run cli -- scan --research research/opportunities.json
npm run cli -- patch-tex --file path/to/resume.tex
```

Optional: set `GITHUB_TOKEN` for higher GitHub API rate limits.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `git`, `node` or `npm` "not found" | Install Git and Node.js (Step 1), then **close and reopen** your terminal and agent. |
| `npm install` fails | Check `node --version` shows `v20` or higher. Update Node from [nodejs.org](https://nodejs.org) if not. |
| `git clone` says "repository not found" | The repo may be private. Ask the owner to add you, or to make it public. |
| The agent started over instead of continuing | Paste the full Step 3 message again — it tells the agent to read `out/progress.md`. Or say: "Read out/progress.md and continue from the Next action." |
| The agent doesn't seem to know about huntkit | Make sure you opened the `huntkit` folder itself in your agent (not a parent folder), and start your message with "Read AGENTS.md and follow it." |
| The agent can't run commands | Allow terminal commands when it asks. Some agents have a setting or mode for this. |
| No real jobs, only "unverified" ones | Your agent probably can't browse the web. Switch to an agent or mode that can, then continue — your progress is saved. |
| LinkedIn link didn't work | LinkedIn often blocks automatic reading. On your LinkedIn profile, use the **Save to PDF** option (usually under **More** or **Resources**), then put the PDF in `inbox/`. |
| GitHub says "rate limit" | Wait an hour, or set a `GITHUB_TOKEN` environment variable. |
| `npm run update` shows a merge conflict | You probably edited one of huntkit's own files. Ask your agent: "Undo my changes to huntkit's code files, keep inbox/, profile/, research/ and out/, then run npm run update." |

---

## What you get

**Read these first** — your agent writes them, and scans never overwrite them:

| File in `out/` | What it is |
|--------|---------|
| `progress.md` | Where your job hunt stands, your saved preferences, and the next step |
| `candidate-review.md` | Honest review of your skills and gaps, with proof from your work |
| `opportunity-review.md` | Researched jobs, each with an apply / skip reason |
| `final-emails.md` | Outreach drafts the agent has checked — review, then send them yourself |
| `final-resume-notes.md` | Recommended resume changes |

**Engine output** — written by huntkit, and **replaced on every scan** (don't save your edits here):

| File in `out/` | What it is |
|--------|---------|
| `profile.json` | Skills, projects and gaps found in your files |
| `matches.json` | The verdict for each job: apply, cold outreach, stretch, skip or research needed |
| `assessment.json` | Automatic strengths, limits and unknowns |
| `cold-emails.json` | Raw email drafts (your agent checks these and saves the good ones to `final-emails.md`) |
| `discovery-queries.json` | Search ideas for finding more companies |
| `resume-suggestions.md` | What to tighten on your resume |
| `resume-draft.docx` | Editable Word resume draft (convert it to PDF yourself) |

Emails are only drafted when there's a real company fact and real proof from your work. Nothing is ever sent automatically.

---

## Project layout

```
inbox/          ← you drop your files here (private)
profile/        ← your intake.json: target, region, work auth, sponsorship (private)
research/       ← jobs your agent researched (private)
out/            ← results and progress.md (private)
AGENTS.md       ← the one rules file every AI agent follows
CLAUDE.md, GEMINI.md, .cursor/, .github/  ← small files that point agents to AGENTS.md
skill/SKILL.md  ← step-by-step job-hunt instructions for the agent
src/            ← huntkit engine code
web/            ← local web UI
log.md          ← history of changes to huntkit
```

"Private" means git ignores it: it stays on your computer and is never uploaded.

---

## How huntkit stays honest

- **Mentions aren't proof.** If "Python" appears ten times in your resume, it's still just a mention. Your agent judges your skills by reading your actual work.
- **Weak and unproven are different.** "No evidence yet" is not the same as "can't do it", and the review keeps the two apart.
- **No made-up jobs.** If research finds nothing, you get an empty list — never fake companies. Company lists found without research are marked as unverified leads.
- **No fake odds.** huntkit never claims a percentage chance of getting hired.
- **It follows *your* target.** Your level, regions, work authorization and sponsorship needs (from the interview, saved in `profile/intake.json`) decide what counts as a fit. A job at a different level is skipped. If you need sponsorship, a job that clearly says it doesn't sponsor is skipped, and a job that doesn't say either way stays an open question. With no interview yet, huntkit assumes an internship or entry-level search.

## Notes

- `inbox/`, `profile/`, `research/` and `out/` are private and never committed. Don't put passwords or secrets anywhere in the project.
- Built with Node.js 20+ and TypeScript.

## Development

```bash
npm ci
npm run typecheck
npm test
npm run test:api
npm run build
```

Contributors and AI agents: read [`AGENTS.md`](AGENTS.md) first and add an entry to [`log.md`](log.md) for every change.

## License

[MIT](LICENSE) — free to use, copy, modify and share. Keep the copyright notice when you share it.
