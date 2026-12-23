# Back up data / use remote agents (optional)

By default, `my-data/` stays only on this computer. It is never added to the
huntkit repo.

Some people want a backup, or want to use a remote (cloud) agent that can't see
their computer. For that, `my-data/` becomes its **own private** git repo,
separate from huntkit.

Only do this if the person asks.

## Set up the private backup

1. Check that `git` works. If it doesn't, help the person install Git from
   git-scm.com.
2. Check whether the GitHub CLI works and is logged in (`gh auth status`).
   - If it works: `gh repo create huntkit-data --private`
   - If not: ask the person to create an **empty private** repo called
     `huntkit-data` on github.com and paste its URL in chat.
3. Inside `my-data/`, run:

   ```bash
   git init -b main
   git add -A
   git commit -m "huntkit data backup"
   git remote add origin <URL of huntkit-data>
   git push -u origin main
   ```

4. Before pushing, remind the person that the repo **must be private**,
   because it holds their resume and contact details. Confirm with
   `gh repo view huntkit-data --json visibility` if `gh` works.
5. Add "Backup: my-data is a private repo, push after each session" to "Notes
   from the person" in `my-data/progress.md`.

## Keep it backed up

When this note is in `progress.md`, finish each session by running this inside
`my-data/`:

```bash
git add -A && git commit -m "update YYYY-MM-DD" && git push
```

## Using a remote agent

Tell the person to give the remote agent this prompt:

> Clone https://github.com/dheerajp45/huntkit, then clone my private repo
> `<URL of huntkit-data>` into its `my-data/` folder. Read AGENTS.md and
> continue my job search. Push `my-data/` when you finish.

## Coming back to a local agent

Inside `my-data/`, run `git pull` before starting, so the local copy has what
the remote agent did.
