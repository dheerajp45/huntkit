import assert from "node:assert/strict";
import test from "node:test";
import { assessMatch, freshEvidence } from "../src/match/assessment.js";
import { parseResearch } from "../src/match/research.js";
import { fetchYcCompanies, rankMatches, buildDiscoveryQueries } from "../src/match/discover.js";
import { draftColdEmail, draftColdEmails } from "../src/outreach/draftColdEmail.js";
import { assessCandidate } from "../src/candidate/assessment.js";
import { normalizeTarget } from "../src/candidate/intake.js";
import type { CandidateProfile, StartupMatch } from "../src/types.js";

const now = Date.now();
const date = (days = 0) => new Date(now - days * 86400000).toISOString();
const source = (days = 0) => ({ url: "https://example.com/careers", checkedAt: date(days), fact: "An internship is listed." });
const profile: CandidateProfile = {
  generatedAt: date(), name: "Candidate", emails: [], links: { linkedin: [], github: [], other: [] },
  locations: [], roles: [], skills: [{ name: "typescript", strength: "mentioned", evidence: ["project"] }],
  projects: [{ name: "Project", path: "project", summary: "API project", tech: ["typescript"], standout: [] }],
  experienceBullets: [], preferences: { places: ["either"], companySizes: ["either"], markets: [], notes: [] },
  evidence: [{ id: "project", path: "project", title: "Project", kind: "project", summary: "API", signals: ["typescript"], standout: [] }],
  standoutHooks: [], gaps: [],
};
function opportunity(): StartupMatch {
  return { id: "intern", company: "Example", source: "harness-research", openRoles: ["Engineering intern"], hasOpenRole: true, whyFit: [], fitScore: 99,
    research: { kind: "internship", hiringStatus: "open", hiringEvidence: source(), companyEvidence: source(), requiredSkills: ["typescript"], requirementsComplete: true,
      eligibility: "eligible", eligibilityReason: "Student status, location and dates match.", blockers: [],
      candidateEvidence: [{ skill: "typescript", reference: "project", observation: "I implemented request validation in my API project." }] } };
}

test("a researched internship with reviewed candidate evidence can be screened for application", () => {
  assert.equal(assessMatch(profile, opportunity(), now).verdict, "apply");
});
test("mentions alone and unrelated evidence references do not establish readiness", () => {
  const m = opportunity();
  m.research!.candidateEvidence = [];
  assert.equal(assessMatch(profile, m, now).verdict, "research-needed");
  m.research!.candidateEvidence = [{ skill: "typescript", reference: "invented-file", observation: "Expert" }];
  assert.equal(assessMatch(profile, m, now).verdict, "research-needed");
});
test("missing skills produce a stretch with explicit gaps and no automatic draft", () => {
  const m = opportunity(); m.research!.requiredSkills.push("python");
  const matches = rankMatches(profile, [m]);
  assert.equal(matches[0].assessment!.verdict, "stretch");
  assert.match(matches[0].assessment!.gaps.join(" "), /python/);
  assert.deepEqual(draftColdEmails(profile, matches), []);
});
test("confirmed blockers, closure and seniority mismatch are explained", () => {
  for (const condition of ["closed", "ineligible", "experienced", "blocker"] as const) {
    const m = opportunity();
    if (condition === "closed") m.research!.hiringStatus = "closed";
    if (condition === "ineligible") m.research!.eligibility = "ineligible";
    if (condition === "experienced") m.research!.kind = "experienced";
    if (condition === "blocker") m.research!.blockers.push("Cannot meet start date");
    const a = assessMatch(profile, m, now);
    assert.equal(a.verdict, "skip"); assert.ok(a.gaps.length);
  }
});
test("stale hiring evidence cannot produce an apply recommendation", () => {
  const m = opportunity(); m.research!.hiringEvidence = source(31);
  const a = assessMatch(profile, m, now);
  assert.equal(a.hiringStatus, "unknown"); assert.equal(a.verdict, "cold-outreach");
  m.research!.companyEvidence = source(91);
  assert.equal(assessMatch(profile, m, now).verdict, "research-needed");
});
test("funding alone never proves hiring or fit", () => {
  const m = opportunity();
  m.research = { ...m.research!, hiringStatus: "unknown", hiringEvidence: undefined, companyEvidence: undefined, candidateEvidence: [], eligibility: "unknown", funding: { ...source(), announcedAt: date(10) } };
  const a = assessMatch(profile, m, now);
  assert.equal(a.recentFunding, true); assert.equal(a.verdict, "research-needed");
  assert.equal(a.hiringStatus, "unknown");
  m.research.funding!.announcedAt = date(181);
  assert.equal(assessMatch(profile, m, now).recentFunding, false);
  m.research.funding!.announcedAt = date(-1);
  assert.equal(assessMatch(profile, m, now).recentFunding, false);
});
test("future dates and unsafe source URLs do not qualify as fresh evidence", () => {
  assert.equal(freshEvidence(source(-1), 30, now), false);
  assert.equal(freshEvidence({ ...source(), url: "javascript:alert(1)" }, 30, now), false);
});
test("unknown eligibility, incomplete requirements and an empty profile prevent apply", () => {
  const m = opportunity(); m.research!.eligibility = "unknown";
  assert.equal(assessMatch(profile, m, now).verdict, "research-needed");
  m.research!.eligibility = "eligible"; m.research!.requirementsComplete = false;
  assert.equal(assessMatch(profile, m, now).verdict, "research-needed");
  assert.equal(assessMatch({ ...profile, evidence: [] }, opportunity(), now).verdict, "research-needed");
  assert.match(assessCandidate({ ...profile, evidence: [] }).summary, /insufficient evidence/);
});
test("legacy role booleans and scores cannot create a recommendation", () => {
  const m = opportunity(); delete m.research;
  const [ranked] = rankMatches(profile, [m]);
  assert.equal(ranked.hasOpenRole, false); assert.equal(ranked.fitScore, 0);
  assert.equal(ranked.assessment!.verdict, "research-needed");
  assert.deepEqual(draftColdEmails(profile, [ranked]), []);
});
test("drafts use reviewed contributions and avoid invented interest or take-home offers", () => {
  const [draft] = draftColdEmails(profile, rankMatches(profile, [opportunity()]));
  assert.match(draft.body, /implemented request validation/);
  assert.doesNotMatch(draft.body, /following|Mentions or overlaps|take-home/);
  assert.equal(draft.reviewRequired, true);
  assert.equal(draft.outreachType, "application");
});
test("direct drafting cannot bypass research checks or reuse an old verdict", () => {
  const m = opportunity();
  m.assessment = assessMatch(profile, m, now);
  delete m.research;
  assert.throws(() => draftColdEmail(profile, m));
  assert.deepEqual(draftColdEmails(profile, [m]), []);
});
test("reviewed skills can correct omissions in automatic extraction", () => {
  assert.equal(assessMatch({ ...profile, skills: [] }, opportunity(), now).verdict, "apply");
});
test("research import rejects malformed fields, duplicate IDs and unsafe sources", () => {
  assert.equal(parseResearch([opportunity()]).length, 1);
  assert.deepEqual(parseResearch([]), []);
  assert.throws(() => parseResearch({}));
  assert.throws(() => parseResearch([opportunity(), opportunity()]));
  const m = opportunity(); m.research!.hiringEvidence!.url = "file:///private";
  assert.throws(() => parseResearch([m]));
  assert.throws(() => parseResearch([{ ...opportunity(), research: { ...opportunity().research, requirementsComplete: "true" } }]));
});
test("discovery failure returns no invented companies", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("offline"); };
  try { assert.deepEqual(await fetchYcCompanies(), []); } finally { globalThis.fetch = original; }
});
test("search queries include internships and dated funding research", () => {
  const queries = buildDiscoveryQueries(profile).map(q => q.query).join(" ");
  assert.match(queries, /internship/); assert.match(queries, /funding.*after:/);
});
test("an experienced candidate can screen experienced roles for application", () => {
  const senior: CandidateProfile = { ...profile, target: { seniorities: ["senior", "experienced"] } };
  const m = opportunity(); m.research!.kind = "senior"; m.research!.openRoles = m.openRoles = ["Senior engineer"];
  assert.equal(assessMatch(senior, m, now).verdict, "apply");
  // Default (no target) still treats a senior role as outside an internship search.
  assert.equal(assessMatch(profile, m, now).verdict, "skip");
});
test("sponsorship need is only a blocker when the role verifiably offers none", () => {
  const needs: CandidateProfile = { ...profile, target: { seniorities: ["internship", "entry-level"], needsSponsorship: true } };
  const m = opportunity(); m.research!.sponsorship = "not-offered";
  assert.equal(assessMatch(needs, m, now).verdict, "skip");
  assert.match(assessMatch(needs, m, now).gaps.join(" "), /sponsorship/i);
  // Unknown sponsorship is an unknown, not a skip.
  m.research!.sponsorship = "unknown";
  const a = assessMatch(needs, m, now);
  assert.equal(a.verdict, "apply");
  assert.match(a.unknowns.join(" "), /sponsorship/i);
});
test("intake parsing drops unknown seniorities and malformed fields", () => {
  assert.equal(normalizeTarget(undefined), undefined);
  const t = normalizeTarget({ seniorities: ["senior", "wizard"], needsSponsorship: true, regions: ["US", 5], remote: "banana" });
  assert.deepEqual(t!.seniorities, ["senior"]);
  assert.equal(t!.needsSponsorship, true);
  assert.deepEqual(t!.regions, ["US"]);
  assert.equal(t!.remote, undefined);
});
