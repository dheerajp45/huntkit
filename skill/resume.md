# Resume

Goal: a clean, honest resume the person can turn into a PDF without
installing anything.

Every line must be backed by `my-data/profile.md`. Never add a skill, number
or result that isn't there.

## Step 1: Ask what they have

- **Nothing, or they want a fresh one** → Step 2A
- **A LaTeX resume (`.tex`)** → Step 2B
- **A Word or Google Docs resume** → ask whether they want a fresh one (Step
  2A) or a list of changes to their file (Step 2C)

## Step 2A: Make a new resume (web page → PDF)

1. Copy `skill/templates/resume.html` to `my-data/drafts/resume.html`.
2. Replace the example content with their real details from
   `my-data/profile.md`. Follow the comments inside the file.
3. Next to each bullet, add an HTML comment with its source, for example
   `<!-- source: https://github.com/…/expense-tracker -->`. Comments don't
   appear in the PDF, but anyone can check them.
4. Tell the person:

   > Open `my-data/drafts/resume.html` in your browser (double-click it).
   > Press **Ctrl+P** (**Cmd+P** on Mac), choose **Save as PDF**, and turn off
   > "Headers and footers". To edit it in Word, open the file in Word and save
   > it as `.docx`.

## Step 2B: Edit their LaTeX resume

1. Copy their file to `my-data/drafts/resume.tex`. Never change the original.
2. Make the changes there. Keep their layout and commands.
3. Next to each changed line, add a LaTeX comment with its source, for example
   `% source: my-data/about-me/certificate.pdf`.
4. Tell the person:

   > To make the PDF, go to **overleaf.com** (free), create a project, upload
   > `resume.tex`, and click Recompile.

## Step 2C: List changes for their Word or Google Docs file

Write `my-data/drafts/resume-changes.md` with each change as:

```
Section: Projects
Replace: Worked on a web app using React.
With:    Built a React expense tracker used by 40 classmates (https://github.com/…)
Why:     shows what you built and the result
```

## What makes a good resume line

- Start with what they did: Built, Designed, Fixed, Led, Wrote.
- Say what it was and why it mattered.
- Use a number only if it's in their materials or they told you, and note
  where it came from.
- One page for anyone with less than about 5 years of experience.
- Order sections by strength. Students usually go Education → Projects →
  Experience → Skills.
- Follow `skill/writing-style.md`. No "passionate", no "results-driven".

## Tailoring for one job

1. Copy their main resume to `my-data/drafts/resume-<company>.html` (or
   `.tex`).
2. Reorder bullets and projects so the ones that match the job's main
   requirements come first.
3. Use the job's own words for skills they really have.
4. Never add a skill they don't have.

## Finish

Show the person the main changes in chat. Update `my-data/progress.md`.
