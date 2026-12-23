import type { CandidateProfile, ColdEmailDraft, StartupMatch } from "../types.js";
import { assessMatch, freshEvidence, reviewedCandidateEvidence } from "../match/assessment.js";

function firstName(profile: CandidateProfile): string {
  return profile.name?.split(/\s+/)[0] || "[Your name]";
}

/** Neutral phrase for speculative outreach, based on the candidate's target level. */
function levelPhrase(profile: CandidateProfile): string {
  const s = profile.target?.seniorities ?? [];
  if (!s.length || (s.length === 1 && s[0] === "internship")) return "internship or junior opportunities";
  if (s.includes("senior") || s.includes("lead") || s.includes("experienced")) return "relevant opportunities on your team";
  return "early-career or new-grad opportunities";
}

export function draftColdEmail(
  profile: CandidateProfile,
  match: StartupMatch,
): ColdEmailDraft {
  const proof = reviewedCandidateEvidence(profile, match).map(e => e.observation);
  const assessment = assessMatch(profile, match);
  if (!proof.length || !["apply", "cold-outreach"].includes(assessment.verdict)) {
    throw new Error("Research and reviewed candidate evidence are required before drafting outreach.");
  }
  const hasOpenRole = assessment.hiringStatus === "open";
  const proofLine = proof[0].replace(/[.!?]+$/, "");

  const contact = match.contact?.name?.split(/\s+/)[0] || "there";
  const company = match.company;
  const phrase = levelPhrase(profile);
  const roleBit = hasOpenRole
    ? `I saw ${match.openRoles[0] || "you're hiring"}`
    : `I wanted to ask about potential ${phrase}`;

  const why =
    (freshEvidence(match.research?.companyEvidence, 90) ? match.research?.companyEvidence?.fact : undefined) ||
    "I would like to understand whether my project experience is relevant";

  const body = [
    `Hi ${contact},`,
    "",
    `${roleBit} at ${company} — ${why}.`,
    "",
    `Quick context: ${proofLine}.`,
    "",
    hasOpenRole
      ? `Would my experience be relevant to ${match.openRoles[0] || "the role"}? I can share a short project walkthrough.`
      : `Are you open to ${phrase}? I can share a short project walkthrough if relevant.`,
    "",
    `Best,`,
    firstName(profile),
    profile.links.github[0] ? profile.links.github[0] : "",
    profile.links.linkedin[0] ? profile.links.linkedin[0] : "",
  ]
    .filter((l, i, arr) => !(l === "" && arr[i - 1] === ""))
    .join("\n")
    .trim();

  return {
    outreachType: hasOpenRole ? "application" : "speculative",
    reviewRequired: true,
    matchId: match.id,
    company,
    subjectA: hasOpenRole
      ? `${match.openRoles[0] || "Role"} @ ${company} — ${firstName(profile)}`
      : `${company} — inquiry from ${firstName(profile)}`,
    subjectB: hasOpenRole
      ? `Quick note on ${match.openRoles[0] || "hiring"} at ${company}`
      : `Exploring opportunities at ${company}`,
    body,
    followUp1: [
      `Hi ${contact},`,
      "",
      `Bumping this in case it got buried. Happy to send a tighter note or a 1-page relevant project summary.`,
      "",
      firstName(profile),
    ].join("\n"),
    followUp2: [
      `Hi ${contact},`,
      "",
      `Last bump from me — if timing is off, all good. If useful later, I can share ${proof[1] || "a short project writeup"}.`,
      "",
      firstName(profile),
    ].join("\n"),
    hasOpenRole,
    proofUsed: proof,
  };
}

export function draftColdEmails(
  profile: CandidateProfile,
  matches: StartupMatch[],
): ColdEmailDraft[] {
  return matches.filter(m => reviewedCandidateEvidence(profile, m).length && ["apply", "cold-outreach"].includes(assessMatch(profile, m).verdict))
    .slice(0, 20).map((m) => draftColdEmail(profile, m));
}
