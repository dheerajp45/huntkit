export function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

export function compact(lines: Array<string | undefined | null>): string[] {
  return lines.map((l) => (l ?? "").trim()).filter(Boolean);
}

export function clip(text: string, max = 400): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

export function extractUrls(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s)\]>'"]+/gi) ?? [];
  return unique(matches.map((u) => u.replace(/[.,;]+$/, "")));
}

export function extractEmails(text: string): string[] {
  const matches = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) ?? [];
  return unique(matches.map((e) => e.toLowerCase()));
}

export function extractLinkedIn(text: string): string[] {
  const fromUrls = extractUrls(text).filter((u) =>
    /linkedin\.com\/in\//i.test(u),
  );
  const slugs =
    text.match(/(?:linkedin\.com\/in\/|linkedin:\s*)([a-zA-Z0-9\-_%]+)/gi) ??
    [];
  const normalized = slugs.map((s) => {
    const m = /([a-zA-Z0-9\-_%]+)$/i.exec(s);
    return m ? `https://www.linkedin.com/in/${m[1]}` : s;
  });
  return unique([...fromUrls, ...normalized]);
}

export function extractGithub(text: string): string[] {
  const fromUrls = extractUrls(text).filter((u) =>
    /github\.com\/[A-Za-z0-9_.-]+/i.test(u),
  );
  const handles =
    text.match(/(?:github\.com\/|github:\s*@?)([A-Za-z0-9_.-]+)/gi) ?? [];
  const normalized = handles
    .map((h) => {
      const m = /([A-Za-z0-9_.-]+)$/i.exec(h);
      if (!m) return null;
      if (["http", "https", "www"].includes(m[1].toLowerCase())) return null;
      return `https://github.com/${m[1]}`;
    })
    .filter(Boolean) as string[];
  return unique([...fromUrls, ...normalized]).filter(
    (u) => !/github\.com\/(settings|topics|explore)/i.test(u),
  );
}

const SKILL_WORDS = [
  "typescript",
  "javascript",
  "python",
  "go",
  "rust",
  "java",
  "kotlin",
  "swift",
  "react",
  "next.js",
  "node",
  "express",
  "fastapi",
  "django",
  "flask",
  "postgres",
  "mysql",
  "mongodb",
  "redis",
  "kafka",
  "graphql",
  "rest",
  "aws",
  "gcp",
  "azure",
  "docker",
  "kubernetes",
  "terraform",
  "ci/cd",
  "machine learning",
  "llm",
  "rag",
  "pytorch",
  "tensorflow",
  "android",
  "ios",
  "figma",
  "product",
  "growth",
  "sales",
  "design",
  "data",
  "etl",
  "spark",
  "airflow",
];

export function detectSkills(text: string): string[] {
  const lower = text.toLowerCase();
  return SKILL_WORDS.filter((s) => lower.includes(s.toLowerCase()));
}

export function slugId(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
}
