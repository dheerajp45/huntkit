import fs from "node:fs/promises";
import path from "node:path";
import {
  AlignmentType,
  Document,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import type { CandidateProfile } from "../types.js";
import { OUT } from "../paths.js";
import { ensureDir } from "../util/fs.js";
import { extractTextFromFile } from "../candidate/parseDocuments.js";

export function buildResumeSuggestions(profile: CandidateProfile): string[] {
  const tips: string[] = [];

  if (!profile.standoutHooks.length) {
    tips.push(
      "Add concrete outcomes you can substantiate. Include numbers only when measured and explain your personal contribution.",
    );
  } else {
    tips.push(
      `Lead with this hook near the top: “${profile.standoutHooks[0]}”.`,
    );
  }

  const core = profile.skills.filter((s) => s.strength === "core").map((s) => s.name);
  if (core.length) {
    tips.push(`Skills order: put ${core.slice(0, 5).join(", ")} first — strongest evidence.`);
  }

  if (profile.projects.length) {
    tips.push(
      `Projects section: keep ${profile.projects
        .slice(0, 3)
        .map((p) => p.name)
        .join(", ")} and cut weaker ones.`,
    );
  }

  if (!profile.links.github.length) {
    tips.push("Add a GitHub URL on the resume header.");
  }
  if (!profile.links.linkedin.length) {
    tips.push("Add a LinkedIn URL on the resume header.");
  }

  tips.push(
    "For startup cold email: one proof line beats a wall of responsibilities.",
  );
  tips.push(
    "Keep first page scannable — founders skim on phones.",
  );

  return tips;
}

/** Generate a clean Word resume draft from the candidate profile. */
export async function writeDocxResume(
  profile: CandidateProfile,
  fileName = "resume-draft.docx",
): Promise<string> {
  await ensureDir(OUT);
  const outPath = path.join(OUT, fileName);

  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: profile.name || "Your Name",
          bold: true,
          size: 32,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: [
            profile.headline || "",
            profile.links.linkedin[0] || "",
            profile.links.github[0] || "",
            profile.emails[0] || "",
          ]
            .filter(Boolean)
            .join("  ·  "),
          size: 20,
        }),
      ],
    }),
    spacer(),
    heading("Standout"),
    ...profile.standoutHooks.slice(0, 5).map((h) => bullet(h)),
    spacer(),
    heading("Skills"),
    new Paragraph({
      children: [
        new TextRun({
          text: profile.skills
            .slice(0, 18)
            .map((s) => s.name)
            .join(", "),
          size: 22,
        }),
      ],
    }),
    spacer(),
    heading("Projects"),
    ...profile.projects.slice(0, 5).flatMap((p) => [
      new Paragraph({
        children: [
          new TextRun({ text: p.name, bold: true, size: 22 }),
          new TextRun({
            text: p.tech.length ? ` — ${p.tech.slice(0, 6).join(", ")}` : "",
            size: 20,
          }),
        ],
      }),
      bullet(p.summary),
      ...p.standout.slice(0, 2).map((s) => bullet(s)),
    ]),
    spacer(),
    heading("Experience highlights"),
    ...profile.experienceBullets.slice(0, 10).map((b) => bullet(b)),
  ];

  const doc = new Document({
    sections: [{ children }],
  });
  const buf = await Packer.toBuffer(doc);
  await fs.writeFile(outPath, buf);
  return outPath;
}

/** Patch a LaTeX resume by injecting a standout section after \begin{document}. */
export async function patchLatexResume(
  latexPath: string,
  profile: CandidateProfile,
  outName = "resume-patched.tex",
): Promise<string> {
  await ensureDir(OUT);
  const raw = await fs.readFile(latexPath, "utf8");
  const standoutBlock = [
    "% --- huntkit standout (auto) ---",
    "\\section*{Standout}",
    "\\begin{itemize}",
    ...profile.standoutHooks.slice(0, 5).map((h) => `  \\item ${escapeLatex(h)}`),
    "\\end{itemize}",
    "% --- end huntkit ---",
    "",
  ].join("\n");

  let next = raw;
  if (/\\begin\{document\}/.test(raw)) {
    next = raw.replace(
      /\\begin\{document\}/,
      (m) => `${m}\n\n${standoutBlock}`,
    );
  } else {
    next = `${standoutBlock}\n${raw}`;
  }

  const outPath = path.join(OUT, outName);
  await fs.writeFile(outPath, next, "utf8");
  return outPath;
}

export async function readResumeText(filePath: string): Promise<string> {
  return extractTextFromFile(filePath);
}

function heading(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 200, after: 80 },
    children: [new TextRun({ text, bold: true, size: 24 })],
  });
}

function bullet(text: string): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text: `• ${text}`, size: 22 })],
  });
}

function spacer(): Paragraph {
  return new Paragraph({ children: [new TextRun({ text: "" })] });
}

function escapeLatex(s: string): string {
  return s.replace(/[\\&%$#_{}~^]/g, (ch) => `\\${ch}`);
}
