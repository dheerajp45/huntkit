# Find startups (daily)

Goal: find startups that recently raised money and could hire the person, even
if they haven't posted a job, so the person can email them directly. Show a
list with a source on every line.

## Step 1: Get ready

1. Read `my-data/profile.md` (especially "Target", "Skills" and "Projects")
   and `my-data/progress.md` (especially "Notes from the person").
2. Read `my-data/startups.md` so you know which companies have already been
   checked.
3. How many? Use the number they said. If they didn't say one, find **5**.

## Step 2: Search

Look for startups that:

- raised money in the **last 6 months**
- work in an area close to the person's skills and projects
- are in the person's countries, or hire remotely there

Use the funding news sources at the bottom of `skill/job-sites.md`, plus web
searches like `raised seed round <field> <country> 2026` or
`series A <field> startup hiring`. Recent YC batches are also good.

## Step 3: Check each startup

For each one:

1. **Repeat?** Search `my-data/startups.md` for the same company name or
   website. If it's there, skip it and don't count it.
2. **Basics**: website, what they do in one line, where they are, team size
   if you can find it.
3. **Funding**: round, amount and date, with the news source.
4. **Latest news**: one recent, specific thing, such as a launch, a new
   feature, a blog post or a big customer. Give the source. The email will
   mention this.
5. **Open jobs**: check their careers page. If a matching job is open, note
   it with the link. The person may want to apply rather than cold email.
6. **Who to contact**: in a small startup, usually a founder or the CTO. For
   a bigger one, the hiring manager for their area. Find the name and role
   on the team page, LinkedIn or X, with the source.
7. **Their email**: follow rule 4 in `skill/rules.md` exactly. Label it
   **published**, **seen in a post**, or **guessed, may bounce**, or write
   `email: unknown` and give another way to reach them.
8. **Why it fits**: one or two lines linking what they do to something the
   person really built, with sources on both sides.
9. **The person's advantage**: what makes them worth a reply. For example,
   they already built something close to the startup's product.
10. **Write it down**: add a row to `my-data/startups.md` for **every**
    startup you checked, including skipped ones.

Skip a startup if it doesn't fit the person's field or place, or the person
said to avoid that kind of company. Write down why.

## Step 4: Show the list

Number them to match their row number in `startups.md`:

```
**4. Acme** · AI tools for clinics · Bangalore · acme.com ([site](https://acme.com))
- Funding: $4M seed, Nov 2026 ([Inc42](https://…), checked 2026-12-23)
- Latest: launched voice notes for doctors on Dec 10 ([their blog](https://…))
- Open jobs: none listed ([careers page](https://…), checked 2026-12-23)
- Contact: Priya Rao, CTO ([team page](https://…)); priya@acme.com, **published** ([source](https://…))
- Why you: you built a speech-to-text app with Whisper (https://github.com/…/voice-app), close to their new voice feature
```

Then ask:

> Which ones should I write emails for? Reply with the numbers, for example "4, 6".

## Step 5: Save

In `my-data/progress.md`, note today's search and set the next action to
"waiting for the person to pick".

When they pick, mark those rows `picked` in `startups.md` and open
`skill/write-email.md`.
