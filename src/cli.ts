#!/usr/bin/env node
import { runPipeline } from "./pipeline.js";
import { patchLatexResume } from "./resume/suggestAndEdit.js";
import { INBOX, OUT } from "./paths.js";

function arg(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  return undefined;
}

function has(flag: string): boolean {
  return process.argv.includes(flag);
}

async function main(): Promise<void> {
  const cmd = process.argv[2] || "help";

  if (cmd === "help" || cmd === "--help" || cmd === "-h") {
    console.log(`huntkit — local hybrid job-hunt engine

Usage:
  npm run cli -- scan [--linkedin URL] [--github URL] [--project PATH] [--research FILE]
  npm run cli -- patch-tex --file path/to/resume.tex
  npm run cli -- paths

Dump anything into: ${INBOX}
Outputs land in:    ${OUT}
`);
    return;
  }

  if (cmd === "paths") {
    console.log(JSON.stringify({ inbox: INBOX, out: OUT }, null, 2));
    return;
  }

  if (cmd === "patch-tex") {
    const file = arg("--file");
    if (!file) throw new Error("--file required");
    const result = await runPipeline({ writeOutputs: true });
    const out = await patchLatexResume(file, result.profile);
    console.log(JSON.stringify({ patched: out }, null, 2));
    return;
  }

  if (cmd === "scan") {
    const projects = process.argv
      .map((v, i, arr) => (v === "--project" ? arr[i + 1] : null))
      .filter(Boolean) as string[];

    const result = await runPipeline({
      researchFile: arg("--research"),
      linkedinUrl: arg("--linkedin"),
      githubUrl: arg("--github"),
      extraProjectPaths: projects,
      writeOutputs: !has("--no-write"),
    });

    console.log(
      JSON.stringify(
        {
          candidateAssessment: result.candidateAssessment,
          warnings: result.warnings,
          name: result.profile.name,
          skills: result.profile.skills.slice(0, 12),
          projects: result.profile.projects.slice(0, 8).map((p) => p.name),
          matchCount: result.matches.length,
          topMatches: result.matches.slice(0, 5).map((m) => ({
            company: m.company,
            assessment: m.assessment,
            hasOpenRole: m.hasOpenRole,
            whyFit: m.whyFit,
          })),
          discoveryQueries: result.discoveryQueries,
          resumeSuggestions: result.resumeSuggestions,
          gaps: result.profile.gaps,
          out: OUT,
        },
        null,
        2,
      ),
    );
    return;
  }

  throw new Error(`Unknown command: ${cmd}`);
}

main().catch(async (err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
