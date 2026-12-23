import { assessCandidate } from "./candidate/assessment.js";
import { readResearch } from "./match/research.js";
import fs from "node:fs/promises";
import path from "node:path";
import { buildCandidateFromInbox } from "./candidate/scanInbox.js";
import {
  buildDiscoveryQueries,
  fetchYcCompanies,
  rankMatches,
} from "./match/discover.js";
import { draftColdEmails } from "./outreach/draftColdEmail.js";
import {
  buildResumeSuggestions,
  writeDocxResume,
} from "./resume/suggestAndEdit.js";
import { OUT } from "./paths.js";
import { ensureDir } from "./util/fs.js";
import type { PipelineResult, StartupMatch } from "./types.js";

export async function runPipeline(options?: {
  linkedinUrl?: string;
  githubUrl?: string;
  extraProjectPaths?: string[];
  externalMatches?: StartupMatch[];
  researchFile?: string;
  writeOutputs?: boolean;
}): Promise<PipelineResult> {
  const profile = await buildCandidateFromInbox({
    linkedinUrl: options?.linkedinUrl,
    githubUrl: options?.githubUrl,
    extraProjectPaths: options?.extraProjectPaths,
  });

  const discoveryQueries = buildDiscoveryQueries(profile);

  let pool: StartupMatch[] = options?.researchFile ? await readResearch(options.researchFile) : options?.externalMatches ?? [];
  if (!options?.researchFile && options?.externalMatches === undefined) {
    pool = await fetchYcCompanies(500);
  }

  const matches = rankMatches(profile, pool, 25);
  const drafts = draftColdEmails(profile, matches);
  const resumeSuggestions = buildResumeSuggestions(profile);

  const result: PipelineResult = {
    candidateAssessment: assessCandidate(profile),
    warnings: [
      "Recommendations are initial screening judgments. They do not estimate your chance of getting hired.",
      "Research sources are supplied by your harness. The engine validates their structure and dates but does not independently verify their contents.",
      ...(!pool.length ? ["No companies were found. No fallback companies or opportunities have been invented."] : []),
    ],
    profile,
    discoveryQueries,
    matches,
    drafts,
    resumeSuggestions,
  };

  if (options?.writeOutputs !== false) {
    await ensureDir(OUT);
    await fs.writeFile(path.join(OUT, "assessment.json"), JSON.stringify({ candidateAssessment: result.candidateAssessment, warnings: result.warnings }, null, 2), "utf8");
    await fs.writeFile(
      path.join(OUT, "profile.json"),
      JSON.stringify(profile, null, 2),
      "utf8",
    );
    await fs.writeFile(
      path.join(OUT, "discovery-queries.json"),
      JSON.stringify(discoveryQueries, null, 2),
      "utf8",
    );
    await fs.writeFile(
      path.join(OUT, "matches.json"),
      JSON.stringify(matches, null, 2),
      "utf8",
    );
    await fs.writeFile(
      path.join(OUT, "cold-emails.json"),
      JSON.stringify(drafts, null, 2),
      "utf8",
    );
    await fs.writeFile(
      path.join(OUT, "resume-suggestions.md"),
      `# Resume suggestions\n\n${resumeSuggestions.map((t) => `- ${t}`).join("\n")}\n`,
      "utf8",
    );
    await writeDocxResume(profile);
  }

  return result;
}
