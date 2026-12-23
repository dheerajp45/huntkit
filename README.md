# huntkit

**A job-search helper you run with any AI agent, including free ones.**

You chat with your AI agent. It learns about you, tells you honestly what to
improve, finds jobs and newly funded startups every day, and writes emails
that sound like you. Every fact comes with a link so you can check it.

- **Nothing to install.** huntkit is just instruction files. Your agent does
  the work.
- **Works with any agent** that can browse the web and edit files: Claude
  Code, Gemini CLI, Antigravity, Cursor, OpenCode, Codex, Copilot and others.
- **Never sends anything.** You read every draft and send it yourself.
- **Never makes things up.** Every job, contact, email address and news item
  has its source right next to it.
- **No repeats.** Every job and startup is tracked, so you never see the same
  one twice.
- **Your data stays on your computer.**

## Get started (2 minutes)

### 1. Get an AI agent

Use any agent that can **browse the web** and **read and write files in a
folder**. Many have free plans. If you already use one, use that.

### 2. Download huntkit

**Easiest:** on this page, click the green **Code** button → **Download ZIP**.
Unzip it somewhere easy to find, like your Desktop.

**If you use Git:**

```bash
git clone https://github.com/dheerajp45/huntkit.git
```

### 3. Open the folder in your agent and say:

> **Read AGENTS.md and set me up.**

If your agent asks permission to read files, browse the web or write files,
allow it.

Your agent will ask a few questions and ask for your resume and links (GitHub,
LinkedIn, portfolio, blog, X, and so on). Then it reviews everything and tells
you exactly what to fix in your resume, LinkedIn and projects.

## Every day

Open the huntkit folder in your agent and say one of these:

| Say | What happens |
| --- | --- |
| **"Find me 10 jobs"** | Searches job sites for your level and country, skips anything you've seen, and shows a list with links |
| **"Find me 5 startups"** | Finds recently funded startups in your field, who to contact, and why you fit |
| **"2, 5, 7"** (numbers from the list) | Writes an email for each one, one at a time, with a source for every fact |
| **"I sent it"** | Marks it as sent and reminds you to follow up later |
| **"I got a new certificate"** / **"I finished a new project"** | Adds it and suggests just the changes it calls for |
| **"Make my resume"** / **"Tailor my resume for Acme"** | Writes a clean resume you can save as a PDF from your browser |
| **"What's next?"** | Tells you where you are and what to do next |

The agent always shows you a list first and waits for you to pick. Nothing is
written or sent without you.

## What a result looks like

```
12. Acme · Backend Engineer Intern · Bangalore, hybrid · posted 2026-12-20 (job post link, checked 2026-12-23)
- Fit: Good fit. They want Python and Postgres; you used both in your expense-tracker project (repo link)
- Watch out: they ask for Docker, which isn't in your work yet
- Visa: "visa sponsorship available" (job post link)
```

Every line has its own source, so you can check any of it in one click.

## Switching agents is safe

Free plans run out. When that happens, open the same folder in another agent
and say **"Read AGENTS.md and continue."** All your progress is saved in
files, not in the chat, so the new agent picks up where the last one stopped.

## Your data

- Everything about you is saved in the `my-data/` folder on your computer.
- It is **never** uploaded to the huntkit repo.
- Want a backup, or want to use a remote (cloud) agent? Say **"back up my
  data"**. Your agent will save `my-data/` to a **private** repo of your own.

## Your resume

Your agent writes your resume as a simple web page. Double-click it to open it
in your browser, press **Ctrl+P** (**Cmd+P** on Mac), and choose **Save as
PDF**. To edit it in Word, open the file in Word and save it as `.docx`.

Have a LaTeX resume? Your agent edits a copy, and you turn it into a PDF for
free at [overleaf.com](https://www.overleaf.com).

## Updating huntkit

Your `my-data/` folder is never touched by updates.

- **If you used Git:** say **"update huntkit"**, or run `git pull`.
- **If you downloaded the ZIP:** download the new ZIP, unzip it, and copy
  your old `my-data/` folder into the new huntkit folder.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| The agent can't search the web | Turn on web search or browsing in its settings, or use a different agent. huntkit needs web access to find jobs. |
| The agent ignores the instructions | Say "Read AGENTS.md and follow it" at the start of the chat. |
| The agent can't open a file | Paste the text in the chat instead. It will save it for you. |
| The agent shows a job you've already seen | Say "check jobs.md for repeats". |
| A LinkedIn page won't load | Paste the text of the page in the chat. |
| LinkedIn says "Too Many Requests" | Normal after a few quick searches. The agent moves on to other sites; LinkedIn works again later. |
| Naukri, Indeed or Glassdoor won't open | They often block agents. The agent finds the same job on LinkedIn or the company's careers page instead. |

## How huntkit stays honest

- It never sends emails, messages or applications. You do.
- It never invents jobs, people, emails, numbers or skills. If it doesn't
  know, it says `unknown`.
- Every fact has its source next to it.
- Email addresses are labeled **published**, **seen in a post**, or
  **guessed, may bounce**, so you know how far to trust each one.
- It judges your projects by reading your real code, not your README.
- It tells you what's weak as well as what's strong, and never promises an
  interview.

## What's inside

```
huntkit/
  AGENTS.md            rules for every agent (start here)
  skill/
    SKILL.md           the menu: which file to open for each request
    rules.md           the rules the agent always follows
    setup.md           first-time setup and full review
    update.md          adding a new certificate, project or job
    find-jobs.md       daily job search
    find-startups.md   daily startup search for cold emails
    job-sites.md       job sites and funding news, by country
    write-email.md     writing emails, one at a time
    writing-style.md   how to sound human
    resume.md          making or fixing a resume
    backup.md          private backup and remote agents
    templates/         blank versions of the files in my-data/
  my-data/             your private files (never uploaded)
  log.md               history of changes to huntkit
```

`CLAUDE.md`, `GEMINI.md`, `.cursor/rules/` and `.github/copilot-instructions.md`
only point to `AGENTS.md`, so every agent follows the same rules.

## Contributing

Read `AGENTS.md` ("Changing huntkit") and the top of `log.md` first. Add a
`log.md` entry for every change.

## License

MIT. See [LICENSE](LICENSE).
