# Research supplied by your harness

Your agent searches and reads sources using its own tools. Save a JSON array to `research/opportunities.json`, then run `npm run cli -- scan --research research/opportunities.json`. This file may contain personal eligibility information and is gitignored. The UI accepts the same path. An explicit empty array produces no matches.

Each entry represents a company opportunity. Use distinct IDs for multiple roles at one company. The minimal example below is fictional, deliberately unverified and will receive no outreach draft.

```json
[
  {
    "id": "example-internship",
    "company": "Fictional example",
    "openRoles": [],
    "research": {
      "kind": "unknown",
      "hiringStatus": "unknown",
      "requiredSkills": [],
      "requirementsComplete": false,
      "eligibility": "unknown",
      "eligibilityReason": "Role and candidate constraints have not been checked.",
      "blockers": [],
      "candidateEvidence": []
    }
  }
]
```

Optional company fields are `website` and `oneLiner`. Research fields follow these rules.

| Field | Meaning |
| --- | --- |
| `kind` | The role's seniority: `internship`, `new-grad`, `entry-level`, `mid`, `senior`, `lead`, `experienced` or `unknown`. A role whose `kind` is outside the candidate's target levels (from `profile/intake.json`) is skipped as a seniority mismatch. |
| `hiringStatus` | `open`, `closed` or `unknown`. A listed role and current source are needed to recognize open status. |
| `sponsorship` | `offered`, `not-offered` or `unknown` (default `unknown`), from the role's source. Only matters when the candidate needs sponsorship: a verified `not-offered` is a skip; `unknown` stays an open question and does not block. |
| `hiringEvidence` | Object with `url`, `checkedAt` and `fact`, describing a verified vacancy or closure. |
| `companyEvidence` | Same source shape, containing a specific company fact relevant to outreach. |
| `funding` | Source shape plus `announcedAt` and optional `round`. Separate announcement and check dates. |
| `requiredSkills` | Skill names drawn from the role or documented company needs. Use canonical names consistent with the profile. |
| `requirementsComplete` | True only when the harness has reviewed all mandatory requirements. |
| `eligibility` | `eligible`, `ineligible` or `unknown`, based on candidate constraints and mandatory requirements. |
| `eligibilityReason` | Evidence-based explanation covering location, work authorization, student status, timing and other requirements. |
| `blockers` | Confirmed disqualifiers. Missing skill evidence belongs in gaps, unless the requirement is a confirmed disqualifier. |
| `candidateEvidence` | Objects with `skill`, `reference` and `observation`, supplied after reviewing actual candidate work. |

Use ISO 8601 dates. `checkedAt` records when the harness read the source. `fact` records what the source supports. A source URL alone does not verify the claim.

Candidate references must exactly match an evidence path or project path/URL in `profile.json`. The observation should describe the candidate's verified contribution in first person for use in a draft, with no invented metrics. Cite detailed file locations in `out/candidate-review.md`. A reference is checked for membership in the profile, while the harness remains responsible for verifying ownership and the observation itself.

An apply recommendation requires current vacancy evidence, a seniority within the candidate's target levels, complete requirements, confirmed eligibility (including work authorization and, where needed, sponsorship) and reviewed candidate evidence for every required skill. Missing skill mentions produce a stretch assessment. Unreviewed mentions require further research. Cold outreach requires a recent company fact and reviewed evidence relevant to company needs. A closed role, a seniority mismatch, a confirmed blocker, or verified lack of sponsorship for a candidate who needs it is skipped.

Role checks expire after 30 days. Company checks expire after 90 days. Recent funding means an announcement within 180 days, checked within 90 days. Future dates never count. These are configurable-in-code screening defaults, not guarantees. Funding alone never triggers an apply or outreach recommendation. Fit scores retained in JSON are evidence counts for ordering, not percentages or hiring probabilities.

The engine validates JSON structure and dates. It does not browse the URLs or independently validate source contents. Your harness must do that research and produce the detailed candidate and opportunity reviews described in `skill/SKILL.md`.
