# Write emails

Goal: for each job or startup the person picked, write one email that sounds
like them and where every fact is true and sourced. Do **one company at a
time**.

## Step 1: Get ready

1. Read `skill/writing-style.md`.
2. Read `my-data/profile.md`, especially "Writing voice", "Projects" and
   "Target".
3. Find the picked rows in `my-data/jobs.md` or `my-data/startups.md`.

## Step 2: Re-check before writing

Open the sources again:

- Is the job still open? If not, tell the person, mark it `closed`, and move
  on to the next one.
- Is the news still current? Is the contact still at the company?

## Step 3: Choose the type of email

| Situation | Email type |
| --- | --- |
| There is an open job | **Application email**: refer to the exact role, then give the strongest proof for its main requirement. |
| No open job (startup) | **Cold email**: mention their recent news, connect it to something the person built, and ask a small question. |

Shape of a good email. Write it naturally; don't copy this word for word:

1. **One line about them**: a specific, recent, sourced fact. Not flattery.
2. **One or two lines about the person**: one real thing they built or did
   that matters to this company, with a link to it.
3. **One small ask**: a short call, or whether they're hiring for X.
4. **Sign-off**: name, plus one or two links (GitHub, LinkedIn or portfolio).

## Step 4: Write the draft file

Create `my-data/drafts/YYYY-MM-DD-<company>.md` from
`skill/templates/email.md`. It must include:

- **To**: name, role and email, with the email's label and source (rule 4).
- **Subject**: two options.
- **Email**: the body.
- **Follow-up**: a 2 to 3 line follow-up to send 5 to 7 days later if
  there's no reply.
- **Where each fact comes from**: every factual sentence in the email,
  quoted, each with its source **on the same line**. This lets the person
  check everything quickly.

If it's a job application, ask: "Want me to tailor your resume for this
job?" If yes, use `skill/resume.md` after this email is done.

## Step 5: Check it

Go through the checklist at the end of `skill/writing-style.md`. Fix anything
that fails before you show it.

## Step 6: Show it and wait

Show the email in chat, with the "Where each fact comes from" list. Ask if
they want changes. Make the changes they ask for in the draft file. When
they're happy, mark the row `drafted` in `jobs.md` or `startups.md`.

Only then start the next company.

## Step 7: After they send it

Never send it yourself. When the person says they sent it:

- Mark the row `sent YYYY-MM-DD` in `jobs.md` or `startups.md`.
- Put a follow-up date (6 days later) in the "Next" column.
- Add it to "Applications and emails sent" in `my-data/progress.md`.

`skill/SKILL.md` checks for due follow-ups at the start of every session.
When the person sends a follow-up, mark the row `follow-up sent YYYY-MM-DD`
and clear the "Next" column.
