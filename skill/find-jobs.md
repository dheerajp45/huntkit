# Find jobs (daily)

Goal: find jobs that are open now and fit the person, without repeats, and
show them as a list with a source on every line.

## Step 1: Get ready

1. Read `my-data/profile.md` (especially "Target") and
   `my-data/progress.md` (especially "Notes from the person").
2. Read `my-data/jobs.md` so you know what has already been checked.
3. How many? Use the number they said. If they didn't say one, find **10**.

## Step 2: Search

Open `skill/job-sites.md` and use the sites for their countries and
situation. Search several of them, not just one.

**Start with LinkedIn's public job search.** It needs no login and can show
only recent jobs. Open this address, replacing the words in `< >` and
using `%20` for spaces:

```
https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=<role>&location=<city or country>&f_TPR=r604800&start=0
```

- `f_TPR=r604800` means "posted in the last 7 days". Use `r86400` for the
  last 24 hours.
- For more results, change `start=0` to `start=10`, then `start=20`.
- Each result shows the company, title, place, how long ago it was posted,
  and a link.

**Go slowly with LinkedIn.** After a few quick requests it may answer "429
Too Many Requests". If that happens, stop using LinkedIn for now and use the
other sites. Don't retry the same page again and again.

Other search tips:

- **Don't trust dates in web search results.** A normal web search for
  `site:linkedin.com/jobs/view` mostly returns old, closed jobs. Always open
  the job and check the posted date.
- Combine the role, level and place, for example
  `"backend engineer" intern Bangalore 2027`.
- LinkedIn posts sometimes announce jobs before job sites. Search
  `site:linkedin.com/posts hiring` plus the role and place, and check each
  post's date.
- If they need visa sponsorship, add `visa sponsorship` to some searches.
- For each job you like, find the same job on the **company's own careers
  page**. Use that link as the main source, because it's the most reliable.
  It also helps when a job site blocks you.
- If a site blocks you (an error like 403 or 429, or a login wall), don't
  fight it. Find the same job on LinkedIn or the careers page, or skip it.

If you can't browse the web at all, tell the person. Don't guess jobs.

## Step 3: Check each job

For each job you find:

1. **Repeat?** Search `my-data/jobs.md` for the same link, or the same
   company and role. If it's there, skip it and don't count it.
2. **Open the page.** Confirm it's still open. Note the date posted, level,
   location, remote or not, visa/sponsorship wording, and the requirements.
3. **Rule it out** if:
   - it's closed, or older than 30 days
   - the level is wrong
   - the place doesn't fit and it isn't remote
   - they need sponsorship and the post says there isn't any
   - it's a company they said to avoid
4. **Judge the fit honestly** against `my-data/profile.md`:
   - **Good fit**: they meet the main requirements, with proof.
   - **Stretch**: they're missing one or two things. Say which.
   - **Skip**: they're missing too much. Say why.
5. **Write it down.** Add a row to `my-data/jobs.md` for **every** job you
   checked, including skipped ones, with status `found` or `skipped: <reason>`.

Keep going until you have the number they asked for of **Good fit** or
**Stretch** jobs, or until you run out. If you run out, say so honestly.

## Step 4: Show the list

Number them to match their row number in `jobs.md`. Use this format, with a
source on the same line as every fact (rule 3):

```
**12. Acme** · Backend Engineer Intern · Bangalore, hybrid · posted 2026-12-20 ([job post](https://…), checked 2026-12-23)
- Fit: **Good fit**. They want Python and Postgres; you used both in your expense-tracker project (https://github.com/…/expense-tracker)
- Watch out: they ask for Docker, which isn't in your work yet
- Visa: "visa sponsorship available" ([job post](https://…))
```

Below the list, write one line about the jobs you skipped, for example
"Skipped 6: 3 closed, 2 senior only, 1 already in your list."

Then ask:

> Which ones should I prepare? Reply with the numbers, for example "12, 15".

## Step 5: Save

In `my-data/progress.md`, note today's search (how many found, how many
skipped) and set the next action to "waiting for the person to pick".

When they pick, mark those rows `picked` in `jobs.md` and open
`skill/write-email.md`.
