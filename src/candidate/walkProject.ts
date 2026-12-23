import path from "node:path";
import { walkFiles, readTextLimited, extOf } from "../util/fs.js";
import { clip, detectSkills, unique } from "../util/text.js";
import type { ProjectSignal } from "../types.js";

const INTERESTING = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".py",
  ".go",
  ".rs",
  ".java",
  ".kt",
  ".swift",
  ".rb",
  ".php",
  ".cs",
  ".md",
  ".json",
  ".toml",
  ".yml",
  ".yaml",
]);

const MANIFESTS = new Set([
  "package.json",
  "pyproject.toml",
  "requirements.txt",
  "go.mod",
  "cargo.toml",
  "pom.xml",
  "readme.md",
  "readme",
]);

export async function walkProject(projectPath: string): Promise<ProjectSignal> {
  const name = path.basename(projectPath);
  const files = await walkFiles(projectPath, { maxFiles: 5000 });
  const tech = new Set<string>();
  const standout: string[] = [];
  const snippets: string[] = [];

  const priority = files
    .filter((f) => MANIFESTS.has(path.basename(f).toLowerCase()) || INTERESTING.has(extOf(f)))
    .slice(0, 120);

  for (const file of priority) {
    const base = path.basename(file).toLowerCase();
    let text = "";
    try {
      text = await readTextLimited(file, 80_000);
    } catch {
      continue;
    }
    for (const skill of detectSkills(text)) tech.add(skill);

    if (base === "readme.md" || base === "readme") {
      const firstPara = text.split(/\n\s*\n/).map((p) => p.trim()).find(Boolean);
      if (firstPara) snippets.push(clip(firstPara, 280));
    }

    if (base === "package.json") {
      try {
        const pkg = JSON.parse(text) as {
          name?: string;
          description?: string;
          dependencies?: Record<string, string>;
          devDependencies?: Record<string, string>;
        };
        if (pkg.description) snippets.push(clip(pkg.description, 200));
        for (const dep of Object.keys({
          ...pkg.dependencies,
          ...pkg.devDependencies,
        })) {
          for (const skill of detectSkills(dep)) tech.add(skill);
        }
      } catch {
        /* ignore */
      }
    }

    // Standout heuristics: tests, infra, AI, scaling keywords
    if (/\b(reduced|improved|latency|throughput|users|revenue|%\b)/i.test(text)) {
      const line = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .find((l) => /\b(reduced|improved|latency|throughput|users|revenue|%)\b/i.test(l));
      if (line) standout.push(clip(line.replace(/^[#>*\-\s]+/, ""), 160));
    }
  }

  const languages = unique(
    files
      .map((f) => extOf(f).replace(".", ""))
      .filter((e) =>
        ["ts", "tsx", "js", "jsx", "py", "go", "rs", "java", "kt", "swift"].includes(e),
      ),
  );
  for (const lang of languages) tech.add(lang);

  const summary =
    snippets[0] ||
    `${name}: local project with ${files.length} files` +
      (tech.size ? ` using ${[...tech].slice(0, 8).join(", ")}` : "");

  return {
    name,
    path: projectPath,
    summary: clip(summary, 320),
    tech: [...tech].slice(0, 24),
    standout: unique(standout).slice(0, 8),
  };
}

export async function isProjectDir(dirPath: string): Promise<boolean> {
  const files = await walkFiles(dirPath, { maxFiles: 40 });
  const names = new Set(files.map((f) => path.basename(f).toLowerCase()));
  return (
    names.has("package.json") ||
    names.has("pyproject.toml") ||
    names.has("go.mod") ||
    names.has("cargo.toml") ||
    names.has("readme.md") ||
    files.some((f) => INTERESTING.has(extOf(f)))
  );
}
