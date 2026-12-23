import { clip, unique } from "../util/text.js";
import type { ProjectSignal } from "../types.js";

export interface GithubProfileScan {
  login?: string;
  name?: string;
  bio?: string;
  blog?: string;
  location?: string;
  publicRepos?: number;
  htmlUrl?: string;
  repos: ProjectSignal[];
  skills: string[];
  error?: string;
}

function githubUserFromUrl(url: string): string | null {
  const m = /github\.com\/([^/?#]+)/i.exec(url);
  if (!m) return null;
  const user = m[1];
  if (["settings", "topics", "explore", "orgs", "marketplace"].includes(user)) {
    return null;
  }
  return user;
}

export async function scanGithubProfile(
  githubUrlOrUser: string,
): Promise<GithubProfileScan> {
  const user =
    githubUserFromUrl(githubUrlOrUser) ||
    githubUrlOrUser.replace(/^@/, "").trim();
  if (!user) return { repos: [], skills: [], error: "invalid_github" };

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "huntkit",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const profileRes = await fetch(`https://api.github.com/users/${user}`, {
      headers,
    });
    if (!profileRes.ok) {
      return {
        repos: [],
        skills: [],
        error: `github_profile_${profileRes.status}`,
      };
    }
    const profile = (await profileRes.json()) as {
      login: string;
      name?: string;
      bio?: string;
      blog?: string;
      location?: string;
      public_repos?: number;
      html_url?: string;
    };

    const reposRes = await fetch(
      `https://api.github.com/users/${user}/repos?sort=updated&per_page=30`,
      { headers },
    );
    const reposJson = reposRes.ok ? ((await reposRes.json()) as Array<{
      name: string;
      html_url: string;
      description?: string;
      language?: string;
      stargazers_count?: number;
      topics?: string[];
      fork?: boolean;
    }>) : [];

    const skills = new Set<string>();
    const repos: ProjectSignal[] = [];
    for (const repo of reposJson.filter((r) => !r.fork).slice(0, 20)) {
      if (repo.language) skills.add(repo.language.toLowerCase());
      for (const topic of repo.topics ?? []) skills.add(topic.toLowerCase());
      const standout: string[] = [];
      if ((repo.stargazers_count ?? 0) >= 5) {
        standout.push(`${repo.stargazers_count} stars`);
      }
      repos.push({
        name: repo.name,
        url: repo.html_url,
        summary: clip(repo.description || `${repo.name} (${repo.language || "n/a"})`, 220),
        tech: unique([repo.language, ...(repo.topics ?? [])].filter(Boolean) as string[]),
        standout,
      });
    }

    return {
      login: profile.login,
      name: profile.name,
      bio: profile.bio,
      blog: profile.blog,
      location: profile.location,
      publicRepos: profile.public_repos,
      htmlUrl: profile.html_url,
      repos,
      skills: [...skills].slice(0, 30),
    };
  } catch (err) {
    return {
      repos: [],
      skills: [],
      error: err instanceof Error ? err.message : "github_fetch_failed",
    };
  }
}
