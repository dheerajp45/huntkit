import { clip, detectSkills, extractEmails, extractGithub, extractLinkedIn } from "../util/text.js";

export interface LinkedInScan {
  url?: string;
  name?: string;
  headline?: string;
  location?: string;
  about?: string;
  experience: string[];
  skills: string[];
  projects: string[];
  rawPreview: string;
  note: string;
}

function firstMatch(text: string, re: RegExp): string | undefined {
  const m = re.exec(text);
  return m?.[1]?.trim();
}

/** Parse LinkedIn from pasted text, PDF extract, or HTML-ish dump. */
export function parseLinkedInText(text: string, sourceUrl?: string): LinkedInScan {
  const cleaned = text.replace(/\u0000/g, " ").replace(/\r/g, "");
  const lines = cleaned
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const url = sourceUrl || extractLinkedIn(cleaned)[0];
  const name =
    firstMatch(cleaned, /(?:^|\n)([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3})\s*\n/) ||
    lines.find((l) => /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3}$/.test(l));

  const headline =
    lines.find((l) => /engineer|founder|designer|product|developer|manager|intern/i.test(l) && l.length < 140) ||
    firstMatch(cleaned, /Headline\s*\n([^\n]+)/i);

  const location = firstMatch(cleaned, /(?:Location|Based in)\s*[:\n]\s*([^\n]+)/i);
  const about =
    firstMatch(cleaned, /(?:About|Summary)\s*\n([\s\S]{40,800}?)(?:\nExperience|\nEducation|\nSkills|$)/i) ||
    undefined;

  const experienceBlock =
    firstMatch(cleaned, /Experience\s*\n([\s\S]{40,4000}?)(?:\nEducation|\nSkills|\nProjects|$)/i) || "";
  const experience = experienceBlock
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 8)
    .slice(0, 40);

  const skills = detectSkills(cleaned);
  const projects = (
    firstMatch(cleaned, /Projects?\s*\n([\s\S]{20,2000}?)(?:\nEducation|\nSkills|$)/i) || ""
  )
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 6)
    .slice(0, 20);

  return {
    url,
    name,
    headline: headline ? clip(headline, 160) : undefined,
    location: location ? clip(location, 80) : undefined,
    about: about ? clip(about, 500) : undefined,
    experience,
    skills,
    projects,
    rawPreview: clip(cleaned, 1200),
    note: url
      ? "Parsed from provided LinkedIn text/export."
      : "No LinkedIn URL found; parsed as profile-like text.",
  };
}

export async function fetchLinkedInPublicHint(url: string): Promise<{
  ok: boolean;
  text?: string;
  note: string;
}> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; huntkit/0.1; +local-research)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
    });
    if (!res.ok) {
      return {
        ok: false,
        note: `LinkedIn fetch HTTP ${res.status}. Prefer dropping a LinkedIn PDF/export into inbox/.`,
      };
    }
    const html = await res.text();
    // Public LinkedIn pages are often login-walled; keep whatever text we get.
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, "\n")
      .replace(/\s+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n");
    return {
      ok: true,
      text,
      note: "Fetched public HTML (may be login-walled). PDF/export is more reliable.",
    };
  } catch (err) {
    return {
      ok: false,
      note:
        err instanceof Error
          ? err.message
          : "LinkedIn fetch failed. Drop a PDF/export into inbox/.",
    };
  }
}

export function linkedInEmailsAndGithub(text: string): {
  emails: string[];
  github: string[];
} {
  return { emails: extractEmails(text), github: extractGithub(text) };
}
