export type EvidenceKind =
  | "linkedin"
  | "github"
  | "resume"
  | "project"
  | "work-doc"
  | "note"
  | "other";

export interface EvidenceItem {
  id: string;
  kind: EvidenceKind;
  path: string;
  title: string;
  summary: string;
  signals: string[];
  standout: string[];
  rawTextPreview?: string;
}

export interface SkillSignal {
  name: string;
  evidence: string[];
  strength: "core" | "strong" | "mentioned";
}

export interface ProjectSignal {
  name: string;
  path?: string;
  url?: string;
  summary: string;
  tech: string[];
  standout: string[];
}

/** Seniority tiers huntkit can screen for — not limited to internships. */
export type Seniority =
  | "internship"
  | "new-grad"
  | "entry-level"
  | "mid"
  | "senior"
  | "lead"
  | "experienced";

export type RoleSeniority = Seniority | "unknown";

/** Whether a role offers work-visa sponsorship, as verified by the harness. */
export type SponsorshipStatus = "offered" | "not-offered" | "unknown";

/**
 * The candidate's own situation and search target, captured by the harness in
 * `profile/intake.json` through a short chat interview. Drives which roles,
 * regions and visa/sponsorship cases are considered eligible.
 */
export interface CandidateTarget {
  /** Seniority levels the candidate is pursuing. Empty/absent → internship + entry-level. */
  seniorities: Seniority[];
  /** Target role titles, e.g. "backend engineer", "data scientist". */
  roles?: string[];
  /** Markets/regions, e.g. "US", "EU", "AU", "UK", "remote". */
  regions?: string[];
  /** Preferred cities or countries. */
  locations?: string[];
  remote?: "remote" | "hybrid" | "onsite" | "any";
  /** Free text, e.g. "US: F-1 STEM OPT until 2027; EU: none". */
  workAuthorization?: string;
  /** True if the candidate needs the employer to sponsor a work visa. */
  needsSponsorship?: boolean | "unknown";
  /** e.g. "MS Computer Science, graduating 2026-05" or "5 yrs professional". */
  studentStatus?: string;
  availability?: string;
  compensation?: string;
  notes?: string[];
}

export interface CandidateProfile {
  generatedAt: string;
  target?: CandidateTarget;
  name?: string;
  headline?: string;
  emails: string[];
  links: {
    linkedin: string[];
    github: string[];
    other: string[];
  };
  locations: string[];
  roles: string[];
  skills: SkillSignal[];
  projects: ProjectSignal[];
  experienceBullets: string[];
  preferences: {
    places: Array<"remote" | "office" | "either">;
    companySizes: Array<"small" | "growing" | "either">;
    markets: string[];
    notes: string[];
  };
  evidence: EvidenceItem[];
  standoutHooks: string[];
  gaps: string[];
}

export interface StartupMatch {
  research?: OpportunityResearch;
  assessment?: MatchAssessment;
  id: string;
  company: string;
  website?: string;
  oneLiner?: string;
  stage?: string;
  locations?: string[];
  tags?: string[];
  openRoles: string[];
  hasOpenRole: boolean;
  whyFit: string[];
  fitScore: number;
  contact?: {
    name?: string;
    title?: string;
    email?: string;
    linkedin?: string;
  };
  applyUrl?: string;
  source: string;
  sourceUrl?: string;
}

export interface ColdEmailDraft {
  outreachType: "application" | "speculative";
  reviewRequired: true;
  matchId: string;
  company: string;
  subjectA: string;
  subjectB: string;
  body: string;
  followUp1: string;
  followUp2: string;
  hasOpenRole: boolean;
  proofUsed: string[];
}

export interface DiscoveryQuery {
  query: string;
  intent: "startup" | "role" | "founder" | "hiring";
  why: string;
}

export interface PipelineResult {
  candidateAssessment: CandidateAssessment;
  warnings: string[];
  profile: CandidateProfile;
  discoveryQueries: DiscoveryQuery[];
  matches: StartupMatch[];
  drafts: ColdEmailDraft[];
  resumeSuggestions: string[];
}

export interface SourceEvidence {
  url: string;
  checkedAt: string;
  fact: string;
}

export interface OpportunityResearch {
  candidateEvidence?: Array<{ skill: string; reference: string; observation: string }>;
  kind: RoleSeniority;
  hiringStatus: "open" | "closed" | "unknown";
  /** Whether the role offers work-visa sponsorship. Defaults to "unknown". */
  sponsorship?: SponsorshipStatus;
  hiringEvidence?: SourceEvidence;
  companyEvidence?: SourceEvidence;
  funding?: SourceEvidence & { announcedAt: string; round?: string };
  requiredSkills: string[];
  requirementsComplete: boolean;
  eligibility: "eligible" | "ineligible" | "unknown";
  eligibilityReason: string;
  blockers: string[];
}

export interface MatchAssessment {
  verdict: "apply" | "cold-outreach" | "stretch" | "skip" | "research-needed";
  hiringStatus: "open" | "closed" | "unknown";
  strengths: string[];
  gaps: string[];
  unknowns: string[];
  nextStep: string;
  recentFunding: boolean;
}

export interface CandidateAssessment {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  unknowns: string[];
  nextSteps: string[];
}
