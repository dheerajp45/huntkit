# Setup (first time only)

Goal: learn everything about the person, then give them one honest review with
a clear list of fixes so they're ready to apply.

Do the steps in order. After each step, update `my-data/progress.md` and tick
the matching box in its "Setup" part.

## Step 1: Create their files

Copy these from `skill/templates/` into `my-data/` if they don't exist yet:
`profile.md`, `jobs.md`, `startups.md`, `progress.md`. Create the folder
`my-data/drafts/`.

Tell the person in 2 or 3 lines what will happen: you'll ask a few questions,
read their materials, then show what to improve before the job search starts.

## Step 2: Collect their materials

Ask for:

- **Files**: resume, certificates, transcripts, anything else. They can drop
  them into `my-data/about-me/`, or paste the text in chat and you save it
  there as a `.md` file.
- **Links**: GitHub, LinkedIn, portfolio, X/Twitter, blog, Substack, Medium,
  Kaggle, Behance, or anything else that shows their work.

## Step 3: Ask about their search

Ask a few questions at a time, not all at once:

1. What roles do you want? (for example "backend engineer", "data analyst")
2. What level? (internship, new grad, entry level, mid, senior, lead)
3. Which countries or cities? Is remote OK? Hybrid? Onsite?
4. Do you have the right to work there, or do you need visa sponsorship?
5. Are you a student? Which degree, and when do you graduate?
6. When can you start? Any salary needs? (They can skip this.)
7. Any companies or kinds of companies you want, or want to avoid?

Save each answer to the "Target" part of `my-data/profile.md` **as soon as**
they answer. If they skip a question, write `unknown`.

## Step 4: Read everything

- Read every file in `my-data/about-me/`.
- Open each link they gave you.
- **GitHub**: list their repos. Pick the 3 to 5 most important ones and read
  the real code (rule 6). Note what they built themselves and what came from
  a library, template or tutorial.
- **LinkedIn**: open their public profile page if you can. If it won't load,
  ask them to paste their headline and About section in chat.
- **Blog, Substack, X, LinkedIn posts**: read a few recent posts. Save 2 or 3
  short pieces of their own writing in the "Writing voice" part of
  `profile.md`, so emails can sound like them.

## Step 5: Fill in their profile

Fill in every part of `my-data/profile.md`: basics, skills, projects,
experience, education, certificates, writing voice, and "Not proven yet".
Every fact gets a source (rule 3). A skill counts only if you saw it used in
real work. A skill they only listed goes under "Not proven yet".

## Step 6: Write the full review

Copy `skill/templates/review.md` to `my-data/review.md` and fill it in:

- **Strong**: what is good, with a source for each point.
- **Weak**: what needs work, with a source for each point.
- **Not proven yet**: claims with no evidence. This is not the same as weak.
- **Right levels and roles** for them right now.
- **Fixes**, grouped by place:
  - **Resume**: exact changes, written as "Replace: … / With: …".
  - **LinkedIn**: a new headline and About section, written out in full.
  - **GitHub**: for each important repo, what to fix (README, description,
    pinned repos). Write any new README in full in
    `my-data/drafts/readme-<repo>.md`. Never change their repos yourself.
  - **Portfolio or other links**.
  - **Missing things**: for example "no project shows testing".
- **Top 5 fixes**, most important first.

Follow `skill/writing-style.md` for any text they will paste somewhere.

## Step 7: Show them

In chat, give a short summary: the 3 biggest strengths, the 3 biggest
problems, and the top 5 fixes. Tell them the full review is in
`my-data/review.md`.

Ask: "Want me to write your improved resume now?" If yes, open
`skill/resume.md`.

## Step 8: Finish

In `my-data/progress.md`, mark setup as done. Then tell them:

> You're set up. From now on just say **"find me 10 jobs"** or **"find me 5
> startups"**. I'll remember everything, even if you switch to a different
> agent.
