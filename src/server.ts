import cors from "cors";
import express from "express";
import multer from "multer";
import fs from "node:fs/promises";
import path from "node:path";
import { INBOX, OUT, ROOT } from "./paths.js";
import { ensureDir } from "./util/fs.js";
import { runPipeline } from "./pipeline.js";
import { patchLatexResume } from "./resume/suggestAndEdit.js";

const app = express();
const port = Number(process.env.PORT || 8787);

await ensureDir(INBOX);
await ensureDir(OUT);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, INBOX),
    filename: (_req, file, cb) => cb(null, file.originalname),
  }),
});

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/out", express.static(OUT));
app.use(express.static(path.join(ROOT, "web")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, inbox: INBOX, out: OUT });
});

app.get("/api/inbox", async (_req, res) => {
  const entries = await fs.readdir(INBOX, { withFileTypes: true });
  res.json({
    items: entries
      .filter((e) => e.name !== ".gitkeep" && e.name !== "README.md")
      .map((e) => ({
        name: e.name,
        type: e.isDirectory() ? "dir" : "file",
      })),
  });
});

app.post("/api/upload", upload.array("files", 40), (req, res) => {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  res.json({
    ok: true,
    saved: files.map((f) => f.originalname),
  });
});

app.post("/api/scan", async (req, res) => {
  try {
    const result = await runPipeline({
      researchFile: req.body?.researchFile,
      linkedinUrl: req.body?.linkedinUrl,
      githubUrl: req.body?.githubUrl,
      extraProjectPaths: req.body?.projectPaths,
      writeOutputs: req.body?.writeOutputs !== false,
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "scan_failed",
    });
  }
});

app.post("/api/patch-tex", async (req, res) => {
  try {
    const file = req.body?.file as string | undefined;
    if (!file) {
      res.status(400).json({ error: "file required" });
      return;
    }
    const abs = path.isAbsolute(file) ? file : path.join(ROOT, file);
    const result = await runPipeline({ writeOutputs: true });
    const out = await patchLatexResume(abs, result.profile);
    res.json({ patched: out });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "patch_failed",
    });
  }
});

app.get("/api/last", async (_req, res) => {
  try {
    const read = async (name: string) => {
      const p = path.join(OUT, name);
      return JSON.parse(await fs.readFile(p, "utf8"));
    };
    res.json({
      ...(await read("assessment.json").catch(() => ({}))),
      profile: await read("profile.json").catch(() => null),
      matches: await read("matches.json").catch(() => null),
      drafts: await read("cold-emails.json").catch(() => null),
      discoveryQueries: await read("discovery-queries.json").catch(() => null),
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "read_failed",
    });
  }
});

app.listen(port, () => {
  console.log(`huntkit UI API on http://127.0.0.1:${port}`);
  console.log(`inbox: ${INBOX}`);
  console.log(`out:   ${OUT}`);
});
