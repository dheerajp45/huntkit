const api = (path, opts) => fetch(path, opts).then(async (r) => {
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || r.statusText);
  return data;
});

const els = {
  research: document.getElementById("research"),
  assessment: document.getElementById("assessment"),
  linkedin: document.getElementById("linkedin"),
  github: document.getElementById("github"),
  files: document.getElementById("files"),
  upload: document.getElementById("upload"),
  scan: document.getElementById("scan"),
  status: document.getElementById("status"),
  inbox: document.getElementById("inbox"),
  profile: document.getElementById("profile"),
  matches: document.getElementById("matches"),
  drafts: document.getElementById("drafts"),
  queries: document.getElementById("queries"),
};

function setStatus(msg) {
  els.status.textContent = msg || "";
}

async function refreshInbox() {
  const data = await api("/api/inbox");
  els.inbox.innerHTML = "";
  for (const item of data.items) {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = `${item.type === "dir" ? "📁" : "📄"} ${item.name}`;
    els.inbox.appendChild(chip);
  }
}

function renderResult(result) {
  const p = result.profile;
  els.assessment.textContent = JSON.stringify({ assessment: result.candidateAssessment, warnings: result.warnings }, null, 2);
  els.profile.textContent = JSON.stringify(
    {
      name: p.name,
      headline: p.headline,
      skills: p.skills?.slice(0, 15),
      projects: p.projects?.slice(0, 8),
      standoutHooks: p.standoutHooks,
      links: p.links,
      gaps: p.gaps,
    },
    null,
    2,
  );

  els.matches.innerHTML = "";
  for (const m of result.matches || []) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <h3>${escapeHtml(m.company)}</h3>
      <div class="meta">${escapeHtml(m.assessment?.verdict || "research-needed")} / Hiring ${escapeHtml(m.assessment?.hiringStatus || "unknown")} / ${escapeHtml(m.source)}</div>
      <div>${escapeHtml(m.oneLiner || "")}</div>
      <p>${escapeHtml(m.assessment?.nextStep || "Verify this lead with your harness.")}</p>
      <pre>${escapeHtml(JSON.stringify(m.assessment || {}, null, 2))}</pre>
      <pre>${escapeHtml(JSON.stringify(m.research || {}, null, 2))}</pre>
      <ul>${(m.whyFit || []).map((w) => `<li>${escapeHtml(w)}</li>`).join("")}</ul>
    `;
    els.matches.appendChild(card);
  }

  els.drafts.innerHTML = "";
  for (const d of result.drafts || []) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <h3>${escapeHtml(d.company)}</h3>
      <p>${d.outreachType === "application" ? "Application draft" : "Speculative outreach — no verified vacancy"}. Review claims before sending.</p>
      <div class="meta">A: ${escapeHtml(d.subjectA)} · B: ${escapeHtml(d.subjectB)}</div>
      <pre>${escapeHtml(d.body)}</pre>
    `;
    els.drafts.appendChild(card);
  }

  els.queries.innerHTML = "";
  for (const q of result.discoveryQueries || []) {
    const li = document.createElement("li");
    li.textContent = `${q.query} — ${q.why}`;
    els.queries.appendChild(li);
  }
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

els.upload.addEventListener("click", async () => {
  const list = els.files.files;
  if (!list?.length) {
    setStatus("Choose files first.");
    return;
  }
  const body = new FormData();
  for (const f of list) body.append("files", f);
  els.upload.disabled = true;
  setStatus("Uploading…");
  try {
    const res = await api("/api/upload", { method: "POST", body });
    setStatus(`Saved: ${res.saved.join(", ")}`);
    await refreshInbox();
  } catch (err) {
    setStatus(err.message);
  } finally {
    els.upload.disabled = false;
  }
});

els.scan.addEventListener("click", async () => {
  els.scan.disabled = true;
  setStatus("Scanning inbox, GitHub, and matching…");
  try {
    const result = await api("/api/scan", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        researchFile: els.research.value.trim() || undefined,
        linkedinUrl: els.linkedin.value.trim() || undefined,
        githubUrl: els.github.value.trim() || undefined,
      }),
    });
    renderResult(result);
    setStatus("Done. Also wrote files under out/ (profile, matches, Word draft).");
    await refreshInbox();
  } catch (err) {
    setStatus(err.message);
  } finally {
    els.scan.disabled = false;
  }
});

refreshInbox().catch(() => setStatus("Start the API with npm start"));
api("/api/last")
  .then((data) => {
    if (data.profile) {
      renderResult({
        candidateAssessment: data.candidateAssessment,
        warnings: data.warnings,
        profile: data.profile,
        matches: data.matches || [],
        drafts: data.drafts || [],
        discoveryQueries: data.discoveryQueries || [],
      });
    }
  })
  .catch(() => {});
