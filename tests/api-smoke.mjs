import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";

const child = spawn(process.execPath, ["--import", "tsx", "src/server.ts"], {
  env: { ...process.env, PORT: "18787" }, stdio: ["ignore", "pipe", "pipe"],
});
try {
  await Promise.race([
    once(child.stdout, "data"),
    once(child, "exit").then(() => { throw new Error("Server exited before startup"); }),
    new Promise((_, reject) => { const timer = setTimeout(() => reject(new Error("Server startup timed out")), 10000); timer.unref(); }),
  ]);
  const base = "http://127.0.0.1:18787";
  const get = path => fetch(base + path, { signal: AbortSignal.timeout(5000) });
  assert.equal((await (await get("/api/health")).json()).ok, true);
  const html = await (await get("/")).text();
  assert.ok(html.includes('id="research"'));
  assert.ok(html.includes('id="assessment"'));
  const res = await fetch(base + "/api/scan", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ researchFile: "tests/fixtures/empty-research.json", writeOutputs: false }),
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(res.status, 200);
  const result = await res.json();
  assert.deepEqual(result.matches, []);
  assert.deepEqual(result.drafts, []);
  assert.ok(result.candidateAssessment.summary);
  assert.ok(result.warnings.length);
  console.log("API smoke test passed, including research import and candidate assessment.");
} finally {
  child.kill();
}
