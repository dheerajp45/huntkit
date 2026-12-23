import fs from "node:fs/promises";
import type { OpportunityResearch, SourceEvidence, StartupMatch } from "../types.js";

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Research entries must be objects.");
  return value as Record<string, unknown>;
}
function string(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new Error("Research text fields must be nonempty strings.");
  return value;
}
function strings(value: unknown): string[] {
  if (!Array.isArray(value)) throw new Error("Expected a research list.");
  return value.map(string);
}
function choice<T extends string>(value: unknown, allowed: readonly T[]): T {
  if (!allowed.includes(value as T)) throw new Error(`Expected one of ${allowed.join(", ")}.`);
  return value as T;
}
function source(value: unknown): SourceEvidence | undefined {
  if (value === undefined) return undefined;
  const v = object(value);
  const url = string(v.url);
  if (!["https:", "http:"].includes(new URL(url).protocol)) throw new Error("Source URL must use HTTP or HTTPS.");
  const checkedAt = string(v.checkedAt);
  if (!Number.isFinite(Date.parse(checkedAt))) throw new Error("Invalid source check date.");
  return { url, checkedAt, fact: string(v.fact) };
}

/** Validate harness research before it affects recommendations. Sources are supplied by the harness, not independently fetched here. */
export function parseResearch(value: unknown): StartupMatch[] {
  if (!Array.isArray(value)) throw new Error("Research file must contain a JSON array.");
  const ids = new Set<string>();
  return value.map(item => {
    const v = object(item);
    const id = string(v.id);
    if (ids.has(id)) throw new Error(`Duplicate research id ${id}.`);
    ids.add(id);
    const r = object(v.research);
    if (typeof r.requirementsComplete !== "boolean") throw new Error("requirementsComplete must be a boolean.");
    const research: OpportunityResearch = {
      kind: choice(r.kind, ["internship", "new-grad", "entry-level", "mid", "senior", "lead", "experienced", "unknown"]),
      hiringStatus: choice(r.hiringStatus, ["open", "closed", "unknown"]),
      sponsorship: r.sponsorship === undefined ? "unknown" : choice(r.sponsorship, ["offered", "not-offered", "unknown"] as const),
      hiringEvidence: source(r.hiringEvidence), companyEvidence: source(r.companyEvidence),
      requiredSkills: strings(r.requiredSkills), requirementsComplete: r.requirementsComplete,
      eligibility: choice(r.eligibility, ["eligible", "ineligible", "unknown"]),
      eligibilityReason: string(r.eligibilityReason), blockers: strings(r.blockers),
    };
    if (r.candidateEvidence !== undefined) {
      if (!Array.isArray(r.candidateEvidence)) throw new Error("candidateEvidence must be a list.");
      research.candidateEvidence = r.candidateEvidence.map(item => {
        const e = object(item);
        return { skill: string(e.skill), reference: string(e.reference), observation: string(e.observation) };
      });
    }
    if (r.funding !== undefined) {
      const funding = object(r.funding);
      const announcedAt = string(funding.announcedAt);
      if (!Number.isFinite(Date.parse(announcedAt))) throw new Error("Invalid funding announcement date.");
      research.funding = { ...source(funding)!, announcedAt, round: funding.round === undefined ? undefined : string(funding.round) };
    }
    return {
      id, company: string(v.company), oneLiner: v.oneLiner === undefined ? undefined : string(v.oneLiner),
      website: v.website === undefined ? undefined : string(v.website),
      openRoles: strings(v.openRoles), hasOpenRole: false, whyFit: [], fitScore: 0,
      source: "harness-research", sourceUrl: research.companyEvidence?.url,
      applyUrl: research.hiringEvidence?.url, research,
    };
  });
}

export async function readResearch(file: string): Promise<StartupMatch[]> {
  return parseResearch(JSON.parse(await fs.readFile(file, "utf8")));
}
