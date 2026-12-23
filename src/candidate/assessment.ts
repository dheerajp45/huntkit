import type { CandidateAssessment, CandidateProfile } from "../types.js";

export function assessCandidate(profile: CandidateProfile): CandidateAssessment {
  const strengths = profile.projects.map(p => `${p.name} provides material to review for ${p.tech.join(", ") || "project work"}.`).slice(0, 5);
  const weaknesses: string[] = [];
  if (!profile.projects.length) weaknesses.unshift("No project evidence was found. A skills list alone does not demonstrate that you can deliver work.");
  if (!profile.experienceBullets.length) weaknesses.push("No experience claims were extracted. Your contribution and results need evidence.");
  return {
    summary: profile.evidence.length
      ? "Your materials provide claims to investigate. Internship readiness requires a review of your actual work and the requirements of each role."
      : "There is insufficient evidence to assess your readiness. Recommending jobs as a good fit now would be misleading.",
    strengths,
    weaknesses,
    unknowns: [...profile.gaps, "Automatic extraction cannot establish mastery, code quality, originality, or personal ownership of a project.", "Availability, student status, graduation date, compensation needs, location and work authorization require confirmation.", "Repeated skill mentions do not prove proficiency. Missing evidence does not prove inability."],
    nextSteps: ["Have your agent inspect one representative project and cite specific files, tests, and your contribution.", "For each target, compare mandatory requirements against cited evidence and identify the smallest concrete improvement.", "Verify extracted resume claims before using them in outreach."],
  };
}
