import fs from "node:fs/promises";
import { INTAKE } from "../paths.js";
import type { CandidateTarget, Seniority } from "../types.js";

const SENIORITIES: Seniority[] = [
  "internship",
  "new-grad",
  "entry-level",
  "mid",
  "senior",
  "lead",
  "experienced",
];

function strArray(value: unknown): string[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) return undefined;
  return value.filter((v): v is string => typeof v === "string" && v.trim().length > 0);
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/**
 * Validate and normalize the harness-written `profile/intake.json`.
 * Unknown or malformed fields are dropped rather than throwing, so a
 * partially-filled intake still helps. Returns undefined when absent.
 */
export function normalizeTarget(value: unknown): CandidateTarget | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const v = value as Record<string, unknown>;

  const seniorities = (strArray(v.seniorities) ?? [])
    .map(s => s.trim().toLowerCase())
    .filter((s): s is Seniority => (SENIORITIES as string[]).includes(s));

  let needsSponsorship: CandidateTarget["needsSponsorship"];
  if (typeof v.needsSponsorship === "boolean") needsSponsorship = v.needsSponsorship;
  else if (v.needsSponsorship === "unknown") needsSponsorship = "unknown";

  const remote = ["remote", "hybrid", "onsite", "any"].includes(String(v.remote))
    ? (v.remote as CandidateTarget["remote"])
    : undefined;

  const target: CandidateTarget = {
    seniorities,
    roles: strArray(v.roles),
    regions: strArray(v.regions),
    locations: strArray(v.locations),
    remote,
    workAuthorization: str(v.workAuthorization),
    needsSponsorship,
    studentStatus: str(v.studentStatus),
    availability: str(v.availability),
    compensation: str(v.compensation),
    notes: strArray(v.notes),
  };

  // Drop undefined keys for a clean profile.json.
  return JSON.parse(JSON.stringify(target)) as CandidateTarget;
}

export async function readIntake(file = INTAKE): Promise<CandidateTarget | undefined> {
  try {
    const raw = await fs.readFile(file, "utf8");
    return normalizeTarget(JSON.parse(raw));
  } catch {
    return undefined; // no intake yet, or unreadable — treat as unset
  }
}
