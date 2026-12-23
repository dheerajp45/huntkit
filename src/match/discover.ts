import type { CandidateProfile, DiscoveryQuery, StartupMatch } from "../types.js";
import { assessMatch } from "./assessment.js";
import { slugId } from "../util/text.js";

/** Build free/web-search queries from the candidate — agent or user tools execute them. */
export function buildDiscoveryQueries(profile: CandidateProfile): DiscoveryQuery[] {
  const topSkills = profile.skills.slice(0, 6).map((s) => s.name);
  const roleHint = shortenRole(
    profile.headline ||
      profile.roles[0] ||
      (topSkills.includes("react") || topSkills.includes("typescript")
        ? "software engineer"
        : "startup role"),
  );
  const skillClause = topSkills.slice(0, 3).join(" ");
  const target = profile.target;
  // Default to internship/entry-level keywords when the intake has no target.
  const levelClause = target?.seniorities?.length
    ? seniorityKeywords(target.seniorities)
    : "internship entry level junior";
  const regionClause = target?.regions?.length ? target.regions.join(" OR ") : "";

  const queries: DiscoveryQuery[] = [
    { query: `${skillClause} startup funding raised seed series A after:${new Date(Date.now() - 180 * 86400000).toISOString().slice(0, 10)}`, intent: "startup", why: "Find recent funding announcements. Confirm dates and hiring separately." },
    {
      query: `${roleHint} ${skillClause} ${levelClause} careers${regionClause ? ` ${regionClause}` : ""}`,
      intent: "hiring",
      why: "Find companies hiring for overlapping skills at the candidate's target level.",
    },
    {
      query: `${skillClause} ${levelClause} jobs careers`,
      intent: "role",
      why: "Find openings with seniority appropriate to the candidate's search.",
    },
    {
      query: `site:wellfound.com ${skillClause} startup`,
      intent: "role",
      why: "Public Wellfound listings for skill overlap.",
    },
    {
      query: `"we're hiring" ${skillClause} startup founder`,
      intent: "founder",
      why: "Founder posts / launch hiring signals.",
    },
    {
      query: `${skillClause} seed OR "series a" startup careers`,
      intent: "startup",
      why: "Growing companies by stage keywords.",
    },
  ];

  if (target?.needsSponsorship === true) {
    queries.push({
      query: `${skillClause} ${levelClause} "visa sponsorship" OR "sponsor H-1B" OR "sponsor work visa" careers${regionClause ? ` ${regionClause}` : ""}`,
      intent: "hiring",
      why: "The candidate needs sponsorship — surface employers that state they sponsor. Verify per role.",
    });
  }

  if (profile.projects[0]?.name) {
    queries.push({
      query: `company like ${profile.projects[0].name} ${skillClause} hiring`,
      intent: "startup",
      why: "Companies adjacent to the candidate's strongest project.",
    });
  }

  return queries;
}

/** Map seniority tiers to search-friendly keywords. */
function seniorityKeywords(seniorities: string[]): string {
  const map: Record<string, string> = {
    internship: "internship intern",
    "new-grad": "new grad graduate entry level",
    "entry-level": "entry level junior",
    mid: "mid-level engineer",
    senior: "senior",
    lead: "lead staff principal",
    experienced: "experienced senior",
  };
  const words = seniorities.map(s => map[s.toLowerCase()] ?? s);
  return [...new Set(words.join(" ").split(/\s+/))].join(" ");
}

function shortenRole(raw: string): string {
  const cleaned = raw.replace(/\s+/g, " ").trim();
  if (cleaned.length <= 48) return cleaned;
  const first = cleaned.split(/[.\n]/)[0]?.trim() || cleaned;
  return first.slice(0, 48);
}

interface YcCompany {
  name?: string;
  slug?: string;
  website?: string;
  one_liner?: string;
  long_description?: string;
  team_size?: number;
  stage?: string;
  tags?: string[];
  all_locations?: string[];
  url?: string;
}

/** Free public YC company dump (community OSS mirror). Best-effort. */
export async function fetchYcCompanies(limit = 400): Promise<StartupMatch[]> {
  const urls = [
    "https://yc-oss.github.io/api/companies.json",
    "https://raw.githubusercontent.com/yc-oss/api/main/companies.json",
    "https://cdn.jsdelivr.net/gh/yc-oss/api@main/companies.json",
  ];

  let companies: YcCompany[] = [];
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "huntkit/0.1" },
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) continue;
      const json = (await res.json()) as unknown;
      if (Array.isArray(json)) companies = json as YcCompany[];
      else if (json && typeof json === "object") {
        const obj = json as Record<string, unknown>;
        if (Array.isArray(obj.companies)) companies = obj.companies as YcCompany[];
        else {
          // some mirrors are { slug: company }
          const values = Object.values(obj);
          if (values.length && values.every((v) => v && typeof v === "object")) {
            companies = values as YcCompany[];
          }
        }
      }
      if (companies.length) break;
    } catch {
      /* try next */
    }
  }

  return companies.slice(0, limit).map((c, i) => {
    const company = c.name || `YC Company ${i + 1}`;
    const tagBlob = (c.tags || []).join(" ");
    return {
      id: slugId(c.slug || company),
      company,
      website: c.website,
      oneLiner:
        c.one_liner ||
        c.long_description?.slice(0, 180) ||
        tagBlob ||
        undefined,
      stage: c.stage,
      locations: c.all_locations,
      tags: c.tags,
      openRoles: [],
      hasOpenRole: false,
      whyFit: [],
      fitScore: 0,
      source: "yc-oss",
      sourceUrl:
        c.url ||
        (c.slug ? `https://www.ycombinator.com/companies/${c.slug}` : undefined),
    };
  });
}

export function rankMatches(
  profile: CandidateProfile,
  pool: StartupMatch[],
  limit = 25,
): StartupMatch[] {
  const order = { apply: 4, "cold-outreach": 3, stretch: 2, "research-needed": 1, skip: 0 };
  return pool.map(m => {
    const assessment = assessMatch(profile, m);
    return { ...m, assessment, hasOpenRole: assessment.hiringStatus === "open",
      fitScore: assessment.strengths.length, whyFit: assessment.strengths };
  }).sort((a, b) => order[b.assessment.verdict] - order[a.assessment.verdict]
    || b.fitScore - a.fitScore).slice(0, limit);
}
