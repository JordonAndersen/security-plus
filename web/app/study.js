// Study: daily spaced-repetition sessions (self-contained feature).
// Engine: app/study-engine.js (+ vendor/ts-fsrs.min.js). Look-alike pairs: study/contrasts.js.
// Reworded question versions: meta/variants.js.
// Synced through app/cloud.js like other progress: study-cards, study-prefs, study-day, study-notes, study-cal, study-boost, study-flags
// (cards, notes and the calendar merge entry by entry, so two devices can't overwrite each other).
// Every answer is also queued for the append-only study_reviews table.
// Admin-only while it's being tried out (always visible when the app runs without Supabase).
window.STUDY = (() => {
  const E = window.STUDY_ENGINE;
  const $ = s => document.querySelector(s);
  const h = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LOGQ = "sp:__studyq", HIST = "sp:__studyhist";       // upload queue; local review history (for tuning)
  const jget = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const C = () => window.CLOUD;
  const BUDGETS = [10, 15, 20, 30];
  const CONF = { sure: "Sure", unsure: "Unsure", guess: "Guess" };
  const TAGS = {
    gap: "Didn't know it", mixup: "Mixed it up with something else",
    qualifier: "Misread the question (BEST / FIRST / NOT…)", overthought: "Overthought it / changed my answer"
  };
  const QUALIFIER = /\b(BEST|FIRST|MOST|LEAST|NOT|PRIMARY|NEXT|MAIN)\b/;

  let ITEMS = null, BY = {}, CON = {};
  let S = null;                         // current session
  let flushTimer = null, lastErr = "", tuneMsg = "";

  function load() {
    if (ITEMS) return;
    ITEMS = E.buildItems(window.PBQ);
    BY = Object.fromEntries(ITEMS.map(i => [i.id, i]));
    CON = E.contrastIndex(window.STUDY_CONTRASTS || [], ITEMS);
  }
  // Stored cards can include undo tombstones (see STUDY_ENGINE.undoRecord); screens only ever see live cards.
  const rawCards = () => store.get("study-cards", {});
  const cards = () => E.liveCards(rawCards());
  const saveCards = c => store.set("study-cards", E.withTombstones(c, rawCards()));
  const prefs = () => Object.assign({ budget: 20 }, store.get("study-prefs", {}));
  const savePrefs = p => store.set("study-prefs", p);
  const notes = () => store.get("study-notes", {});
  // Follow-ups queued by error tags and confident misses: { cardId: { why, nb, at } }. Dropped once the card is answered, or after 7 days.
  const boosts = () => store.get("study-boost", {});
  // Cards flagged as wrong or confusing (see STUDY_ENGINE.setFlag). Held out of sessions until unflagged.
  const flags = () => store.get("study-flags", {});
  const flagged = () => E.flaggedIds(flags());
  const examDate = () => (store.get("exam-date", "") || "").slice(0, 10) || null;
  const today = () => DAILY.today();
  // New cards introduced today (so a second session doesn't restart the new-material cap).
  function newToday() { const d = store.get("study-day", {}); return d.date === today() ? d.n || 0 : 0; }
  function bumpNew() { const n = newToday() + 1; store.set("study-day", { date: today(), n }); }

  function context(now = new Date()) {
    const days = E.daysUntil(examDate(), now), p = Object.assign({}, E.plan(days));
    const w = prefs().w; if (Array.isArray(w)) p.w = w;
    return { days, p, cap: days != null && days >= 2 ? E.capDate(examDate()) : null };
  }
  function build(extraNew = 0, now = new Date()) {
    load();
    const { p, cap } = context(now);
    const pp = Object.assign({}, p, { newCap: Math.max(0, p.newCap - newToday()) });
    const fl = flagged();
    return E.buildQueue({ items: fl.size ? ITEMS.filter(i => !fl.has(i.id)) : ITEMS, cards: cards(), now, plan: pp, budgetSec: prefs().budget * 60, cap, boosts: boosts(),
                          hist: { mc: store.get("mcq-stats", {}), pbq: store.get("pbq-status", {}) }, contrasts: CON, extraNew });
  }

  // ---------------- visibility ----------------
  const visible = () => { const c = C(); return !c || !c.configured() || c.isAdmin(); };
  function refreshTab() {
    document.querySelectorAll('[data-tab="study"]').forEach(b => { b.hidden = !visible(); });
    if (window.TAB_NOW === "study" && !visible()) setTab("account");
    if (window.__pendingTab === "study" && visible()) { window.__pendingTab = null; setTab("study"); }
  }

  // ---------------- home ----------------
  function home() {
    load(); finalize();
    if (S) S.cur = null;
    try { history.replaceState(null, "", "#study"); } catch (e) {}
    const now = new Date(), { days, p, cap } = context(now), q = build(0, now), c = cards(), pr = prefs();
    const started = ITEMS.filter(i => c[i.id]);
    const count = k => ITEMS.filter(i => i.kind === k);
    $("#score").textContent = `Study · ${started.length} / ${ITEMS.length} started`;
    const dateLine = days == null
      ? `<div class="st-date"><span>No exam date set.</span> <input type="date" id="st-date" aria-label="Exam date"> <button class="btn sm" data-st="date">Save</button></div>`
      : days < 0 ? `<div class="st-date">Your exam date (${h(examDate())}) has passed. <input type="date" id="st-date" aria-label="New exam date"> <button class="btn sm" data-st="date">Set a new date</button></div>`
      : `<div class="st-big">${days === 0 ? "Exam day" : `Exam in <b>${days}</b> day${days === 1 ? "" : "s"}`} <span class="muted">${h(E.fmtDate(new Date(examDate() + "T12:00:00")))}</span>
         <button class="linkbtn st-chg" data-st="chgdate">Change</button></div>
         <div class="st-date" id="st-datebox" hidden><input type="date" id="st-date" value="${h(examDate())}" aria-label="Exam date"> <button class="btn sm" data-st="date">Save</button></div>`;
    const facts = [`Target recall ${Math.round(p.retention * 100)}%`];
    if (p.newUntil != null && p.newUntil >= 0) { const d = new Date(now); d.setDate(d.getDate() + p.newUntil); facts.push(`New material until ${E.fmtDate(d)}`); }
    if (cap) facts.push(`All reviews land by ${E.fmtDate(cap)}`);
    if (Array.isArray(pr.w)) facts.push("Tuned to your history");
    if (p.newShare && p.allowNew) facts.push("Extra acronyms and PBQ steps in new material");
    const rec = E.domainRecall(ITEMS, c, now, p);
    const bars = [1, 2, 3, 4, 5].map(d => { const r = rec[d], v = r.recall;
      return `<div class="st-dom"><span class="nm">${h(DOMAINS[d])}<span class="muted"> · ${r.started}/${r.total} started</span></span>
        <span class="bar"><i class="${v == null ? "" : v >= 0.85 ? "" : v >= 0.7 ? "mid" : "low"}" style="width:${v == null ? 0 : Math.round(v * 100)}%"></i></span>
        <span class="stat">${v == null ? "—" : Math.round(v * 100) + "%"}</span></div>`; }).join("");
    const resume = S && S.i < S.queue.length;
    const pend = C() && C().configured() ? jget(LOGQ, []).length : 0;   // local-only mode keeps the log in this browser
    const kinds = [["acronym", "Acronyms"], ["port", "Ports"], ["mc", "Multiple-choice concepts"], ["pbqrow", "PBQ steps"], ["pbq", "Ordering / select-all PBQs"]]
      .map(([k, label]) => `${label} ${started.filter(i => i.kind === k).length}/${count(k).length}`).join(" · ");
    $("#main").innerHTML = `
      <h2>Daily study</h2>
      <p class="muted" style="margin-top:-8px">Spaced review that plans around your exam date. Answer first, say how sure you are, then see the explanation.</p>
      <div class="card st-phase">
        <div class="overline">${h(p.label)} phase</div>
        ${dateLine}
        <p class="st-note">${h(p.note)}</p>
        <div class="st-facts">${facts.map(f => `<span class="chip">${h(f)}</span>`).join("")}</div>
      </div>
      <div class="card st-today">
        <h3>Today</h3>
        ${p.cardLimit === 0 ? `<p>Nothing to study today. Good luck!</p>` : `
        <div class="st-nums">
          <div><b>${q.queue.length - q.newCount}</b><span>due</span></div>
          <div><b>${q.newCount}</b><span>new</span></div>
          <div><b>~${q.estMin}</b><span>min</span></div>
        </div>
        ${q.boosted ? `<p class="muted">Includes ${q.boosted} follow-up${q.boosted === 1 ? "" : "s"} from your last answers (confident misses and your “What happened?” tags).</p>` : ""}
        ${q.backlog ? `<p class="muted">${q.backlog} more due card${q.backlog === 1 ? "" : "s"} didn't fit in today's time. They come first next session.</p>` : ""}
        ${!p.allowNew && p.phase !== "maintenance" ? `<p class="muted">No new material in this phase.</p>` : newToday() && p.allowNew ? `<p class="muted">${newToday()} new card${newToday() === 1 ? "" : "s"} already introduced today.</p>` : ""}
        <div class="actions">
          ${resume ? `<button class="btn primary" data-st="resume">Resume (${S.queue.length - S.i} left)</button>` : ""}
          <button class="btn ${resume ? "" : "primary"}" data-st="start" ${q.queue.length ? "" : "disabled"}>${resume ? "Start over" : "Start session"}</button>
          <label class="st-budget">Card time <select id="st-budget">${BUDGETS.map(b => `<option value="${b}" ${b === pr.budget ? "selected" : ""}>${b} min</option>`).join("")}</select></label>
          <button class="btn" data-st="pbq" style="margin-left:auto">10-minute PBQ</button>
        </div>
        ${q.queue.length ? "" : `<p class="muted">Nothing due right now. Do a PBQ, or come back tomorrow.</p>`}`}
      </div>
      <div class="card">
        <h3>Predicted recall by domain</h3>
        <p class="muted" style="margin-top:-6px">How likely you are to recall the multiple-choice and PBQ cards you've started, today. A guide for where to look, not an exam score.</p>
        <div class="st-doms">${bars}</div>
        <p class="muted">${kinds}${pend ? ` · ${pend} review${pend === 1 ? "" : "s"} waiting to upload` : ""}${lastErr ? ` · <span class="st-err">Upload problem: ${h(lastErr)}</span>` : ""}</p>
      </div>
      ${flagCard()}
      ${calHistory()}
      ${tuneCard()}
      <details class="card st-how"><summary><b>How this works</b></summary>
        <ul>
          <li><b>Answer before you see anything.</b> Explanations appear only after you commit.</li>
          <li><b>Rate your confidence.</b> A correct guess still comes back soon. A wrong answer you were sure about gets flagged so you look at it closely. Picked the wrong button? Change it on the answer screen, or use <b>Undo</b> on the next card.</li>
          <li><b>Spacing.</b> Each card returns just before you'd likely forget it (FSRS). With an exam date set, nothing is scheduled after the day before the exam.</li>
          <li><b>Mixing.</b> Topics are mixed on purpose, and look-alike acronyms (RTO/RPO, SIEM/SOAR…) appear back to back.</li>
          <li><b>PBQs in small steps.</b> Each row of a matching/classification PBQ is its own card. Full PBQs (including terminal and diagram ones) are scheduled too: the 10-minute PBQ button picks the one that's due, and finishing a PBQ on its tab counts.</li>
          <li><b>Concepts.</b> Questions in the same objective with the same answer (for example two CASB questions) share one schedule, and each review shows the next one. Remembering the idea counts, whichever question asks it.</li>
          <li><b>Your “What happened?” tags change what comes back.</b> <i>Mixed it up</i> brings back the look-alike and the acronyms you confused. <i>Misread the question</i> brings two more BEST/FIRST-style questions from that objective. <i>Didn't know it</i> brings the acronym behind the answer (or the next row of that PBQ). <i>Overthought it</i> counts as “hard” rather than “missed”. A confident miss comes back the next day.</li>
          <li><b>Reworded versions.</b> Some questions come back with a different stem, so you recall the idea, not the wording.</li>
          <li><b>Your own words.</b> After a miss you can write a one-line note; it's shown the next time that card comes up.</li>
          <li><b>New material</b> is shared out by exam domain weight: about a quarter acronyms, some ports and PBQ steps, the rest multiple choice. In the Sprint phase the mix leans harder on acronyms (about a third) and PBQ steps (a quarter) until new material stops 7 days out. Questions you missed in other modes come first.</li>
          <li><b>Flag a bad card.</b> Tap ⚑ on any card that's wrong, unclear or broken. It's held out of your sessions and listed on this page, where you can copy the list or unflag it. Flagging on the question screen skips the card.</li>
        </ul>
      </details>`;
    window.scrollTo(0, 0);
  }

  // Short text for a card, for the flagged list and the copied report.
  function cardLabel(it) {
    if (it.kind === "acronym") return `${E.baseAcr(it.acr.a)}: ${it.acr.f}`;
    if (it.kind === "port") return `${it.port.pr} ${it.port.p}: ${it.port.s}`;
    if (it.kind === "pbqrow") return `PBQ “${it.q.title}”, row: ${it.q.rows[it.ri].l}`;
    if (it.kind === "pbq") return `PBQ “${it.q.title}”`;
    return it.q.q;
  }
  function flagRows() {
    const f = flags();
    return [...flagged()].map(id => ({ id, f: f[id], it: BY[id] })).sort((a, b) => (b.f.at || "").localeCompare(a.f.at || ""));
  }
  function flagCard() {
    const rows = flagRows();
    if (!rows.length) return "";
    const li = rows.map(({ id, f, it }) => {
      const q = it && it.kind === "mc" && f.q ? ((it.members || []).find(m => m.id === f.q) || it.q) : null;
      const text = it ? (q ? q.q : cardLabel(it)) : "(card no longer exists)";
      return `<li><span class="txt"><code>${h(id)}</code>${f.v ? ` <span class="chip">Reworded v${f.v}</span>` : ""} ${h(text)}
        <span class="muted"> · ${h(E.fmtDate(new Date(f.at)))}</span></span> <button class="linkbtn" data-st="unflag" data-id="${h(id)}">Unflag</button></li>`;
    }).join("");
    return `<div class="card st-flags"><h3>Flagged cards (${rows.length})</h3>
      <p class="muted" style="margin-top:-6px">Held out of your sessions until you unflag them. Copy the list to get them fixed.</p>
      <ul class="st-flaglist">${li}</ul>
      <div class="actions"><button class="btn sm" data-st="copyflags">Copy list</button><span class="muted" id="st-flagmsg" role="status"></span></div></div>`;
  }
  function flagReport() {
    return flagRows().map(({ id, f, it }) => {
      const q = it && it.kind === "mc" ? ((it.members || []).find(m => m.id === f.q) || it.q) : null;
      return [`- ${id}${q && q.id ? ` (question ${q.id}${f.v ? `, reworded version ${f.v}` : ""})` : ""}`,
              `  ${it ? (q ? q.q : cardLabel(it)) : "(card no longer exists)"}`, `  Flagged ${f.at}`].join("\n");
    }).join("\n");
  }
  // One tap: flag (or unflag) the card on screen. On the question screen, flagging also skips the card.
  function toggleFlag() {
    const c = S && S.cur; if (!c) return;
    const on = !flagged().has(c.id);
    const info = c.it.kind === "mc" ? { q: (c.member || c.it.q).id, v: c.variant || 0 } : c.it.kind === "acronym" || c.it.kind === "port" ? { k: c.dir } : {};
    store.set("study-flags", E.setFlag(flags(), c.id, on, new Date(), info));
    if (on && c.phase === "ask") return skipCurrent();
    keepNote(render);
  }
  // Take the current card (and any later re-shows of it) out of this session, without rating it.
  function skipCurrent() {
    const id = S.queue[S.i];
    let removedBeforeReAt = 0;
    const pnd = S.pending;
    S.queue = S.queue.filter((x, k) => {
      if (k < S.i || x !== id) return true;
      if (pnd && pnd.reAt >= 0 && k < pnd.reAt) removedBeforeReAt++;
      if (pnd && k === pnd.reAt) pnd.reAt = -1;
      return false;
    });
    if (pnd && pnd.reAt >= 0) pnd.reAt -= removedBeforeReAt;
    S.cur = null;
    show();
  }

  // Confidence and prediction history, one row per study day (last 7 days with answers).
  function calHistory() {
    const cal = store.get("study-cal", {}), days = Object.keys(cal).sort().reverse().slice(0, 7);
    if (!days.length) return "";
    const pc = (x) => x && x[0] ? `${Math.round(x[1] / x[0] * 100)}% <span class="muted">(${x[0]})</span>` : `<span class="muted">—</span>`;
    const pred = d => d.p && d.p[1] ? `${Math.round(d.p[0] / d.p[1] * 100)}% → ${Math.round(d.p[2] / d.p[1] * 100)}%` : `<span class="muted">—</span>`;
    return `<div class="card"><h3>Confidence over time</h3>
      <p class="muted" style="margin-top:-6px">How often you were right when you said Sure, Unsure or Guess. "Sure" should stay near the top. The last column compares the scheduler's predicted recall with what actually happened on review cards.</p>
      <table class="st-cal"><tr><th>Day</th><th>Sure</th><th>Unsure</th><th>Guess</th><th>Predicted → actual</th></tr>
      ${days.map(k => { const d = cal[k]; return `<tr><td>${h(E.fmtDate(new Date(k + "T12:00:00")))}</td><td>${pc(d.s)}</td><td>${pc(d.u)}</td><td>${pc(d.g)}</td><td>${pred(d)}</td></tr>`; }).join("")}</table></div>`;
  }
  function tuneCard() {
    const pr = prefs(), n = jget(HIST, []).length;
    const check = E.predictionCheck(jget(HIST, []).map(r => ({ predicted: r.p, correct: !!r.k })));
    return `<div class="card"><h3>Your schedule</h3>
      <p class="muted" style="margin-top:-6px">The scheduler starts with general defaults. Once you have some history, it can fit how fast you, specifically, forget new cards. ${n} review${n === 1 ? "" : "s"} recorded in this browser${C() && C().user() ? " (your synced history is used too)" : ""}.</p>
      ${check.length ? `<table class="st-cal"><tr><th>Predicted recall</th><th>Reviews</th><th>Actually recalled</th></tr>${check.map(b => `<tr><td>${b.range}</td><td>${b.n}</td><td>${Math.round(b.actual * 100)}%</td></tr>`).join("")}</table>` : ""}
      <div class="actions"><button class="btn" data-st="tune">Tune my schedule</button>
        ${Array.isArray(pr.w) ? `<button class="btn" data-st="untune">Back to defaults</button><span class="muted">Tuned ${h(E.fmtDate(new Date(pr.tunedAt || Date.now())))}</span>` : ""}</div>
      ${tuneMsg ? `<div class="st-tune">${tuneMsg}</div>` : ""}</div>`;
  }

  // ---------------- session ----------------
  function start(extra = 0) {
    finalize();
    const q = build(extra);
    if (!q.queue.length) return home();
    S = { queue: q.queue.slice(), i: 0, results: [], re: {}, extra, cur: null, pending: null };
    show();
  }
  const inProgress = () => !!(S && S.cur && window.TAB_NOW === "study");

  function show() {
    if (!S || S.i >= S.queue.length) return done();
    const id = S.queue[S.i], it = BY[id], rec = cards()[id];
    if (!it) { S.i++; return show(); }
    const c = { id, it, rec, isNew: !rec, phase: "ask", shownAt: Date.now(), variant: 0 };
    if (it.kind === "acronym" || it.kind === "port") c.dir = E.direction(rec);
    if (it.kind === "mc") { const v = E.pickMember(it, rec); c.q = v.q; c.member = v.member; c.variant = v.n; c.order = shuffle(c.q.o.map((_, k) => k)); }
    if (it.kind === "pbq" && it.q.type === "order") c.ord = shuffleNot(it.q.items.map((_, k) => k));
    if (it.kind === "pbq" && it.q.type === "multi") c.order = shuffle(it.q.choices.map((_, k) => k));
    S.cur = c;
    render();
  }
  // A shuffle that never returns the solved order (for ordering PBQs).
  function shuffleNot(a) { let s; let n = 0; do { s = shuffle(a); } while (a.length > 1 && s.every((v, i) => v === a[i]) && ++n < 10); return s; }

  function header() {
    const c = S.cur, it = c.it, prev = BY[S.queue[S.i - 1]];
    const pair = prev && (CON[it.id] || []).some(x => x.id === prev.id);
    const chips = [`<span class="chip ${c.isNew ? "st-new" : ""}">${c.isNew ? "New" : "Review"}</span>`];
    if (it.kind === "acronym") chips.push(`<span class="chip">Acronym · ${h(it.cat)}</span>`);
    else if (it.kind === "port") chips.push(`<span class="chip">Port</span>`);
    else {
      chips.push(`<span class="chip dom">${h(DOMAINS[it.domain])}</span>`, it.obj ? `<span class="chip obj">${h(it.obj)} ${h((window.OBJECTIVES || {})[it.obj] || "")}</span>` : "");
      if (it.kind !== "mc") chips.push(`<span class="chip">PBQ</span>`);
      if (it.members && it.members.length > 1) chips.push(`<span class="chip" title="These questions share one schedule">Concept · ${it.members.length} questions</span>`);
      if (c.variant) chips.push(`<span class="chip">Reworded</span>`);
    }
    if (pair) chips.push(`<span class="chip st-pair">Look-alike of the previous card</span>`);
    const pct = Math.round(S.i / S.queue.length * 100);
    return `<div class="st-top"><span class="st-count">${S.i + 1} / ${S.queue.length}</span>${chips.join("")}
      <span class="st-topr">${S.pending ? `<button class="linkbtn" data-st="undo" title="Undo your last answer">↶ Undo</button>` : ""}${flagBtn()}<button class="linkbtn" data-st="home">Pause</button></span></div>
      <div class="st-prog"><i style="width:${pct}%"></i></div>`;
  }
  function flagBtn() {
    const on = flagged().has(S.cur.id);
    return `<button class="linkbtn st-flag ${on ? "on" : ""}" data-st="flag" aria-pressed="${on}" title="${on ? "Unflag this card" : S.cur.phase === "ask" ? "Flag this card as wrong or unclear, and skip it" : "Flag this card as wrong or unclear"}">⚑ ${on ? "Flagged" : "Flag"}</button>`;
  }
  // The question, shared by the ask and feedback screens.
  function prompt() {
    const c = S.cur, it = c.it;
    if (it.kind === "acronym") {
      return c.dir === "expand"
        ? `<p class="st-q">What does <span class="st-acr">${h(E.baseAcr(it.acr.a))}</span> stand for?</p>`
        : `<p class="st-q">Which acronym is this?</p><p class="st-desc">${h(E.maskAcronym(it.acr.d, it.acr.a))}</p>`;
    }
    if (it.kind === "port") {
      const pt = it.port;
      return c.dir === "expand"
        ? `<p class="st-q">Which port${/[,/]/.test(pt.p) ? "s" : ""} does <span class="st-acr">${h(pt.s)}</span> use? <span class="chip">${h(pt.pr)}</span></p>`
        : `<p class="st-q">What runs on <span class="st-acr">${h(pt.pr)} ${h(pt.p)}</span>?</p>`;
    }
    if (it.kind === "mc") return `<p class="st-q">${c.phase === "feedback" && !c.correct ? qualify(c.q.q) : h(c.q.q)}</p>`;
    // PBQ cards: scenario (trusted, repo-authored HTML), exhibit, task.
    const q = it.q;
    return `<div class="overline">From the PBQ “${h(q.title)}”</div>
      <details class="st-scn" ${c.phase === "ask" ? "open" : ""}><summary>Scenario</summary><div class="st-scnb">${q.scenario}${q.log ? `<pre class="st-log">${h(q.log)}</pre>` : ""}</div></details>
      <p class="st-task">${h(q.task)}</p>`;
  }
  const isMulti = q => Array.isArray(q.a);
  const need = q => isMulti(q) ? q.a.length : 1;
  const qualify = s => h(s).replace(/\b(BEST|FIRST|MOST|LEAST|NOT|PRIMARY|NEXT|MAIN)\b/g, "<mark>$1</mark>");

  function askBody() {
    const c = S.cur, it = c.it;
    if (it.kind === "acronym" || it.kind === "port") {
      const ph = it.kind === "port" ? (c.dir === "expand" ? "Port number(s)" : "Service or protocol") : c.dir === "expand" ? "Type the full name" : "Type the acronym";
      return `<input id="st-in" class="st-in" type="text" ${it.kind === "port" && c.dir === "expand" ? 'inputmode="numeric"' : ""} autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${ph}" aria-label="Your answer">`;
    }
    if (it.kind === "mc") return `${isMulti(c.q) ? `<p class="muted">Choose ${need(c.q)}.</p>` : ""}<ul class="opts st-opts">${c.order.map(k =>
      `<li><label class="opt"><input type="${isMulti(c.q) ? "checkbox" : "radio"}" name="st-o" value="${k}"><span>${h(c.q.o[k])}</span></label></li>`).join("")}</ul>`;
    if (it.kind === "pbqrow") {
      const q = it.q, r = q.rows[it.ri];
      return `<div class="st-row"><div class="st-rowl">${h(r.l)}</div><div class="st-rowc">${q.cols.map((col, ci) => {
        const opts = E.rowOptions(q, it.ri, ci);
        return `<label class="st-cell"><span>${h(col)}</span>${opts
          ? `<select data-ci="${ci}"><option value="">Choose…</option>${opts.map(o => `<option>${h(o)}</option>`).join("")}</select>`
          : `<input data-ci="${ci}" type="text" inputmode="decimal" autocomplete="off" placeholder="Number">`}</label>`; }).join("")}</div></div>`;
    }
    if (it.q.type === "order") return orderList(false);
    return `<ul class="opts st-opts">${c.order.map(k => `<li><label class="opt"><input type="checkbox" name="st-m" value="${k}"><span>${h(it.q.choices[k].t)}</span></label></li>`).join("")}</ul>`;
  }
  function orderList(marked) {
    const c = S.cur, q = c.it.q;
    return `<ol class="st-order">${c.ord.map((idx, pos) => `<li class="${marked ? (idx === pos ? "ok" : "bad") : ""}"><span class="txt">${h(q.items[idx])}${marked && idx !== pos ? `<span class="st-why">Belongs at position ${idx + 1}${q.labels ? " " + h(q.labels[idx]) : ""}.</span>` : marked && q.labels ? `<span class="st-why">${h(q.labels[idx])}</span>` : ""}</span>
      ${marked ? "" : `<span class="mv"><button class="btn sm" aria-label="Move up" data-mv="${pos},-1" ${pos === 0 ? "disabled" : ""}>↑</button><button class="btn sm" aria-label="Move down" data-mv="${pos},1" ${pos === c.ord.length - 1 ? "disabled" : ""}>↓</button></span>`}</li>`).join("")}</ol>`;
  }

  function render() {
    const c = S.cur;
    $("#score").textContent = `Study · ${S.i + 1} / ${S.queue.length}`;
    const body = c.phase === "ask" ? `${prompt()}${askBody()}
        <div class="st-conf" role="group" aria-label="How sure are you?">
          <span class="muted">How sure are you?</span>
          ${Object.entries(CONF).map(([k, v], n) => `<button class="btn" data-conf="${k}" disabled><kbd>${n + 1}</kbd> ${v}</button>`).join("")}
          <button class="linkbtn" data-conf="idk">I don't know</button>
        </div>` : feedback();
    $("#main").innerHTML = `<div class="st-card">${header()}${body}</div>`;
    if (c.phase === "ask") { const f = $("#st-in") || $(".st-row select, .st-row input"); if (f) f.focus(); syncConf(); }
    else { const n = $('[data-st="next"]'); if (n) n.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }
  function answered() {
    const c = S.cur, it = c.it;
    if (it.kind === "acronym" || it.kind === "port") { const f = $("#st-in"); return !!(f && f.value.trim()); }
    if (it.kind === "mc") return document.querySelectorAll('input[name="st-o"]:checked').length === need(c.q);
    if (it.kind === "pbqrow") return [...document.querySelectorAll(".st-row [data-ci]")].every(x => x.value.trim() !== "");
    if (it.q.type === "order") return true;
    return document.querySelectorAll('input[name="st-m"]:checked').length > 0;
  }
  function syncConf() { const ok = answered(); document.querySelectorAll("[data-conf]:not([data-conf=idk])").forEach(b => { b.disabled = !ok; }); }

  function submit(conf) {
    const c = S.cur, it = c.it;
    if (c.phase !== "ask") return;
    if (conf !== "idk" && !answered()) return;
    c.latency = Date.now() - c.shownAt;
    if (conf === "idk") { c.answer = ""; c.correct = false; c.confidence = "guess"; c.tag = "gap"; c.idk = true; }
    else {
      c.confidence = conf;
      if (it.kind === "acronym") {
        c.answer = $("#st-in").value.trim();
        c.correct = c.dir === "expand" ? E.checkExpansion(c.answer, it.acr.f) : E.checkAcronym(c.answer, it.acr.a);
      } else if (it.kind === "port") {
        c.answer = $("#st-in").value.trim();
        c.correct = c.dir === "expand" ? E.checkPort(c.answer, it.port.p) : E.checkService(c.answer, it.port.s);
      } else if (it.kind === "mc") {
        c.sel = [...document.querySelectorAll('input[name="st-o"]:checked')].map(x => +x.value);
        const want = isMulti(c.q) ? [...c.q.a].sort() : [c.q.a];
        c.correct = c.sel.length === want.length && [...c.sel].sort().every((v, k) => v === want[k]);
        c.chosen = c.sel.map(k => c.q.o[k]).join(" ");
      } else if (it.kind === "pbqrow") {
        c.vals = [...document.querySelectorAll(".st-row [data-ci]")].map(x => x.value);
        c.marks = E.checkRow(it.q, it.ri, c.vals); c.chosen = c.vals.join(" ");
        c.correct = c.marks.every(Boolean);
      } else if (it.q.type === "order") {
        c.correct = c.ord.every((v, i) => v === i);
      } else {
        c.sel = [...document.querySelectorAll('input[name="st-m"]:checked')].map(x => +x.value);
        c.correct = it.q.choices.every((ch, k) => !!ch.c === c.sel.includes(k));
      }
    }
    c.phase = "feedback";
    render();
  }

  function feedback() {
    const c = S.cur, it = c.it, hyper = !c.correct && c.confidence === "sure";
    const verdict = c.correct
      ? `<div class="st-verdict ok">✓ Correct${c.override ? " (marked as a typo)" : ""}</div>`
      : `<div class="st-verdict bad">✗ ${c.idk ? "Not known yet" : "Not quite"}</div>`;
    const callout = hyper ? `<div class="st-hyper"><b>You were sure about this one.</b> Read it closely. Confident misses are the ones most worth fixing.</div>`
      : c.correct && c.confidence !== "sure" ? `<p class="muted">Right, but not sure yet, so it comes back sooner.</p>` : "";
    let detail = prompt();
    if (it.kind === "acronym") {
      const a = it.acr, pairs = (CON[it.id] || []).map(x => `<li><b>vs ${h(E.baseAcr(BY[x.id].acr.a))}</b>: ${h(x.why)}</li>`).join("");
      detail += `<div class="st-ans"><span class="st-acr">${h(E.baseAcr(a.a))}</span> ${h(a.f)}</div>
        ${c.answer ? `<p class="muted">You wrote: <span class="st-you">${h(c.answer)}</span></p>` : ""}
        <p>${h(a.d)}</p>${a.t ? `<p class="st-tip"><b>Exam tip:</b> ${h(a.t)}</p>` : ""}
        ${pairs ? `<div class="st-contrast"><div class="overline">Don't confuse</div><ul>${pairs}</ul></div>` : ""}`;
    } else if (it.kind === "port") {
      const pt = it.port;
      detail += `<div class="st-ans"><span class="st-acr">${h(pt.pr)} ${h(pt.p)}</span> ${h(pt.s)}${pt.bad ? ` <span class="chip lvl-hard">Cleartext / insecure</span>` : ""}</div>
        ${c.answer ? `<p class="muted">You wrote: <span class="st-you">${h(c.answer)}</span></p>` : ""}
        <p>${h(pt.d)}</p><p class="st-tip"><b>${pt.bad ? "Use instead" : "Note"}:</b> ${h(pt.sec)}</p>`;
    } else if (it.kind === "mc") {
      const q = c.q, want = isMulti(q) ? q.a : [q.a];
      const opts = c.order.map(k => {
        const cls = want.includes(k) ? "ok" : (c.sel || []).includes(k) ? "bad" : "";
        return `<li><div class="opt ${cls}"><span>${h(q.o[k])}${Array.isArray(q.w) && q.w[k] && !want.includes(k) ? `<span class="st-why">${h(q.w[k])}</span>` : ""}</span></div></li>`;
      }).join("");
      detail += `<ul class="opts st-opts">${opts}</ul><div class="st-explain">${h(q.e)}</div>
        ${window.LEARN && it.obj ? `<p>${LEARN.link(it.obj)}</p>` : ""}`;
    } else if (it.kind === "pbqrow") {
      const q = it.q, r = q.rows[it.ri];
      detail += `<div class="st-row"><div class="st-rowl">${h(r.l)}</div><div class="st-rowc">${q.cols.map((col, ci) =>
        `<div class="st-cell ${c.marks && c.marks[ci] ? "ok" : "bad"}"><span>${h(col)}</span><b>${h(r.a[ci])}</b>${c.vals && !c.marks[ci] && c.vals[ci] ? `<span class="st-why">You chose: ${h(c.vals[ci])}</span>` : ""}</div>`).join("")}</div></div>
        <div class="st-explain">${h(r.w)}</div><p class="st-tip"><b>Key takeaway:</b> ${h(q.explain)}</p>
        <p><button class="linkbtn" data-st="fullpbq" data-q="${h(q.id)}">Do the whole PBQ →</button></p>`;
    } else if (it.q.type === "order") {
      detail += orderList(true) + `<p class="st-tip"><b>Key takeaway:</b> ${h(it.q.explain)}</p>`;
    } else {
      detail += `<ul class="opts st-opts">${c.order.map(k => { const ch = it.q.choices[k], picked = (c.sel || []).includes(k);
        return `<li><div class="opt ${ch.c ? "ok" : picked ? "bad" : ""}"><span>${h(ch.t)}<span class="st-why">${ch.c ? (picked ? "" : "Missed: ") : picked ? "Shouldn't be selected: " : ""}${h(ch.w)}</span></span></div></li>`; }).join("")}</ul>
        <p class="st-tip"><b>Key takeaway:</b> ${h(it.q.explain)}</p>`;
    }
    const tags = !c.correct ? `<div class="st-tags"><span class="muted">What happened?</span>
        ${Object.entries(TAGS).filter(([k]) => it.kind === "mc" || k === "gap" || k === "mixup" || (it.kind !== "acronym" && it.kind !== "port" && k === "overthought")).map(([k, v]) =>
          `<button class="chip st-tag ${c.tag === k ? "on" : ""}" data-tag="${k}" aria-pressed="${c.tag === k}">${h(v)}</button>`).join("")}
        ${(it.kind === "acronym" || it.kind === "port") && c.answer ? `<button class="chip st-tag" data-st="typo">I was right (typo)</button>` : ""}</div>` : "";
    const reconf = c.idk ? "" : `<div class="st-reconf"><span class="muted">Clicked the wrong confidence button?</span>
        ${Object.entries(CONF).map(([k, v]) => `<button class="chip st-tag ${c.confidence === k ? "on" : ""}" data-reconf="${k}">${v}</button>`).join("")}</div>`;
    // Your own words: after a miss, or on a BEST/FIRST-style question. Shown again next time.
    const old = notes()[c.id];
    const stem = it.kind === "mc" ? c.q.q : "";
    const askNote = !c.correct || QUALIFIER.test(stem) || old;
    const note = askNote ? `<label class="st-notebox"><span>${old ? "Your note from last time (edit if you like)" : !c.correct ? "In your own words, why is the right answer right? <span class=\"muted\">(optional, shown next time)</span>" : "Why does this answer beat the runner-up? <span class=\"muted\">(optional)</span>"}</span>
        <textarea id="st-note" rows="2" maxlength="400">${h(old ? old.t : c.note || "")}</textarea></label>` : "";
    return `${verdict}${callout}${detail}${tags}${note}${reconf}
      <div class="actions"><button class="btn primary" data-st="next">Next →</button><span class="muted">Enter</span></div>`;
  }

  // Commit the answer: update the card now (so nothing is lost on reload); the rest (logs, stats)
  // waits until the next answer so that "Undo" can take this one back cleanly.
  function commit() {
    const c = S.cur, it = c.it, now = new Date(), { p } = context(now);
    const noteEl = $("#st-note");
    if (noteEl) {
      const t = noteEl.value.trim().slice(0, 400), all = notes(), prev = all[c.id];
      if (t && (!prev || prev.t !== t)) { all[c.id] = { t, at: now.toISOString() }; store.set("study-notes", all); }
      else if (!t && prev) { delete all[c.id]; store.set("study-notes", all); }
    }
    finalize();
    const rating = E.rate({ correct: c.correct, confidence: c.confidence, latencyMs: c.latency, kind: it.kind, tag: c.tag });
    const all = cards(), before = all[c.id], predicted = before ? E.retrievability(before, now, p) : null;
    const rec = E.review(before, rating, now, p);
    all[c.id] = rec; saveCards(all);
    const hyper = !c.correct && c.confidence === "sure";
    let reAt = -1;
    if (new Date(rec.due) - now <= 20 * 60000 && (S.re[c.id] || 0) < 2 && !flagged().has(c.id)) {      // still learning: comes back this session
      S.re[c.id] = (S.re[c.id] || 0) + 1;
      reAt = Math.min(S.i + 1 + 6, S.queue.length);
      S.queue.splice(reAt, 0, c.id);
    }
    S.results.push({ id: c.id, member: c.member, correct: c.correct, confidence: c.confidence, hyper, isNew: c.isNew });
    // Follow-ups: this answer settles any follow-up for this card, and a miss can queue new ones for next session.
    const bs = boosts(), beforeBoosts = JSON.stringify(bs), weekAgo = Date.now() - 7 * E.DAY;
    delete bs[c.id];
    for (const [k, v] of Object.entries(bs)) if (new Date(v.at) < weekAgo) delete bs[k];
    const fu = E.followUps({ it, tag: c.tag, correct: c.correct, confidence: c.confidence, chosenText: c.chosen || c.answer || "",
                             items: ITEMS, cards: all, contrasts: CON, now, acr: window.PBQ.acr });
    for (const f of fu) bs[f.id] = { why: f.why, nb: f.nb, at: now.toISOString() };
    if (JSON.stringify(bs) !== beforeBoosts) store.set("study-boost", bs);
    const row = { card_id: c.id.slice(0, 100), kind: it.kind, objective: it.obj || null, domain: it.domain || null, correct: c.correct,
                  confidence: c.confidence, rating, latency_ms: Math.min(c.latency, 3600000), predicted: predicted == null ? null : +predicted.toFixed(4),
                  variant: c.variant || 0, error_tag: c.tag || null, hypercorrect: hyper, was_new: c.isNew, phase: p.phase,
                  stability: rec.s, due_at: rec.due, reviewed_at: now.toISOString() };
    S.pending = { id: c.id, before, after: rec, reAt, boostsBefore: beforeBoosts, effects: () => {
      queueLog(row); remember(row); calendar(row);
      if (c.isNew) bumpNew();
      // Keep the rest of the app's stats in step (MC pools, Progress page, daily goal).
      if (it.kind === "mc" && typeof MC !== "undefined" && MC.rec) MC.rec(c.member || it.q, c.correct, true, "study");   // MC is a top-level const in app/mcq.js
      else {
        DAILY.bump(1);
        const kind = it.kind === "acronym" ? "acronym" : it.kind === "port" ? null : "pbq";
        if (kind && C()) C().log({ question_id: c.id.slice(0, 80), kind, domain: it.domain || null, level: kind === "pbq" ? it.level : null, correct: c.correct, score: c.correct ? 1 : 0, source: "study" });
      }
    } };
    S.i++; S.cur = null;
    show();
  }
  function finalize() { if (S && S.pending) { const pnd = S.pending; S.pending = null; pnd.effects(); } }
  function undo() {
    if (!S || !S.pending) return;
    // Leave an undo marker, so a device that already synced this answer can't bring it back.
    const pnd = S.pending, all = rawCards();
    const back = E.undoRecord(pnd.before, pnd.after);
    if (back) all[pnd.id] = back; else delete all[pnd.id];
    store.set("study-cards", E.withTombstones(E.liveCards(all), all));
    store.set("study-boost", JSON.parse(pnd.boostsBefore || "{}"));
    if (pnd.reAt >= 0 && S.queue[pnd.reAt] === pnd.id) { S.queue.splice(pnd.reAt, 1); S.re[pnd.id]--; }
    S.results.pop(); S.pending = null; S.i--;
    show();
  }

  function done() {
    finalize();
    const r = S ? S.results : [], cal = E.calibration(r), now = new Date(), { cap, p } = context(now);
    const tmr = new Date(now); tmr.setDate(tmr.getDate() + 1); tmr.setHours(23, 59, 0, 0);
    const dueTmr = E.dueBy(ITEMS, cards(), tmr, cap);
    const right = r.filter(x => x.correct).length, pc = n => n ? Math.round(n * 100) : 0;
    const row = (k, label) => { const x = cal[k]; return x.n ? `<tr><td>${label}</td><td>${x.correct} / ${x.n}</td><td>${pc(x.correct / x.n)}%</td></tr>` : ""; };
    const sure = cal.sure, over = sure.n >= 5 && sure.correct / sure.n < 0.9;
    const label = it => it.kind === "acronym" ? `<b>${h(E.baseAcr(it.acr.a))}</b>: ${h(it.acr.f)}` : it.kind === "port" ? `<b>${h(it.port.pr)} ${h(it.port.p)}</b>: ${h(it.port.s)}`
      : it.kind === "pbqrow" ? `${h(it.q.title)}: ${h(it.q.rows[it.ri].l)}` : it.kind === "pbq" ? h(it.q.title) : null;
    const misses = [...new Map(r.filter(x => x.hyper).map(x => [x.id, x])).values()].map(x => `<li>${label(BY[x.id]) || h((x.member || BY[x.id].q).q)}</li>`).join("");
    $("#score").textContent = "Study · session done";
    $("#main").innerHTML = `
      <h2>Session done</h2>
      <div class="card"><div class="st-nums">
        <div><b>${r.length}</b><span>answers</span></div><div><b>${r.length ? pc(right / r.length) : 0}%</b><span>correct</span></div>
        <div><b>${r.filter(x => x.isNew).length}</b><span>new</span></div><div><b>${dueTmr}</b><span>due by tomorrow</span></div></div></div>
      ${r.length ? `<div class="card"><h3>Confidence check</h3>
        <table class="st-cal"><tr><th>When you said</th><th>Correct</th><th></th></tr>${row("sure", "Sure")}${row("unsure", "Unsure")}${row("guess", "Guess")}</table>
        <p class="muted">${over ? "Some answers you were sure of were wrong. Those are listed below and come back soon." : sure.n ? "Your “Sure” answers held up well." : ""}</p>
        ${misses ? `<div class="st-contrast"><div class="overline">Confident misses</div><ul>${misses}</ul></div>` : ""}</div>` : ""}
      <div class="actions">
        <button class="btn primary" data-st="pbq">10-minute PBQ</button>
        ${p.allowNew ? `<button class="btn" data-st="more">10 more new cards</button>` : ""}
        <button class="btn" data-st="home">Study home</button>
      </div>`;
    S = null;
    window.scrollTo(0, 0);
  }

  // ---------------- full PBQs ----------------
  function domainOrder() {
    load();
    const { p } = context(), rec = E.domainRecall(ITEMS, cards(), new Date(), p);
    return [1, 2, 3, 4, 5].sort((a, b) => (rec[a].recall ?? 2) - (rec[b].recall ?? 2) || E.DOMAIN_WEIGHT[b] - E.DOMAIN_WEIGHT[a]);
  }
  // The full PBQ that's due (never-done first), from your weakest domain. Opens it on its tab.
  function pbq() {
    finalize();
    const q = E.nextFullPbq(Q, cards(), new Date(), domainOrder()) || Q[Math.floor(Math.random() * Q.length)];
    setTab("pbq"); go(Q.indexOf(q));
  }
  // Called by app/pbq.js the first time a PBQ is checked: schedules the whole PBQ like a card.
  function pbqDone(q, frac, secs) {
    if (!visible() || !q || !q.id) return;
    const now = new Date(), { p } = context(now), all = cards(), id = "pbqfull:" + q.id, before = all[id];
    const rating = E.ratePbq(frac, secs, q.time), rec = E.review(before, rating, now, p);
    all[id] = rec; saveCards(all);
    const row = { card_id: id.slice(0, 100), kind: "pbqfull", objective: q.obj || null, domain: q.domain || null, correct: frac >= 1, confidence: null, rating,
                  latency_ms: Math.min(secs * 1000, 3600000), predicted: before ? +E.retrievability(before, now, p).toFixed(4) : null, variant: 0,
                  error_tag: null, hypercorrect: false, was_new: !before, phase: p.phase, stability: rec.s, due_at: rec.due, reviewed_at: now.toISOString() };
    queueLog(row); remember(row);
  }

  // ---------------- history, calendar, tuning ----------------
  function remember(row) {
    const hst = jget(HIST, []);
    hst.push({ c: row.card_id, r: row.rating, t: row.reviewed_at, p: row.predicted, k: row.correct ? 1 : 0 });
    if (hst.length > 20000) hst.splice(0, hst.length - 20000);
    jset(HIST, hst);
  }
  // Each browser counts its own answers per day (a random id kept outside sync), so two devices
  // studying on the same day add up when the calendar merges.
  function deviceId() {
    let id = localStorage.getItem("sp:__device");
    if (!id) { id = Math.random().toString(36).slice(2, 10); try { localStorage.setItem("sp:__device", id); } catch (e) {} }
    return id;
  }
  function calendar(row) {
    const cal = store.get("study-cal", {}), d = today();
    cal[d] = E.calAdd(cal[d], deviceId(), row);
    const keys = Object.keys(cal).sort(); while (keys.length > 60) delete cal[keys.shift()];
    store.set("study-cal", cal);
  }
  // Review history for tuning: this browser's, plus your synced history when signed in.
  async function history() {
    const rows = jget(HIST, []).map(r => ({ card_id: r.c, rating: r.r, at: r.t }));
    const c = C(), sb = c && c.client && c.client();
    if (sb) {
      for (let from = 0; from < 20000; from += 1000) {
        const { data, error } = await sb.from("study_reviews").select("card_id,rating,reviewed_at").order("reviewed_at").range(from, from + 999);
        if (error || !data) break;
        data.forEach(r => rows.push({ card_id: r.card_id, rating: r.rating, at: r.reviewed_at }));
        if (data.length < 1000) break;
      }
    }
    const seen = new Set();
    return rows.filter(r => { const k = r.card_id + "|" + new Date(r.at).getTime(); if (seen.has(k)) return false; seen.add(k); return true; });
  }
  async function tune() {
    tuneMsg = "Working…"; home();
    const rows = (await history()).filter(r => !String(r.card_id).startsWith("pbqfull:"));
    const res = E.tune(rows);
    const names = { 1: "Again (missed)", 2: "Hard (unsure)", 3: "Good (sure)", 4: "Easy (sure, fast)" };
    const fitted = Object.entries(res.fitted).filter(([, f]) => !f.kept);
    if (!fitted.length) {
      tuneMsg = `Not enough history yet: ${res.pairs} card${res.pairs === 1 ? "" : "s"} have a first review and a later one a day or more apart. Each rating needs at least 8. Keep studying and try again in a few days.`;
    } else {
      const p = prefs(); p.w = res.w; p.tunedAt = new Date().toISOString(); savePrefs(p);
      tuneMsg = `Tuned from ${res.pairs} cards. How long a new card stays remembered after its first answer:<ul>${[1, 2, 3, 4].map(g => { const f = res.fitted[g];
        return `<li><b>${names[g]}</b>: ${f.kept ? `default ${E.DEFAULT_W[g - 1].toFixed(1)} days (only ${f.n} examples)` : `${E.DEFAULT_W[g - 1].toFixed(1)} → <b>${res.w[g - 1].toFixed(1)} days</b> (${f.n} examples)`}</li>`; }).join("")}</ul>New reviews use these from now on.`;
    }
    home();
  }

  // ---------------- review log upload ----------------
  function queueLog(row) {
    const q = jget(LOGQ, []); q.push(row);
    if (q.length > 5000) q.splice(0, q.length - 5000);
    jset(LOGQ, q);
    clearTimeout(flushTimer); flushTimer = setTimeout(flush, 3000);
  }
  async function flush() {
    const c = C(), sb = c && c.client && c.client(), u = c && c.user && c.user();
    if (!sb || !u) return;
    let q = jget(LOGQ, []);
    while (q.length) {
      const chunk = q.slice(0, 200).map(r => Object.assign({ user_id: u.id }, r));
      const { error } = await sb.from("study_reviews").insert(chunk);
      if (error) { lastErr = error.message; return; }
      lastErr = ""; q = q.slice(200); jset(LOGQ, q);
    }
  }

  // ---------------- events ----------------
  document.addEventListener("click", ev => {
    if (window.TAB_NOW !== "study") return;
    const b = ev.target.closest("[data-st],[data-conf],[data-tag],[data-reconf],[data-mv]"); if (!b) return;
    if (b.dataset.conf) return submit(b.dataset.conf);
    if (b.dataset.tag) { S.cur.tag = S.cur.tag === b.dataset.tag ? null : b.dataset.tag; return keepNote(render); }
    if (b.dataset.reconf) { S.cur.confidence = b.dataset.reconf; return keepNote(render); }
    if (b.dataset.mv) { const [pos, d] = b.dataset.mv.split(",").map(Number), o = S.cur.ord; [o[pos], o[pos + d]] = [o[pos + d], o[pos]]; return render(); }
    const a = b.dataset.st;
    if (a === "start") return start(0);
    if (a === "resume") return show();
    if (a === "home") return home();
    if (a === "next") return commit();
    if (a === "undo") return undo();
    if (a === "flag") return toggleFlag();
    if (a === "unflag") { store.set("study-flags", E.setFlag(flags(), b.dataset.id, false)); return home(); }
    if (a === "copyflags") {
      const m = $("#st-flagmsg"), txt = flagReport();
      const ok = () => { if (m) m.textContent = "Copied."; }, fail = () => { if (m) m.textContent = "Couldn't copy. Select the list above instead."; };
      try { navigator.clipboard.writeText(txt).then(ok, fail); } catch (e) { fail(); }
      return;
    }
    if (a === "typo") { const c = S.cur; c.correct = true; c.override = true; c.tag = "typo"; return keepNote(render); }
    if (a === "more") return start(10);
    if (a === "pbq") return pbq();
    if (a === "fullpbq") { finalize(); const i = Q.findIndex(x => x.id === b.dataset.q); if (S) S.cur = null; setTab("pbq"); if (i >= 0) go(i); return; }
    if (a === "tune") { tune(); return; }
    if (a === "untune") { const p = prefs(); delete p.w; delete p.tunedAt; savePrefs(p); tuneMsg = "Back to the default parameters."; return home(); }
    if (a === "chgdate") { const x = $("#st-datebox"); if (x) x.hidden = !x.hidden; return; }
    if (a === "date") {
      const v = ($("#st-date") || {}).value; if (!v) return;
      const c = C();
      Promise.resolve(c && c.user() ? c.saveProfile((c.profile() || {}).display_name || null, v) : store.set("exam-date", v)).then(home, home);
    }
  });
  // Re-rendering the feedback screen shouldn't lose a note that's being typed.
  function keepNote(fn) { const n = $("#st-note"); if (n) S.cur.note = n.value; fn(); const m = $("#st-note"); if (m && S.cur.note != null) m.value = S.cur.note; }
  document.addEventListener("input", ev => { if (window.TAB_NOW === "study" && (ev.target.id === "st-in" || ev.target.closest(".st-row"))) syncConf(); });
  document.addEventListener("change", ev => {
    if (window.TAB_NOW !== "study") return;
    if (ev.target.name === "st-o" || ev.target.name === "st-m" || ev.target.closest(".st-row")) syncConf();
    if (ev.target.id === "st-budget") { const p = prefs(); p.budget = +ev.target.value; savePrefs(p); home(); }
  });
  document.addEventListener("keydown", ev => {
    if (window.TAB_NOW !== "study" || !S || !S.cur || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const c = S.cur, t = ev.target, typing = t.matches && t.matches("input[type=text], textarea");
    if (c.phase === "ask") {
      if (t.id === "st-in" && ev.key === "Enter") { ev.preventDefault(); if (answered()) { const s = $('[data-conf="sure"]'); if (s) s.focus(); } return; }
      if (!typing && ["1", "2", "3"].includes(ev.key) && answered()) { ev.preventDefault(); submit(["sure", "unsure", "guess"][+ev.key - 1]); }
    } else if (ev.key === "Enter" && !typing && !t.closest("button")) { ev.preventDefault(); commit(); }
  });
  ["cloud:login", "cloud:status"].forEach(e => document.addEventListener(e, () => { refreshTab(); flush(); }));
  // Leaving the page: apply the last answer's logs (they wait for a possible Undo).
  window.addEventListener("pagehide", finalize);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") finalize(); });

  window.TAB_HANDLERS = window.TAB_HANDLERS || {};
  window.TAB_HANDLERS.study = home;
  refreshTab();
  return { home, start, inProgress, visible, flush, pbqDone, _session: () => S };
})();
