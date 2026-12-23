import type { CandidateProfile, MatchAssessment, SourceEvidence, StartupMatch } from "../types.js";

export function freshEvidence(e: SourceEvidence | undefined, days: number, now = Date.now()): boolean {
  if (!e || !e.fact.trim()) return false;
  try { if (!["http:", "https:"].includes(new URL(e.url).protocol)) return false; } catch { return false; }
  const age = now - Date.parse(e.checkedAt);
  return Number.isFinite(age) && age >= 0 && age <= days * 86400000;
}

export function assessMatch(profile: CandidateProfile, match: StartupMatch, now = Date.now()): MatchAssessment {
  const r = match.research;
  const skills = new Set(profile.skills.filter(s => s.evidence.length).map(s => s.name.trim().toLowerCase()));
  const requirements = [...new Set((r?.requiredSkills ?? []).map(s => s.trim().toLowerCase()))];
  const reviewed = reviewedCandidateEvidence(profile, match);
  const reviewedSkills = new Set(reviewed.map(e => e.skill.trim().toLowerCase()));
  for (const skill of reviewedSkills) skills.add(skill);
  const strengths = requirements.filter(s => skills.has(s.toLowerCase())).map(s => `${s} appears in candidate materials. Proficiency still requires review.`);
  const gaps = requirements.filter(s => !skills.has(s.toLowerCase())).map(s => `No extracted evidence for required skill ${s}.`);
  const unknowns: string[] = [];
  const hiringStatus = freshEvidence(r?.hiringEvidence, 30, now) && (r!.hiringStatus !== "open" || match.openRoles.length > 0) ? r!.hiringStatus : "unknown";
  const companyVerified = freshEvidence(r?.companyEvidence, 90, now);
  const fundingAge = now - Date.parse(r?.funding?.announcedAt ?? "");
  const recentFunding = freshEvidence(r?.funding, 90, now) && fundingAge >= 0 && fundingAge <= 180 * 86400000;
  if (hiringStatus === "unknown") unknowns.push("Hiring status is unverified or the check is over 30 days old.");
  if (!r?.requirementsComplete || !requirements.length) unknowns.push("Complete role requirements have not been supplied.");
  if (!r || r.eligibility === "unknown") unknowns.push("Eligibility, location, availability and work authorization have not been established.");
  if (!companyVerified) unknowns.push("A company-specific outreach hook needs a source checked within 90 days.");
  if (recentFunding) unknowns.push("Recent funding is a research signal. It does not establish a vacancy, an internship budget or hiring intent.");
  if (r?.kind === "unknown" || !r) unknowns.push("Role seniority is unknown.");

  // Seniority: compare the role against the candidate's target levels.
  // Default (no intake) preserves the internship + entry-level search.
  const targetSeniorities = profile.target?.seniorities?.length
    ? profile.target.seniorities.map(s => String(s).toLowerCase())
    : ["internship", "entry-level"];
  const seniorityKnown = Boolean(r) && r!.kind !== "unknown";
  const seniorityMismatch = seniorityKnown && !targetSeniorities.includes(r!.kind);

  // Work-visa sponsorship: only matters when the candidate needs it.
  const needsSponsorship = profile.target?.needsSponsorship === true;
  const sponsorship = r?.sponsorship ?? "unknown";
  const sponsorshipBlocked = needsSponsorship && sponsorship === "not-offered";

  const unreviewed = requirements.filter(s => !reviewedSkills.has(s));
  if (unreviewed.length) unknowns.push(`Harness review has not supplied matching candidate evidence for ${unreviewed.join(", ")}.`);
  if (needsSponsorship && sponsorship === "unknown") unknowns.push("You require work-visa sponsorship; whether this role offers it has not been verified.");
  for (const e of reviewed) strengths.push(`${e.skill} reviewed at ${e.reference} — ${e.observation}`);
  if (r?.eligibility === "ineligible") gaps.push(`Eligibility mismatch — ${r.eligibilityReason}`);
  if (seniorityMismatch) gaps.push(`This role's seniority (${r!.kind}) is outside your target (${targetSeniorities.join(", ")}).`);
  if (sponsorshipBlocked) gaps.push("You require work-visa sponsorship and this role's source confirms sponsorship is not offered.");
  if (hiringStatus === "closed") gaps.push("The researched opportunity is closed.");
  gaps.push(...(r?.blockers ?? []));
  let verdict: MatchAssessment["verdict"] = "research-needed";
  if (hiringStatus === "closed" || r?.eligibility === "ineligible" || r?.blockers.length || seniorityMismatch || sponsorshipBlocked) verdict = "skip";
  else if (hiringStatus === "open" && r?.eligibility === "eligible" && r.requirementsComplete && requirements.length && seniorityKnown && targetSeniorities.includes(r.kind)) verdict = gaps.length ? "stretch" : unreviewed.length ? "research-needed" : "apply";
  else if (hiringStatus === "unknown" && companyVerified && reviewed.some(e => requirements.includes(e.skill.trim().toLowerCase())) && r?.eligibility === "eligible") verdict = "cold-outreach";
  if (!profile.evidence.length && verdict !== "skip") verdict = "research-needed";
  const actions = {
    apply: "Review your evidence against the posting, then tailor an application. This is an initial screening recommendation, not a prediction of selection.",
    stretch: "Address the missing requirements or explain relevant transferable work before spending time applying.",
    skip: "Deprioritize this one. Review the closure, eligibility, seniority, sponsorship or blocking requirement before proceeding.",
    "cold-outreach": "A short speculative inquiry may be reasonable. There is no verified vacancy. Validate your proof and the company hook first.",
    "research-needed": "Have your harness verify the role, requirements and candidate eligibility before recommending this company.",
  };
  return { verdict, hiringStatus, strengths, gaps, unknowns, recentFunding, nextStep: actions[verdict] };
}

export function reviewedCandidateEvidence(profile: CandidateProfile, match: StartupMatch) {
  const references = new Set([
    ...profile.evidence.map(e => e.path),
    ...profile.projects.flatMap(p => [p.path, p.url].filter((x): x is string => Boolean(x))),
  ]);
  return (match.research?.candidateEvidence ?? []).filter(e => references.has(e.reference) && e.observation.trim());
}
