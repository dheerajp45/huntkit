import fs from "node:fs/promises";
import path from "node:path";

export async function ensureDir(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

export async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

export async function walkFiles(
  root: string,
  options: { maxFiles?: number; ignoreDirNames?: Set<string> } = {},
): Promise<string[]> {
  const maxFiles = options.maxFiles ?? 4000;
  const ignore = options.ignoreDirNames ?? new Set([
    "node_modules",
    ".git",
    "dist",
    "build",
    ".next",
    "coverage",
    ".turbo",
    "vendor",
    "__pycache__",
    ".venv",
    "venv",
    "target",
    ".idea",
    ".vscode",
  ]);

  const out: string[] = [];

  async function walk(dir: string): Promise<void> {
    if (out.length >= maxFiles) return;
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (out.length >= maxFiles) return;
      if (entry.name.startsWith(".") && entry.name !== ".env.example") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (ignore.has(entry.name)) continue;
        await walk(full);
      } else if (entry.isFile()) {
        out.push(full);
      }
    }
  }

  await walk(root);
  return out;
}

export function extOf(filePath: string): string {
  return path.extname(filePath).toLowerCase();
}

export async function readTextLimited(
  filePath: string,
  maxBytes = 200_000,
): Promise<string> {
  const buf = await fs.readFile(filePath);
  const slice = buf.subarray(0, maxBytes);
  return slice.toString("utf8");
}
