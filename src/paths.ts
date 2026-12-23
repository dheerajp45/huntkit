import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, "..");
export const INBOX = path.join(ROOT, "inbox");
export const OUT = path.join(ROOT, "out");
export const PROFILE_DIR = path.join(ROOT, "profile");
export const INTAKE = path.join(PROFILE_DIR, "intake.json");

export function outFile(name: string): string {
  return path.join(OUT, name);
}
