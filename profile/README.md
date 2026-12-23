# Your intake — `profile/intake.json`

This file captures **who you are and what you're looking for**, so huntkit can screen roles for *your* situation — internship, new-grad, mid, senior or experienced; in the US, EU, AU or anywhere; with or without visa sponsorship.

You normally don't write this by hand. In a chat with your agent harness, say you want to use huntkit, and it runs a short **intake interview** (SKILL.md step 1), then writes your answers here. You can also copy [`intake.example.json`](intake.example.json) to `intake.json` and edit it.

This file is **gitignored** — it stays on your machine and is never committed.

## Fields

| Field | Meaning |
| --- | --- |
| `seniorities` | Levels you're pursuing. One or more of `internship`, `new-grad`, `entry-level`, `mid`, `senior`, `lead`, `experienced`. Empty/missing → defaults to `internship` + `entry-level`. |
| `roles` | Target titles, e.g. `"backend engineer"`, `"data scientist"`. |
| `regions` | Markets, e.g. `"US"`, `"EU"`, `"AU"`, `"UK"`, `"remote"`. |
| `locations` | Specific cities or countries. |
| `remote` | `remote`, `hybrid`, `onsite` or `any`. |
| `workAuthorization` | Free text — your status per region, e.g. `"US: F-1 STEM OPT until 2027; EU: none"`. |
| `needsSponsorship` | `true`, `false` or `"unknown"`. When `true`, a role whose source **verifiably offers no sponsorship** is skipped; unverified sponsorship stays an open question. |
| `studentStatus` | e.g. `"MS CS, graduating 2026-05"` or `"5 yrs professional"`. |
| `availability` | When you can start. |
| `compensation` | Expectations or constraints. |
| `notes` | Anything else that should steer the search. |

## How it's used

- Your `seniorities` decide which role levels can be recommended **apply**. A role outside your target levels is a seniority mismatch and is skipped.
- `needsSponsorship` + each role's researched sponsorship status decide sponsorship eligibility.
- `regions`, `locations` and `workAuthorization` guide the harness's research and are shown in `out/profile.json` and the reviews.

Unknown or malformed fields are ignored rather than rejected, so a partially-filled intake still helps.
