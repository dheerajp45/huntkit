import fs from "node:fs/promises";
import path from "node:path";
import { INBOX } from "../paths.js";
import { ensureDir, extOf, pathExists, walkFiles } from "../util/fs.js";
import {
  clip,
  detectSkills,
  extractEmails,
  extractGithub,
  extractLinkedIn,
  extractUrls,
  slugId,
  unique,
} from "../util/text.js";
import { extractTextFromFile, isDocumentPath } from "./parseDocuments.js";
import { isProjectDir, walkProject } from "./walkProject.js";
import { fetchLinkedInPublicHint, parseLinkedInText } from "./linkedin.js";
import { scanGithubProfile } from "./github.js";
import { readIntake } from "./intake.js";
import type {
  CandidateProfile,
  EvidenceItem,
  ProjectSignal,
  SkillSignal,
} from "../types.js";

function classifyDoc(filePath: string, text: string): EvidenceItem["kind"] {
  const base = path.basename(filePath).toLowerCase();
  if (/linkedin/i.test(base) || /linkedin\.com\/in\//i.test(text)) return "linkedin";
  if (/resume|cv/i.test(base)) return "resume";
  if (/github/i.test(base) || /github\.com\//i.test(text)) return "github";
  if (/project|case.?study|work|experience/i.test(base)) return "work-doc";
  return "other";
}

function skillMap(entries: Array<{ skill: string; evidence: string }>): SkillSignal[] {
  const map = new Map<string, Set<string>>();
  for (const e of entries) {
    const key = e.skill.toLowerCase();
    if (!map.has(key)) map.set(key, new Set());
    map.get(key)!.add(e.evidence);
  }
  const rank = { core: 0, strong: 1, mentioned: 2 } as const;
  return [...map.entries()]
    .map(([name, evidence]): SkillSignal => {
      const strength: SkillSignal["strength"] =
        "mentioned";
      return {
        name,
        evidence: [...evidence].slice(0, 6),
        strength,
      };
    })
    .sort(
      (a, b) =>
        rank[a.strength] - rank[b.strength] || a.name.localeCompare(b.name),
    );
}

export async function buildCandidateFromInbox(options?: {
  linkedinUrl?: string;
  githubUrl?: string;
  extraProjectPaths?: string[];
}): Promise<CandidateProfile> {
  await ensureDir(INBOX);
  const evidence: EvidenceItem[] = [];
  const skillHits: Array<{ skill: string; evidence: string }> = [];
  const projects: ProjectSignal[] = [];
  const experienceBullets: string[] = [];
  const standoutHooks: string[] = [];
  const emails: string[] = [];
  const linkedinLinks: string[] = [];
  const githubLinks: string[] = [];
  const otherLinks: string[] = [];
  const locations: string[] = [];
  const roles: string[] = [];
  const gaps: string[] = [];

  let name: string | undefined;
  let headline: string | undefined;

  if (options?.linkedinUrl) linkedinLinks.push(options.linkedinUrl);
  if (options?.githubUrl) githubLinks.push(options.githubUrl);

  const topEntries = await fs.readdir(INBOX, { withFileTypes: true });
  const projectDirs: string[] = [];
  const files: string[] = [];

  for (const entry of topEntries) {
    if (entry.name === ".gitkeep" || entry.name === "README.md") continue;
    const full = path.join(INBOX, entry.name);
    if (entry.isDirectory()) {
      if (await isProjectDir(full)) {
        projectDirs.push(full);
      } else {
        const nested = await walkFiles(full, { maxFiles: 800 });
        files.push(
          ...nested.filter((f) => isDocumentPath(f) || INTERESTING_CODE(f)),
        );
      }
    } else if (entry.isFile()) {
      files.push(full);
    }
  }

  for (const extra of options?.extraProjectPaths ?? []) {
    if (await pathExists(extra)) projectDirs.push(extra);
  }

  // Documents
  for (const file of files.filter((f) => isDocumentPath(f))) {
    let text = "";
    try {
      text = await extractTextFromFile(file);
    } catch {
      gaps.push(`Could not extract ${path.basename(file)}. The harness should inspect it before judging your evidence.`);
      continue;
    }
    if (!text.trim()) continue;

    const kind = classifyDoc(file, text);
    const skills = detectSkills(text);
    for (const s of skills) skillHits.push({ skill: s, evidence: path.basename(file) });

    linkedinLinks.push(...extractLinkedIn(text));
    githubLinks.push(...extractGithub(text));
    emails.push(...extractEmails(text));
    otherLinks.push(
      ...extractUrls(text).filter(
        (u) => !/linkedin\.com|github\.com/i.test(u),
      ),
    );

    if (kind === "linkedin" || /linkedin\.com\/in\//i.test(text)) {
      const li = parseLinkedInText(text);
      name ||= li.name;
      headline ||= li.headline;
      if (li.location) locations.push(li.location);
      experienceBullets.push(...li.experience.slice(0, 20));
      standoutHooks.push(...li.projects.slice(0, 5));
      if (li.headline) roles.push(li.headline);
    }

    if (kind === "resume" || kind === "work-doc") {
      const bullets = text
        .split(/\n+/)
        .map((l) => l.replace(/^[\s•\-*]+/, "").trim())
        .filter((l) => l.length > 20 && l.length < 220)
        .slice(0, 30);
      experienceBullets.push(...bullets);
      standoutHooks.push(
        ...bullets.filter((b) =>
          /\b(\d+%|\d+x|reduced|improved|shipped|built|launched|scaled)\b/i.test(b),
        ),
      );
    }

    evidence.push({
      id: slugId(path.relative(INBOX, file) || path.basename(file)),
      kind,
      path: file,
      title: path.basename(file),
      summary: clip(text, 280),
      signals: skills.slice(0, 12),
      standout: standoutHooks.slice(0, 5),
      rawTextPreview: clip(text, 600),
    });
  }

  // Local projects — full walk
  for (const dir of uniquePaths(projectDirs)) {
    const project = await walkProject(dir);
    projects.push(project);
    for (const t of project.tech) {
      skillHits.push({ skill: t, evidence: project.name });
    }
    standoutHooks.push(...project.standout);
    evidence.push({
      id: slugId(`project-${project.name}`),
      kind: "project",
      path: dir,
      title: project.name,
      summary: project.summary,
      signals: project.tech,
      standout: project.standout,
    });
  }

  // LinkedIn URL fetch (best-effort)
  const liUrl = unique(linkedinLinks)[0];
  if (liUrl) {
    const fetched = await fetchLinkedInPublicHint(liUrl);
    if (fetched.ok && fetched.text) {
      const li = parseLinkedInText(fetched.text, liUrl);
      name ||= li.name;
      headline ||= li.headline;
      if (li.location) locations.push(li.location);
      experienceBullets.push(...li.experience.slice(0, 15));
      for (const s of li.skills) skillHits.push({ skill: s, evidence: "linkedin-fetch" });
      evidence.push({
        id: "linkedin-fetch",
        kind: "linkedin",
        path: liUrl,
        title: "LinkedIn (fetched)",
        summary: clip(li.about || li.headline || fetched.note, 280),
        signals: li.skills,
        standout: li.projects.slice(0, 5),
        rawTextPreview: li.rawPreview,
      });
    } else {
      gaps.push(fetched.note);
    }
  } else if (!evidence.some((e) => e.kind === "linkedin")) {
    gaps.push("No LinkedIn URL or LinkedIn export found in inbox/.");
  }

  // GitHub scan
  for (const gh of unique(githubLinks).slice(0, 3)) {
    const scan = await scanGithubProfile(gh);
    if (scan.error) {
      gaps.push(`GitHub ${gh}: ${scan.error}`);
      continue;
    }
    name ||= scan.name;
    if (scan.location) locations.push(scan.location);
    if (scan.bio) experienceBullets.push(scan.bio);
    projects.push(...scan.repos);
    for (const s of scan.skills) skillHits.push({ skill: s, evidence: `github:${scan.login}` });
    evidence.push({
      id: slugId(`github-${scan.login || gh}`),
      kind: "github",
      path: scan.htmlUrl || gh,
      title: `GitHub @${scan.login}`,
      summary: clip(scan.bio || `${scan.publicRepos ?? 0} public repos`, 240),
      signals: scan.skills.slice(0, 16),
      standout: scan.repos.flatMap((r) => r.standout).slice(0, 6),
    });
  }

  if (!unique(githubLinks).length) {
    gaps.push("No GitHub profile URL found yet — add one in inbox notes or CLI.");
  }

  const skills = skillMap(skillHits);
  if (!skills.length) gaps.push("Few skills detected — dump more project files or a resume.");

  const target = await readIntake();
  if (!target) {
    gaps.push("No profile/intake.json yet — have your harness run the intake interview to capture target level, region, work authorization and sponsorship needs.");
  }
  if (target?.locations?.length) locations.push(...target.locations);
  if (target?.roles?.length) roles.push(...target.roles);

  const prefNotes = target
    ? [
        target.seniorities?.length ? `Target levels: ${target.seniorities.join(", ")}.` : "Target levels not set — defaulting to internship/entry-level.",
        target.regions?.length ? `Regions: ${target.regions.join(", ")}.` : undefined,
        target.workAuthorization ? `Work authorization: ${target.workAuthorization}.` : undefined,
        target.needsSponsorship === true ? "Requires work-visa sponsorship." : target.needsSponsorship === false ? "Does not require sponsorship." : undefined,
        target.studentStatus ? `Status: ${target.studentStatus}.` : undefined,
        ...(target.notes ?? []),
      ].filter((x): x is string => Boolean(x))
    : ["Location, work authorization, student status, sponsorship needs and availability are unknown until the intake is completed."];

  return {
    generatedAt: new Date().toISOString(),
    target,
    name,
    headline,
    emails: unique(emails),
    links: {
      linkedin: unique(linkedinLinks),
      github: unique(githubLinks),
      other: unique(otherLinks).slice(0, 20),
    },
    locations: unique(locations),
    roles: unique(roles).slice(0, 10),
    skills,
    projects: dedupeProjects(projects).slice(0, 40),
    experienceBullets: unique(experienceBullets).slice(0, 60),
    preferences: {
      places: target?.remote === "remote" ? ["remote"] : target?.remote === "onsite" ? ["office"] : ["either"],
      companySizes: ["either"],
      markets: target?.regions?.length ? target.regions : ["any"],
      notes: prefNotes,
    },
    evidence,
    standoutHooks: unique(standoutHooks).slice(0, 20),
    gaps,
  };
}

function INTERESTING_CODE(filePath: string): boolean {
  return [".ts", ".tsx", ".js", ".py", ".go", ".rs", ".java"].includes(extOf(filePath));
}

function uniquePaths(paths: string[]): string[] {
  return [...new Set(paths.map((p) => path.resolve(p)))];
}

function dedupeProjects(projects: ProjectSignal[]): ProjectSignal[] {
  const seen = new Set<string>();
  const out: ProjectSignal[] = [];
  for (const p of projects) {
    const key = (p.url || p.path || p.name).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(p);
  }
  return out;
}
