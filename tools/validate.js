#!/usr/bin/env node
// Validates every question file in ../questions. Run: node tools/validate.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const dir = path.join(__dirname, "..", "web", "questions");
const index = fs.readFileSync(path.join(__dirname, "..", "web", "index.html"), "utf8");
const bank = [];
const errors = [];
const err = (q, msg) => errors.push(`[${q && q.id || "?"}] ${msg}`);

const files = fs.readdirSync(dir).filter(f => f.endsWith(".js")).sort();
for (const f of files) {
  if (!index.includes(`questions/${f}`)) errors.push(`[${f}] not referenced by a <script src> tag in index.html`);
  const ctx = { PBQ: { add(list) { for (const q of list) { q.__file = f; bank.push(q); } } } };
  try { vm.runInNewContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx, { filename: f }); }
  catch (e) { errors.push(`[${f}] failed to load: ${e.message}`); }
}

const ids = new Set();
for (const q of bank) {
  for (const k of ["id", "domain", "title", "scenario", "task", "explain"]) if (q[k] === undefined || q[k] === "") err(q, `missing "${k}"`);
  if (ids.has(q.id)) err(q, "duplicate id"); ids.add(q.id);
  if (!/^[a-z0-9-]+$/.test(q.id || "")) err(q, "id must be lowercase letters, digits and hyphens");
  if (![1, 2, 3, 4, 5].includes(q.domain)) err(q, "domain must be 1-5");
  if (q.level !== undefined && !["easy","medium","hard"].includes(q.level)) err(q, 'level must be "easy", "medium" or "hard"');
  if (q.term !== undefined) {
    if (!q.term || typeof q.term.cmds !== "object" || !Object.keys(q.term.cmds).length) err(q, "term needs a non-empty cmds object");
    else for (const [k, v] of Object.entries(q.term.cmds)) if (typeof v !== "string") err(q, `term command "${k}" output must be a string`);
  }
  const type = q.type || "grid";
  if (type === "grid") {
    if (!Array.isArray(q.cols) || !Array.isArray(q.opts) || q.cols.length !== q.opts.length) { err(q, "cols and opts must be arrays of equal length"); continue; }
    (q.rows || []).forEach((r, ri) => {
      if (!r.l) err(q, `row ${ri} missing label "l"`);
      if (!r.w) err(q, `row ${ri} missing explanation "w"`);
      if (!Array.isArray(r.a) || r.a.length !== q.cols.length) return err(q, `row ${ri} must have ${q.cols.length} answer(s)`);
      r.a.forEach((a, ci) => {
        const opts = (q.rowOpts && q.rowOpts[ri]) || q.opts[ci];
        if (!opts) { if (typeof a !== "number") err(q, `row ${ri} col ${ci}: free-entry cells need a numeric answer`); }
        else if (!opts.includes(a)) err(q, `row ${ri} col ${ci}: answer "${a}" is not one of the options`);
      });
    });
    if (!q.rows || q.rows.length < 2) err(q, "grid needs at least 2 rows");
  } else if (type === "order") {
    if (!Array.isArray(q.items) || q.items.length < 3) err(q, "order needs at least 3 items (listed in the CORRECT order)");
    if (q.labels && q.labels.length !== q.items.length) err(q, "labels must match items length");
  } else if (type === "multi") {
    if (!Array.isArray(q.choices) || q.choices.length < 4) err(q, "multi needs at least 4 choices");
    else {
      const n = q.choices.filter(c => c.c).length;
      if (!n) err(q, "multi needs at least one correct choice");
      q.choices.forEach((c, i) => { if (!c.t || !c.w) err(q, `choice ${i} needs "t" and "w"`); });
      const m = /select the (\w+)/i.exec(q.task || "");
      const words = { one:1,two:2,three:3,four:4,five:5,six:6,seven:7 };
      if (m && words[m[1].toLowerCase()] && words[m[1].toLowerCase()] !== n) err(q, `task says ${m[1]} but ${n} choices are correct`);
    }
  } else if (type === "build" || type === "topo") {
    const ids = new Set();
    for (const n of [...(q.nodes || []), ...(q.slots || [])]) {
      if (!n.id) err(q, "diagram item missing id");
      if (ids.has(n.id)) err(q, `duplicate diagram id "${n.id}"`); ids.add(n.id);
      if (!(n.x >= 0 && n.x <= 100 && n.y >= 0 && n.y <= 100)) err(q, `"${n.id}": x and y must be percentages 0–100`);
    }
    for (const n of q.nodes || []) if (!n.label) err(q, `node "${n.id}" needs a label`);
    for (const l of q.links || []) if (!ids.has(l[0]) || !ids.has(l[1])) err(q, `link ${JSON.stringify(l)} refers to an unknown id`);
    if (type === "build") {
      if (!Array.isArray(q.devices) || q.devices.length < 3) err(q, "build needs a devices list (3+)");
      if (!Array.isArray(q.slots) || q.slots.length < 3) err(q, "build needs at least 3 slots");
      (q.slots || []).forEach(sl => {
        if (!(q.devices || []).includes(sl.a)) err(q, `slot "${sl.id}": answer "${sl.a}" isn't in devices`);
        if (!sl.hint) err(q, `slot "${sl.id}" needs a hint`); if (!sl.w) err(q, `slot "${sl.id}" needs an explanation "w"`);
      });
    } else {
      if (!Array.isArray(q.choices) || q.choices.length < 2) err(q, "topo needs choices (e.g. Clean/Infected/Origin)");
      const cl = (q.nodes || []).filter(n => n.a !== undefined);
      if (cl.length < 2) err(q, "topo needs at least 2 nodes to classify (with \"a\")");
      cl.forEach(n => { if (!(q.choices || []).includes(n.a)) err(q, `node "${n.id}": answer "${n.a}" isn't in choices`); if (!n.w) err(q, `node "${n.id}" needs an explanation "w"`);
        if (!n.views || !Object.keys(n.views).length) err(q, `node "${n.id}" needs views to inspect`); });
      (q.nodes || []).forEach(n => Object.entries(n.views || {}).forEach(([k, v]) => { if (typeof v !== "string") err(q, `node "${n.id}" view "${k}" must be text`); }));
    }
    if (q.rows) {
      if (!Array.isArray(q.cols) || !Array.isArray(q.opts) || q.cols.length !== q.opts.length) err(q, "follow-up rows need cols and opts of equal length");
      else q.rows.forEach((r, ri) => {
        if (!r.l || !r.w) err(q, `follow-up ${ri} needs "l" and "w"`);
        if (!Array.isArray(r.a) || r.a.length !== q.cols.length) return err(q, `follow-up ${ri} must have ${q.cols.length} answer(s)`);
        r.a.forEach((a, ci) => { const o = (q.rowOpts && q.rowOpts[ri]) || q.opts[ci]; if (!o) { if (typeof a !== "number") err(q, `follow-up ${ri}: free-entry needs a number`); } else if (!o.includes(a)) err(q, `follow-up ${ri}: "${a}" isn't an option`); });
      });
    }
  } else err(q, `unknown type "${type}"`);
}

const byDomain = [1, 2, 3, 4, 5].map(d => `D${d}: ${bank.filter(q => q.domain === d).length}`).join("  ");
console.log(`PBQ: ${bank.length} questions from ${files.length} files.  ${byDomain}`);

// ---- Multiple choice ----
const mdir = path.join(__dirname, "..", "web", "mcq");
const mc = [];
const mfiles = fs.existsSync(mdir) ? fs.readdirSync(mdir).filter(f => f.endsWith(".js")).sort() : [];
for (const f of mfiles) {
  if (!index.includes(`mcq/${f}`)) errors.push(`[${f}] not referenced by a <script src> tag in index.html`);
  const ctx = { PBQ: { addMC(domain, list) { for (const q of list) mc.push(Object.assign({ domain, __file: f }, q)); } } };
  try { vm.runInNewContext(fs.readFileSync(path.join(mdir, f), "utf8"), ctx, { filename: f }); }
  catch (e) { errors.push(`[${f}] failed to load: ${e.message}`); }
}
const mids = new Set(), texts = new Set();
for (const q of mc) {
  if (!q.id || !/^[a-z0-9-]+$/.test(q.id)) err(q, "MC id must be lowercase letters, digits and hyphens");
  if (mids.has(q.id) || ids.has(q.id)) err(q, "duplicate id"); mids.add(q.id);
  if (![1, 2, 3, 4, 5].includes(q.domain)) err(q, "domain must be 1-5");
  if (!q.q || !q.e) err(q, 'needs question "q" and explanation "e"');
  if (q.level !== undefined && !["easy","medium","hard"].includes(q.level)) err(q, 'level must be "easy", "medium" or "hard"');
  if (texts.has(q.q)) err(q, "duplicate question text"); texts.add(q.q);
  if (!Array.isArray(q.o) || q.o.length < 3) { err(q, "needs at least 3 options in o"); continue; }
  if (new Set(q.o).size !== q.o.length) err(q, "duplicate options");
  const ans = Array.isArray(q.a) ? q.a : [q.a];
  if (!ans.length || ans.some(i => !Number.isInteger(i) || i < 0 || i >= q.o.length)) err(q, "answer index out of range");
  if (Array.isArray(q.a)) {
    const m = /choose (\w+)/i.exec(q.q); const words = { two:2, three:3, four:4 };
    if (!m || words[m[1].toLowerCase()] !== q.a.length) err(q, `multi-answer question must say "(Choose ${q.a.length === 2 ? "two" : q.a.length}.)" in its text`);
  }
  if (q.o.some(o => /all of the above|none of the above/i.test(o))) err(q, "avoid 'all/none of the above' — options are shuffled");
  if (q.w !== undefined && (!Array.isArray(q.w) || q.w.length !== q.o.length)) err(q, '"w" (why each option is wrong) must be an array the same length as "o" — use "" for the correct answer');
}
// ---- Meta: objective tags and per-option explanations ----
const OBJ = ["1.1","1.2","1.3","1.4","2.1","2.2","2.3","2.4","2.5","3.1","3.2","3.3","3.4","4.1","4.2","4.3","4.4","4.5","4.6","4.7","4.8","4.9","5.1","5.2","5.3","5.4","5.5","5.6"];
const metaDir = path.join(__dirname, "..", "web", "meta"), objMap = {}, whyMap = {}, varMap = {};
if (fs.existsSync(metaDir)) for (const f of fs.readdirSync(metaDir).filter(f => f.endsWith(".js")).sort()) {
  if (!index.includes(`meta/${f}`)) errors.push(`[${f}] not referenced by a <script src> tag in index.html`);
  try { vm.runInNewContext(fs.readFileSync(path.join(metaDir, f), "utf8"), { PBQ: { addObjectives: m => Object.assign(objMap, m), addWhy: m => Object.assign(whyMap, m), addVariants: m => Object.assign(varMap, m) } }, { filename: f }); }
  catch (e) { errors.push(`[${f}] failed to load: ${e.message}`); }
}
const allQ = new Map([...bank, ...mc].map(q => [q.id, q]));
for (const [id, o] of Object.entries(objMap)) {
  const q = allQ.get(id);
  if (!q) { errors.push(`[meta/objectives] unknown question id "${id}"`); continue; }
  if (!OBJ.includes(o)) err(q, `objective "${o}" isn't an SY0-701 objective`);
  else if (+o[0] !== q.domain) err(q, `objective ${o} is outside the question's domain ${q.domain}`);
}
for (const q of allQ.values()) if (q.obj !== undefined) {   // objective written directly on a question
  if (!OBJ.includes(q.obj)) err(q, `objective "${q.obj}" isn't an SY0-701 objective`);
  else if (+q.obj[0] !== q.domain) err(q, `objective ${q.obj} is outside the question's domain ${q.domain}`);
  if (objMap[q.id] && objMap[q.id] !== q.obj) err(q, `objective ${q.obj} conflicts with meta/objectives (${objMap[q.id]})`);
}
for (const q of mc) if (Array.isArray(q.w) && Array.isArray(q.o) && q.w.length === q.o.length) {   // inline why-lists
  const ans = Array.isArray(q.a) ? q.a : [q.a];
  q.w.forEach((t, i) => { if (ans.includes(i) && t) err(q, `w[${i}] is a correct answer and should be ""`); if (!ans.includes(i) && !t) err(q, `w[${i}] (a wrong option) is empty`); });
}
const untagged = [...allQ.keys()].filter(id => !objMap[id] && !allQ.get(id).obj);
if (untagged.length) errors.push(`[meta/objectives] ${untagged.length} question(s) have no objective: ${untagged.slice(0, 10).join(", ")}${untagged.length > 10 ? "…" : ""}`);
for (const [id, w] of Object.entries(whyMap)) {
  const q = mc.find(x => x.id === id);
  if (!q) { errors.push(`[meta/why] unknown multiple-choice id "${id}"`); continue; }
  const ans = Array.isArray(q.a) ? q.a : [q.a];
  if (!Array.isArray(w) || w.length !== q.o.length) { err(q, `why list must have ${q.o.length} entries`); continue; }
  w.forEach((t, i) => { if (ans.includes(i) && t) err(q, `why entry ${i} is a correct answer and should be ""`); if (!ans.includes(i) && !t) err(q, `why entry ${i} (a wrong option) is empty`); });
}
console.log(`Meta: ${Object.keys(objMap).length} objective tags, ${Object.keys(whyMap).length} questions with per-option explanations`);

// ---- Learn pages: one per objective ----
const learnDir = path.join(__dirname, "..", "web", "learn"), learn = {};
if (fs.existsSync(learnDir)) for (const f of fs.readdirSync(learnDir).filter(f => f.endsWith(".js")).sort()) {
  if (!index.includes(`learn/${f}`)) errors.push(`[${f}] not referenced by a <script src> tag in index.html`);
  try { vm.runInNewContext(fs.readFileSync(path.join(learnDir, f), "utf8"), { PBQ: { addLearn: list => list.forEach(x => { if (learn[x.id]) errors.push(`[learn ${x.id}] defined twice`); learn[x.id] = x; }) } }, { filename: f }); }
  catch (e) { errors.push(`[${f}] failed to load: ${e.message}`); }
}
for (const k of OBJ) {
  const x = learn[k];
  if (!x) { errors.push(`[learn] no page for objective ${k}`); continue; }
  if (!x.summary) errors.push(`[learn ${k}] missing summary`);
  if (!Array.isArray(x.concepts) || x.concepts.length < 4 || x.concepts.some(c => !Array.isArray(c) || c.length !== 2 || !c[0] || !c[1])) errors.push(`[learn ${k}] needs 4+ concepts as [term, meaning]`);
  if (!Array.isArray(x.traps) || x.traps.length < 2) errors.push(`[learn ${k}] needs 2+ traps`);
  if (!Array.isArray(x.tips) || !x.tips.length) errors.push(`[learn ${k}] needs at least one tip`);
}
for (const k of Object.keys(learn)) if (!OBJ.includes(k)) errors.push(`[learn] "${k}" isn't an SY0-701 objective`);
console.log(`Learn: ${Object.keys(learn).length} objective pages`);

const mcDom = [1, 2, 3, 4, 5].map(d => `D${d}: ${mc.filter(q => q.domain === d).length}`).join("  ");
const lv = list => ["easy","medium","hard"].map(l => `${l}: ${list.filter(q => (q.level||"medium") === l).length}`).join(", ");
console.log(`Levels — PBQ ${lv(bank)} | MC ${lv(mc)}`);
console.log(`MC:  ${mc.length} questions from ${mfiles.length} files.  ${mcDom}`);
// ---- Reference data (acronyms + ports) ----
const rdir = path.join(__dirname, "..", "web", "ref");
const acr = [], ports = [];
const rfiles = fs.existsSync(rdir) ? fs.readdirSync(rdir).filter(f => f.endsWith(".js")).sort() : [];
for (const f of rfiles) {
  if (!index.includes(`ref/${f}`)) errors.push(`[${f}] not referenced by a <script src> tag in index.html`);
  const ctx = { PBQ: { addAcronyms(l) { acr.push(...l); }, addPorts(l) { ports.push(...l); } } };
  try { vm.runInNewContext(fs.readFileSync(path.join(rdir, f), "utf8"), ctx, { filename: f }); }
  catch (e) { errors.push(`[${f}] failed to load: ${e.message}`); }
}
const CATS = ["Crypto","Identity","Network","Wireless","Threats","Ops","Cloud","Hardware","Resilience","GRC","Dev"];
const seenA = new Set();
for (const x of acr) {
  if (!x.a || !x.f || !x.d || !x.c) errors.push(`[acronym ${x.a || "?"}] needs a, f, c and d`);
  if (seenA.has(x.a)) errors.push(`[acronym ${x.a}] duplicate — disambiguate like "MAC (access)"`); seenA.add(x.a);
  if (x.c && !CATS.includes(x.c)) errors.push(`[acronym ${x.a}] unknown category "${x.c}" (use one of ${CATS.join(", ")})`);
}
const seenP = new Set();
for (const x of ports) {
  if (!x.p || !x.pr || !x.s || !x.d || !x.sec) errors.push(`[port ${x.p || "?"}] needs p, pr, s, d and sec`);
  if (seenP.has(x.p)) errors.push(`[port ${x.p}] duplicate`); seenP.add(x.p);
}
// ---- Reworded versions (meta/variants.js) ----
let nVar = 0;
for (const [id, list] of Object.entries(varMap)) {
  const q = mc.find(x => x.id === id);
  if (!q) { errors.push(`[meta/variants] unknown multiple-choice id "${id}"`); continue; }
  if (!Array.isArray(list) || !list.length) { errors.push(`[meta/variants ${id}] needs a list of versions`); continue; }
  list.forEach((v, i) => {
    nVar++;
    const tag = `[meta/variants ${id} #${i + 1}]`;
    if (!v || typeof v.q !== "string" || v.q.trim().length < 15) errors.push(`${tag} needs a question stem "q"`);
    if (v.q && v.q.trim() === q.q.trim()) errors.push(`${tag} is identical to the original`);
    if (v.o !== undefined) {
      if (!Array.isArray(v.o) || v.o.length < 2) errors.push(`${tag} "o" must list the options`);
      if (v.a === undefined || v.e === undefined) errors.push(`${tag} a version with its own options also needs "a" and "e"`);
      const ok = Array.isArray(v.a) ? v.a.every(k => k >= 0 && k < v.o.length) : v.a >= 0 && v.a < (v.o || []).length;
      if (!ok) errors.push(`${tag} answer index out of range`);
      if ((v.o || []).some(o => /all of the above|none of the above/i.test(o))) errors.push(`${tag} options are shuffled, so don't use "all/none of the above"`);
    } else if (v.a !== undefined || v.e !== undefined) errors.push(`${tag} only give "a"/"e" together with new options "o"`);
    if (/\(choose (two|three)\.\)/i.test(v.q || "") !== /\(choose (two|three)\.\)/i.test(q.q)) errors.push(`${tag} "(Choose N.)" must match the original`);
  });
}
if (nVar) console.log(`Versions: ${nVar} reworded versions for ${Object.keys(varMap).length} questions`);
// ---- Study mode: look-alike pairs must name real acronyms ----
const contrastFile = path.join(__dirname, "..", "web", "study", "contrasts.js");
if (fs.existsSync(contrastFile)) {
  if (!index.includes("study/contrasts.js")) errors.push("[study/contrasts.js] not referenced by a <script src> tag in index.html");
  const ctx = { window: {} };
  try { vm.runInNewContext(fs.readFileSync(contrastFile, "utf8"), ctx, { filename: "contrasts.js" }); }
  catch (e) { errors.push(`[study/contrasts.js] failed to load: ${e.message}`); }
  for (const p of ctx.window.STUDY_CONTRASTS || []) {
    if (!Array.isArray(p) || p.length !== 3 || !p[2]) { errors.push(`[study pair ${JSON.stringify(p)}] needs [acronymA, acronymB, difference]`); continue; }
    for (const a of p.slice(0, 2)) if (!seenA.has(a)) errors.push(`[study pair ${p[0]}/${p[1]}] "${a}" is not in the acronym list`);
  }
  console.log(`Study: ${(ctx.window.STUDY_CONTRASTS || []).length} look-alike pairs`);
}
// ---- Crash course ----
const cdir = path.join(__dirname, "..", "web", "crash");
const crash = [];
const cfiles = fs.existsSync(cdir) ? fs.readdirSync(cdir).filter(f => f.endsWith(".js")).sort() : [];
for (const f of cfiles) {
  if (!index.includes(`crash/${f}`)) errors.push(`[${f}] not referenced by a <script src> tag in index.html`);
  const ctx = { PBQ: { addCrash(l) { crash.push(...l); } } };
  try { vm.runInNewContext(fs.readFileSync(path.join(cdir, f), "utf8"), ctx, { filename: f }); }
  catch (e) { errors.push(`[${f}] failed to load: ${e.message}`); }
}
const JUMPS = ["mcq-hard","mcq-missed","mcq-d1","mcq-d2","mcq-d3","mcq-d4","mcq-d5","pbq-hard","exam","exam-hard","ref-acr-cards","ref-port-cards","ref-ports","ref-acr-quiz"];
const cids = new Set();
for (const s of crash) {
  if (!s.id || !s.title || !s.group || !s.html) errors.push(`[crash ${s.id || "?"}] needs id, group, title, html`);
  if (cids.has(s.id)) errors.push(`[crash ${s.id}] duplicate id`); cids.add(s.id);
  for (const m of (s.html || "").matchAll(/data-cc="([^"]+)"/g)) if (!JUMPS.includes(m[1])) errors.push(`[crash ${s.id}] unknown jump "${m[1]}"`);
}
console.log(`Crash course: ${crash.length} sections`);
console.log(`Ref: ${acr.length} acronyms (${acr.filter(x => x.k).length} high-yield), ${ports.length} ports`);

if (errors.length) { console.error(`\n${errors.length} problem(s):\n` + errors.map(e => "  - " + e).join("\n")); process.exit(1); }
console.log("All questions valid.");
