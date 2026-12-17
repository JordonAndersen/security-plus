// Study mode engine: exam-date phase planner, FSRS scheduling, queue building, answer checking,
// and tuning of the scheduler's starting parameters from your own review history.
// Pure functions (no DOM, no storage), so it runs in the browser (window.STUDY_ENGINE)
// and in Node for tests (require("./study-engine.js")).
// Scheduling uses ts-fsrs (web/vendor/ts-fsrs.min.js, MIT).
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("../vendor/ts-fsrs.min.js"));
  else root.STUDY_ENGINE = factory(root.FSRS);
})(typeof self !== "undefined" ? self : this, function (F) {
  "use strict";
  const DAY = 86400000;
  const DOMAIN_WEIGHT = { 1: 0.12, 2: 0.22, 3: 0.18, 4: 0.28, 5: 0.20 };
  // New-material mix in the Sprint phase (the last new material before the exam): more acronyms and PBQ steps,
  // the weak spots on the Nov 14 attempt. Multiple choice drops from 50% to 35%. Ends with new material, 7 days out.
  const SPRINT_SHARE = { acr: 0.35, port: 0.05, pbq: 0.25 };
  const RATING = { again: 1, hard: 2, good: 3, easy: 4 };
  const DEFAULT_W = F.default_w.slice();

  // ---------------- dates ----------------
  // Whole calendar days from `now` to the exam date ("YYYY-MM-DD"), counted noon to noon in local time.
  function daysUntil(examDate, now = new Date()) {
    if (!examDate) return null;
    const d = String(examDate).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
    const t = new Date(d + "T12:00:00"), n = new Date(now); n.setHours(12, 0, 0, 0);
    return Math.round((t - n) / DAY);
  }
  // Latest moment a review may be scheduled: the start of the day before the exam (local time).
  function capDate(examDate) {
    if (!examDate) return null;
    const c = new Date(String(examDate).slice(0, 10) + "T00:00:00");
    c.setDate(c.getDate() - 1);
    return c;
  }
  const fmtDate = d => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });

  // ---------------- phase planner ----------------
  // One engine for any runway: the exam date decides retention target, new-material cap and interval cap.
  function plan(daysLeft) {
    if (daysLeft == null || daysLeft < 0)
      return { phase: "maintenance", label: "Maintenance", retention: 0.85, allowNew: true, newCap: 10, maxInterval: 365, cardLimit: null,
               note: "No upcoming exam date. Reviews keep what you know fresh at a light daily load." };
    if (daysLeft === 0)
      return { phase: "exam-day", label: "Exam day", retention: 0.93, allowNew: false, newCap: 0, maxInterval: 1, cardLimit: 0,
               note: "No studying today. Eat, arrive early, and do the PBQs after the multiple choice." };
    if (daysLeft === 1)
      return { phase: "rest", label: "Rest", retention: 0.93, allowNew: false, newCap: 0, maxInterval: 1, cardLimit: 15,
               note: "Light review only (15 cards at most), then a full night's sleep." };
    const cap = Math.max(1, daysLeft - 1);
    if (daysLeft <= 5)
      return { phase: "final", label: "Final review", retention: 0.93, allowNew: false, newCap: 0, maxInterval: cap, cardLimit: null,
               note: "No new material. Everything you've learned comes back before the exam." };
    if (daysLeft <= 20) {
      const r = 0.90 + 0.03 * (20 - daysLeft) / 14;            // 0.90 at 20 days out → 0.93 at 6 days out
      return { phase: "sprint", label: "Sprint", retention: Math.round(r * 1000) / 1000, allowNew: daysLeft >= 7, newCap: 45, maxInterval: cap, cardLimit: null,
               newUntil: daysLeft - 7, newShare: SPRINT_SHARE,
               note: "First looks double as a diagnostic: answer Sure on what you know cold and it's pushed back, so time goes to what you don't." };
    }
    if (daysLeft <= 60)
      return { phase: "build", label: "Build", retention: 0.90, allowNew: true, newCap: 25, maxInterval: cap, cardLimit: null, newUntil: daysLeft - 7,
               note: "Steady new material plus reviews." };
    return { phase: "foundation", label: "Foundation", retention: 0.85, allowNew: true, newCap: 30, maxInterval: cap, cardLimit: null, newUntil: daysLeft - 7,
             note: "Long runway: front-load new material at a lighter retention target." };
  }

  // p.w (optional) = your tuned parameters (see tune()).
  function scheduler(p) {
    const opts = {
      request_retention: p.retention,
      maximum_interval: Math.max(1, Math.floor(p.maxInterval)),
      enable_fuzz: true,
      learning_steps: ["10m"],      // a miss comes back once in the same session
      relearning_steps: ["10m"]
    };
    if (Array.isArray(p.w) && p.w.length === DEFAULT_W.length) opts.w = p.w;
    return F.fsrs(F.generatorParameters(opts));
  }

  // ---------------- rating ----------------
  const FAST_MS = { acronym: 8000, port: 7000, mc: 25000, pbqrow: 30000, pbq: 60000 };
  // Correctness × confidence × speed → FSRS rating. A lucky guess is never counted as known.
  // "Overthought / changed my answer" on a miss counts as Hard: you knew it, the habit is the problem.
  function rate({ correct, confidence, latencyMs, kind, tag }) {
    if (!correct) return tag === "overthought" ? RATING.hard : RATING.again;
    if (confidence !== "sure") return RATING.hard;
    return latencyMs != null && latencyMs <= (FAST_MS[kind] || 15000) ? RATING.easy : RATING.good;
  }
  // A full PBQ done on the Performance-based tab (no confidence): score fraction and time.
  function ratePbq(frac, secs, targetMin) {
    if (frac >= 1) return targetMin && secs > targetMin * 60 ? RATING.hard : RATING.good;
    return frac >= 0.7 ? RATING.hard : RATING.again;
  }

  // ---------------- card storage ----------------
  // Compact form kept in browser storage / user_state ('study-cards').
  function pack(c) {
    return { due: c.due.toISOString(), s: +c.stability.toFixed(4), d: +c.difficulty.toFixed(4), sd: c.scheduled_days,
             r: c.reps, l: c.lapses, ls: c.learning_steps || 0, st: c.state, lr: c.last_review ? new Date(c.last_review).toISOString() : null };
  }
  function unpack(p) {
    return { due: new Date(p.due), stability: p.s, difficulty: p.d, elapsed_days: 0, scheduled_days: p.sd || 0,
             reps: p.r || 0, lapses: p.l || 0, learning_steps: p.ls || 0, state: p.st, last_review: p.lr ? new Date(p.lr) : undefined };
  }
  // Apply one review. Returns the new packed record.
  function review(rec, rating, now, p) {
    const f = scheduler(p);
    const card = rec ? unpack(rec) : F.createEmptyCard(now);
    return pack(f.next(card, now, rating).card);
  }
  function retrievability(rec, now, p) {
    if (!rec || rec.st === F.State.New) return 0;
    try { return +scheduler(p).retrievability(unpack(rec), now, false) || 0; } catch (e) { return 0; }
  }
  // When a review is due, pulled in so nothing is scheduled after the day before the exam.
  function dueAt(rec, cap) {
    const d = new Date(rec.due);
    return cap && d > cap ? cap : d;
  }
  // ---------------- items ----------------
  // Turn the app's content into study items. Card ids:
  //   acr:<acronym>  port:<port>  mc:<question id>  pbqrow:<pbq id>:<row>  pbq:<pbq id> (order / select-all)
  // Grid PBQs become one card per row (a "micro-PBQ"); PBQs that need the terminal or a diagram stay whole on their tab.
  //
  // Concepts: multiple-choice questions in the same exam objective whose correct answer is the same
  // short term ("CASB", "legal hold", "transfer") test one idea, so they share ONE schedule (card id
  // kc:<objective>:<answer>). Each review shows the next question of the concept (and its next
  // reworded version), so recalling the idea from any question counts for all of them.
  // Every MC and PBQ card is also linked to the acronym cards named in its correct answer (it.links).
  function buildItems(PBQ) {
    const items = [];
    for (const a of PBQ.acr || []) items.push({ id: "acr:" + a.a, kind: "acronym", acr: a, cat: a.c, hy: !!a.k, domain: null, obj: null });
    for (const pt of PBQ.ports || []) items.push({ id: "port:" + String(pt.p).replace(/\s+/g, ""), kind: "port", port: pt, hy: !!pt.k, domain: null, obj: null });
    const acrIdx = acronymIndex(PBQ.acr || []);
    const groups = new Map();
    for (const q of PBQ.mc || []) { const k = conceptKey(q) || "q:" + q.id; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(q); }
    const LV = { easy: 0, medium: 1, hard: 2 };
    for (const [k, members] of groups) {
      const q = members[0], grouped = members.length > 1;
      const level = members.reduce((m, x) => LV[x.level || "medium"] > LV[m] ? (x.level || "medium") : m, "easy");
      const links = [...new Set(members.flatMap(x => acronymsIn(answerText(x), acrIdx)))];
      items.push({ id: grouped ? "kc:" + k.replace("|", ":").replace(/ /g, "-") : "mc:" + q.id, kind: "mc", q, members, concept: grouped ? k.split("|")[1] : null,
                   domain: q.domain, obj: q.obj || null, level, links });
    }
    for (const q of PBQ.bank || []) {
      const type = q.type || "grid";
      if (q.custom) continue;
      if (type === "grid" && !q.term) (q.rows || []).forEach((r, ri) =>
        items.push({ id: `pbqrow:${q.id}:${ri}`, kind: "pbqrow", q, ri, domain: q.domain, obj: q.obj || null, level: q.level || "medium",
                     links: acronymsIn(r.a.filter(a => typeof a === "string").join(" "), acrIdx) }));
      else if (type === "order" || type === "multi")
        items.push({ id: "pbq:" + q.id, kind: "pbq", q, domain: q.domain, obj: q.obj || null, level: q.level || "medium" });
    }
    return items;
  }
  const baseAcr = a => String(a).replace(/\s*\(.*\)\s*$/, "").trim();
  const normAns = s => String(s).toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-z0-9+]+/g, " ").trim();
  const answerText = q => Array.isArray(q.a) ? q.a.map(k => q.o[k]).join(" ") : q.o[q.a];
  // Same objective + same short correct answer (1–4 words, not just a number) = same concept.
  function conceptKey(q) {
    if (Array.isArray(q.a) || !q.obj || !q.o) return null;
    const n = normAns(q.o[q.a]);
    if (!n || n.split(" ").length > 4 || /^[\d ]+$/.test(n)) return null;
    return q.obj + "|" + n;
  }
  // Acronym cards by their bare acronym ("MAC (access)" and "MAC (address)" are both under MAC).
  function acronymIndex(acr) {
    const idx = {};
    for (const a of acr) { const k = baseAcr(a.a).toUpperCase().replace(/[^A-Z0-9+]/g, ""); (idx[k] = idx[k] || []).push("acr:" + a.a); }
    return idx;
  }
  // Acronym card ids named in a piece of text (whole tokens written in capitals, e.g. "CASB", "PCI DSS" → PCI, DSS).
  function acronymsIn(text, idx) {
    const out = [];
    for (const t of String(text || "").split(/[^A-Za-z0-9+]+/)) {
      if (t.length < 2 || t !== t.toUpperCase() || !/[A-Z]/.test(t)) continue;
      const ids = idx[t.replace(/[^A-Z0-9+]/g, "")];
      if (ids && ids.length === 1) out.push(ids[0]);          // skip ambiguous ones like MAC
    }
    return [...new Set(out)];
  }

  // Contrast pairs: [acronymA, acronymB, deciding difference]. Only pairs whose acronyms exist are kept.
  function contrastIndex(pairs, items) {
    const have = new Set(items.filter(i => i.kind === "acronym").map(i => i.acr.a));
    const idx = {};
    for (const [a, b, why] of pairs || []) {
      if (!have.has(a) || !have.has(b)) continue;
      (idx["acr:" + a] = idx["acr:" + a] || []).push({ id: "acr:" + b, why });
      (idx["acr:" + b] = idx["acr:" + b] || []).push({ id: "acr:" + a, why });
    }
    return idx;
  }

  // Priority for first exposure: exam weight × what your existing practice history says.
  //   hist = { mc: mcq-stats, pbq: pbq-status }
  function newPriority(it, hist, contrasts) {
    hist = hist || {};
    if (it.kind === "acronym") return (it.hy ? 1.0 : 0.45) + (contrasts[it.id] ? 0.3 : 0);
    if (it.kind === "port") return (it.hy ? 1.0 : 0.5) + (it.port.bad ? 0.2 : 0);
    if (it.kind === "pbqrow" || it.kind === "pbq") {
      const s = hist.pbq && hist.pbq[it.q.id];
      return DOMAIN_WEIGHT[it.domain] * 4 * (s === "fail" ? 1.5 : s === "pass" ? 0.6 : 1) - (it.kind === "pbq" ? 0.1 : (it.ri || 0) * 0.05);   // single rows before whole PBQs; first rows of many PBQs before later rows of one
    }
    const weight = q => {
      const t = hist.mc && hist.mc[q.id];
      if (!t || !t.s) return 1.0;
      const acc = t.c / t.s;
      return t.l === 0 ? 1.5 : acc < 0.7 ? 1.3 : t.s >= 2 ? 0.4 : 0.8;
    };
    const w = Math.max(...(it.members || [it.q]).map(weight));    // a concept is as weak as its weakest question
    return DOMAIN_WEIGHT[it.domain] * 4 * w + (it.level === "hard" ? 0.2 : 0);
  }

  // Share of new material per bucket. Multiple choice gets the rest, split by exam domain weight.
  // A plan can bring its own mix (plan.newShare); otherwise NEW_SHARE applies.
  const NEW_SHARE = { acr: 0.28, port: 0.07, pbq: 0.15 };
  const EST_SEC = { acronym: { due: 15, new: 22 }, port: { due: 12, new: 18 }, mc: { due: 45, new: 60 },
                    pbqrow: { due: 40, new: 70 }, pbq: { due: 90, new: 120 } };
  const est = (it, isNew) => EST_SEC[it.kind][isNew ? "new" : "due"];
  const bucketOf = it => it.kind === "acronym" ? "acr" : it.kind === "port" ? "port" : (it.kind === "pbqrow" || it.kind === "pbq") ? "pbq" : "d" + it.domain;
  const mixKey = it => it.kind === "acronym" ? "acr-" + it.cat : it.kind === "port" ? "port"
    : (it.kind === "pbqrow" || it.kind === "pbq") ? "pbq-" + it.q.id : "mc-" + (it.obj || it.domain);

  // Interleave: walk the list, preferring a block whose topic and kind differ from the last ones,
  // looking a few places ahead so due cards still come before new ones overall.
  function interleave(blocks, look = 6) {
    const out = [], rest = blocks.slice();
    let last = [];
    while (rest.length) {
      const okTopic = b => !last.slice(-2).some(x => x.key === mixKey(b[0]));
      const okKind = b => !(last.length >= 2 && last.slice(-2).every(x => x.kind === b[0].kind));
      const near = rest.slice(0, look);
      let pick = near.findIndex(b => okTopic(b) && okKind(b));
      if (pick < 0) pick = near.findIndex(okTopic);
      if (pick < 0) pick = rest.findIndex(okTopic);     // look further rather than repeat a topic
      if (pick < 0) pick = 0;
      const b = rest.splice(pick, 1)[0];
      for (const it of b) { out.push(it); last.push({ key: mixKey(it), kind: it.kind }); }
      if (last.length > 4) last = last.slice(-4);
    }
    return out;
  }

  // Build today's session.
  //   items, cards ({id: packed}), now, plan, budgetSec, cap (Date|null), hist ({mc, pbq}), contrasts (index), extraNew
  function buildQueue(o) {
    const { items, cards, now, budgetSec, cap, contrasts } = o, p = o.plan;
    const hist = o.hist || { mc: o.mcStats || {} };
    const byId = Object.fromEntries(items.map(i => [i.id, i]));
    const limit = p.cardLimit == null ? Infinity : p.cardLimit;
    const due = items.filter(i => cards[i.id] && dueAt(cards[i.id], cap) <= now)
      .map(i => ({ it: i, r: retrievability(cards[i.id], now, p) }))
      .sort((a, b) => a.r - b.r).map(x => x.it);
    const picked = new Set(), blocks = [];
    let sec = 0, newCount = 0;
    const newCap = p.allowNew ? p.newCap + (o.extraNew || 0) : 0;
    const count = () => blocks.reduce((n, b) => n + b.length, 0);
    const add = (block) => { block.forEach(it => { picked.add(it.id); sec += est(it, !cards[it.id]); if (!cards[it.id]) newCount++; }); blocks.push(block); };
    // A card plus its contrast partner (seen before, or new if new material is allowed), side by side.
    const withPartner = it => {
      const block = [it];
      for (const c of (contrasts[it.id] || [])) {
        const partner = byId[c.id];
        if (!partner || picked.has(partner.id) || block.includes(partner)) continue;
        if (cards[partner.id] || (p.allowNew && newCount + 1 < newCap)) { block.push(partner); break; }
      }
      return block;
    };
    for (const it of due) {
      if (picked.has(it.id)) continue;
      if (sec >= budgetSec || count() >= limit) break;
      add(withPartner(it));
    }
    const backlog = due.filter(i => !picked.has(i.id)).length;
    // Follow-ups from your error tags and confident misses (see followUps). They go in after due cards,
    // before new material, and may run the session slightly over its time budget.
    let boosted = 0;
    const ORDER = { confident: 0, mixup: 1, qualifier: 2, gap: 3, linked: 4 };
    const bl = Object.entries(o.boosts || {}).sort((a, b) => (ORDER[a[1].why] ?? 5) - (ORDER[b[1].why] ?? 5));
    for (const [id, b] of bl) {
      if (boosted >= (o.maxBoosts || 12)) break;           // keep room for due cards and new material
      const it = byId[id];
      if (!it || picked.has(id) || (b.nb && new Date(b.nb) > now) || count() >= limit || sec >= budgetSec * 1.15) continue;
      if (!cards[id] && !p.allowNew) continue;
      add([it]); boosted++;
    }
    if (newCap > 0) {
      const buckets = {};
      for (const i of items) {
        if (cards[i.id] || picked.has(i.id)) continue;
        (buckets[bucketOf(i)] = buckets[bucketOf(i)] || []).push({ it: i, w: newPriority(i, hist, contrasts) });
      }
      for (const b in buckets) buckets[b].sort((x, y) => y.w - x.w || (x.it.id < y.it.id ? -1 : 1));
      const mix = p.newShare || NEW_SHARE;
      const mcShare = Math.max(0, 1 - mix.acr - mix.port - mix.pbq);
      const share = { acr: mix.acr, port: mix.port, pbq: mix.pbq };
      for (const d of [1, 2, 3, 4, 5]) share["d" + d] = mcShare * DOMAIN_WEIGHT[d];
      const taken = {};
      while (newCount < newCap && count() < limit) {
        let best = null;
        for (const b in buckets) {
          while (buckets[b].length && picked.has(buckets[b][0].it.id)) buckets[b].shift();
          if (!buckets[b].length) continue;
          if (!(share[b] > 0)) continue;
          const load = (taken[b] || 0) / share[b];
          if (!best || load < best.load) best = { b, load };
        }
        if (!best) break;
        const it = buckets[best.b].shift().it;
        if (sec + est(it, true) > budgetSec) break;
        const block = withPartner(it);
        for (const x of block) if (!cards[x.id]) taken[bucketOf(x)] = (taken[bucketOf(x)] || 0) + 1;   // a new look-alike partner counts too
        add(block);
      }
    }
    const queue = interleave(blocks).slice(0, limit === Infinity ? undefined : limit);
    return { queue: queue.map(i => i.id), dueTotal: due.length, backlog, boosted, newCount: queue.filter(i => !cards[i.id]).length,
             estMin: Math.round(queue.reduce((s, i) => s + est(i, !cards[i.id]), 0) / 60) };
  }

  // Due counts for a future day (for "tomorrow" on the summary screen).
  function dueBy(items, cards, when, cap) {
    return items.filter(i => cards[i.id] && dueAt(cards[i.id], cap) <= when).length;
  }
  // Full PBQs (Performance-based tab): the next one to do. Never-done and overdue first, weakest domain first.
  function nextFullPbq(bank, cards, now, domainOrder) {
    const rank = d => { const i = domainOrder.indexOf(d); return i < 0 ? 9 : i; };
    const c = bank.map(q => ({ q, rec: cards["pbqfull:" + q.id] }))
      .map(x => ({ ...x, due: x.rec ? new Date(x.rec.due) : null }))
      .filter(x => !x.due || x.due <= now);
    c.sort((a, b) => rank(a.q.domain) - rank(b.q.domain) || (a.due ? 1 : 0) - (b.due ? 1 : 0) || (a.due && b.due ? a.due - b.due : 0));
    return c.length ? c[0].q : null;
  }

  // ---------------- follow-ups from error tags ----------------
  // What a miss should bring back next session. Returns [{ id, why, nb }] (nb = not before).
  //   confident miss  → this card again next session (from tomorrow)
  //   mixed it up     → the look-alike acronym(s), and the acronyms in the answer you picked and the right one
  //   misread (BEST…) → up to two other BEST/FIRST/NOT-style questions from the same objective
  //   didn't know it  → the acronym cards behind the answer; for a PBQ step, a neighbouring row of the same PBQ
  //   untagged miss   → the acronym cards behind the answer
  const QUAL = /\b(BEST|FIRST|MOST|LEAST|NOT|PRIMARY|NEXT|MAIN)\b/;
  function followUps({ it, tag, correct, confidence, chosenText, items, cards, contrasts, now, acr }) {
    const out = [], add = (id, why, nb) => { if (id && id !== it.id && !out.some(x => x.id === id)) out.push({ id, why, nb: (nb || now).toISOString() }); };
    if (correct) return out;
    if (confidence === "sure") { const t = new Date(now); t.setDate(t.getDate() + 1); t.setHours(0, 0, 0, 0); out.push({ id: it.id, why: "confident", nb: t.toISOString() }); }
    const links = it.links || [];
    if (tag === "mixup") {
      if (it.kind === "acronym") (contrasts[it.id] || []).forEach(c => add(c.id, "mixup"));
      links.forEach(id => add(id, "mixup"));
      if (chosenText && acr) acronymsIn(chosenText, acronymIndex(acr)).forEach(id => add(id, "mixup"));
    } else if (tag === "qualifier" && it.obj) {
      const pool = items.filter(x => x.kind === "mc" && x.id !== it.id && x.obj === it.obj && (x.members || [x.q]).some(q => QUAL.test(q.q)));
      pool.sort((a, b) => (cards[a.id] ? 0 : 1) - (cards[b.id] ? 0 : 1) || (cards[a.id] && cards[b.id] ? new Date(cards[a.id].due) - new Date(cards[b.id].due) : 0));
      pool.slice(0, 2).forEach(x => add(x.id, "qualifier"));
    } else if (tag === "gap") {
      links.forEach(id => add(id, "gap"));
      if (it.kind === "pbqrow") { const n = it.q.rows.length, j = it.ri + 1 < n ? it.ri + 1 : it.ri - 1; if (j >= 0) add(`pbqrow:${it.q.id}:${j}`, "gap"); }
    } else if (!tag) links.forEach(id => add(id, "linked"));
    return out;
  }

  // ---------------- question versions ----------------
  // A question can carry reworded versions (meta/variants.js). Each review shows the next one,
  // so you have to recall the idea, not the wording. Version 0 is the original.
  // For a concept card: which question to show this time, and which version of it.
  function pickMember(it, rec) {
    const m = it.members || [it.q], r = rec ? rec.r || 0 : 0;
    const member = m[r % m.length];
    const v = pickVersion(member, { r: Math.floor(r / m.length) });
    return { member, q: v.q, n: v.n };
  }
  function pickVersion(q, rec) {
    const v = Array.isArray(q.variants) ? q.variants : [];
    if (!v.length) return { q, n: 0 };
    const n = (rec ? rec.r || 0 : 0) % (v.length + 1);
    return n === 0 ? { q, n: 0 } : { q: Object.assign({}, q, v[n - 1], { variants: undefined }), n };
  }

  // ---------------- answer checking ----------------
  const STOP = new Set(["a", "an", "the", "of", "and", "for", "to", "in", "on", "with", "by", "or"]);
  const words = s => String(s).toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-z0-9+]+/g, " ").split(" ").filter(w => w && !STOP.has(w));
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const close = (x, y) => x === y || (y.length >= 5 && lev(x, y) <= 1) || (y.length >= 9 && lev(x, y) <= 2);
  // Typed expansion vs the full name: most meaningful words must be there (small typos allowed).
  function checkExpansion(input, full) {
    const T = words(full), I = words(input);
    if (!T.length || !I.length) return false;
    const hit = T.filter(t => I.some(i => close(i, t))).length;
    return hit / T.length >= 0.75 && I.length <= T.length + 2;
  }
  const norm = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, "");
  // Typed acronym vs the acronym (case, spaces and punctuation ignored; "MAC (access)" → "MAC").
  function checkAcronym(input, a) { return !!norm(input) && norm(input) === norm(baseAcr(a)); }
  // Typed port(s) vs "20, 21": the same set of numbers, any order.
  function checkPort(input, p) {
    const nums = s => [...new Set((String(s).match(/\d+/g) || []).map(Number))].sort((x, y) => x - y).join(",");
    return !!nums(input) && nums(input) === nums(p);
  }
  // Typed service vs "SSH / SFTP / SCP": any one of the listed names.
  function checkService(input, s) {
    const alts = String(s).split(/\s*[\/,]\s*|\s+or\s+/i).map(x => x.replace(/\(.*?\)/g, "").trim()).filter(Boolean);
    return alts.some(a => norm(a) === norm(input) || (a.length > 6 && checkExpansion(input, a)));
  }
  // One PBQ grid row: every column must match (numbers within 0.1%; $ , % and spaces ignored).
  function checkRow(q, ri, values) {
    const r = q.rows[ri];
    return r.a.map((a, ci) => {
      const v = values[ci];
      if (typeof a === "number") { const n = parseFloat(String(v ?? "").replace(/[$,%\s]/g, "")); return !isNaN(n) && Math.abs(n - a) <= 0.001 * Math.max(1, Math.abs(a)); }
      return v === a;
    });
  }
  const rowOptions = (q, ri, ci) => (q.rowOpts && q.rowOpts[ri]) || q.opts[ci];
  // Hide the acronym inside its own description for the description → acronym direction.
  function maskAcronym(text, a) {
    const b = baseAcr(a).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return String(text).replace(new RegExp("\\b" + b + "\\b", "gi"), "▢▢▢");
  }
  // Which way an acronym or port card is asked: alternates with each review.
  const direction = rec => (rec && rec.r % 2 === 1) ? "describe" : "expand";

  // ---------------- summary ----------------
  function calibration(results) {
    const out = {};
    for (const c of ["sure", "unsure", "guess"]) {
      const r = results.filter(x => x.confidence === c);
      out[c] = { n: r.length, correct: r.filter(x => x.correct).length };
    }
    return out;
  }
  // Average predicted recall per domain for MC and PBQ cards you've started (a readiness signal, not a score).
  function domainRecall(items, cards, now, p) {
    const out = {};
    for (const d of [1, 2, 3, 4, 5]) {
      const mine = items.filter(i => i.domain === d && i.kind !== "port" && i.kind !== "acronym");
      const r = mine.filter(i => cards[i.id] && cards[i.id].st !== F.State.New).map(i => retrievability(cards[i.id], now, p));
      out[d] = { started: r.length, total: mine.length, recall: r.length ? r.reduce((s, x) => s + x, 0) / r.length : null };
    }
    return out;
  }

  // ---------------- tuning ----------------
  // FSRS-6 forgetting curve: chance of recall after t days for stability s.
  function recallAt(t, s, w = DEFAULT_W) {
    const decay = w[20], factor = Math.pow(0.9, -1 / decay) - 1;
    return Math.pow(1 + factor * t / s, -decay);
  }
  // Fit the starting stability for each first rating (FSRS parameters w0..w3) to your own history.
  // This is the "pre-training" step of the official optimizer, and the part that matters most until
  // you have thousands of reviews. Input: reviews [{card_id, rating, at}] (any order, at = ISO or ms).
  // A first review is paired with the next review of the same card at least a day later.
  // Returns { w, fitted: {1..4: {n, s, before, after}}, pairs } — w is unchanged where data is thin.
  const MIN_PAIRS = 8;
  function tune(reviews, w0 = DEFAULT_W) {
    const byCard = {};
    for (const r of reviews) (byCard[r.card_id] = byCard[r.card_id] || []).push({ rating: r.rating, at: +new Date(r.at) });
    const groups = { 1: [], 2: [], 3: [], 4: [] };
    for (const list of Object.values(byCard)) {
      list.sort((a, b) => a.at - b.at);
      const first = list[0];
      const next = list.find(x => x.at - first.at >= DAY * 0.9);
      if (!next || !groups[first.rating]) continue;
      groups[first.rating].push({ t: Math.max(1, Math.round((next.at - first.at) / DAY)), y: next.rating > 1 ? 1 : 0 });
    }
    const loss = (pts, s) => pts.reduce((L, p) => { const r = Math.min(1 - 1e-6, Math.max(1e-6, recallAt(p.t, s, w0))); return L - (p.y * Math.log(r) + (1 - p.y) * Math.log(1 - r)); }, 0) / pts.length;
    const w = w0.slice(), fitted = {};
    for (const g of [1, 2, 3, 4]) {
      const pts = groups[g];
      if (pts.length < MIN_PAIRS) { fitted[g] = { n: pts.length, s: w0[g - 1], kept: true }; continue; }
      // Golden-section search on log(s) over [0.01, 100] days. Pull lightly toward the default with few points.
      let lo = Math.log(0.01), hi = Math.log(100);
      const prior = Math.log(w0[g - 1]), k = 4 / pts.length;
      const f = x => loss(pts, Math.exp(x)) + k * Math.pow(x - prior, 2) / 10;
      const gr = (Math.sqrt(5) - 1) / 2;
      let a = hi - gr * (hi - lo), b = lo + gr * (hi - lo);
      for (let i = 0; i < 80; i++) { if (f(a) < f(b)) { hi = b; b = a; a = hi - gr * (hi - lo); } else { lo = a; a = b; b = lo + gr * (hi - lo); } }
      const s = Math.exp((lo + hi) / 2);
      fitted[g] = { n: pts.length, s, before: loss(pts, w0[g - 1]), after: loss(pts, s) };
      w[g - 1] = s;
    }
    // Keep the order Again ≤ Hard ≤ Good ≤ Easy, and within FSRS's limits.
    for (let i = 1; i < 4; i++) if (w[i] < w[i - 1]) w[i] = w[i - 1];
    for (let i = 0; i < 4; i++) w[i] = Math.min(F.INIT_S_MAX || 100, Math.max(F.S_MIN || 0.001, +w[i].toFixed(4)));
    return { w, fitted, pairs: Object.values(groups).reduce((n, g) => n + g.length, 0) };
  }
  // How well the scheduler's predictions match what happened: buckets of predicted recall vs actual.
  function predictionCheck(rows) {
    const bins = [[0, 0.7], [0.7, 0.8], [0.8, 0.9], [0.9, 1.01]].map(([lo, hi]) => ({ lo, hi, n: 0, pred: 0, hit: 0 }));
    for (const r of rows) {
      if (r.predicted == null || r.predicted <= 0) continue;
      const b = bins.find(x => r.predicted >= x.lo && r.predicted < x.hi); if (!b) continue;
      b.n++; b.pred += r.predicted; b.hit += r.correct ? 1 : 0;
    }
    return bins.filter(b => b.n).map(b => ({ range: `${Math.round(b.lo * 100)}–${Math.min(100, Math.round(b.hi * 100))}%`, n: b.n, predicted: b.pred / b.n, actual: b.hit / b.n }));
  }

  // ---------------- sync merges (used by app/cloud.js) ----------------
  // Undo leaves a marker so another device can't bring the undone review back:
  //   restored card:  the earlier record plus u = the undone review's last_review time
  //   brand-new card: a tombstone { x: 1, u }
  // A marker beats exactly the review it undid (and anything older); a genuinely later review still wins.
  const isTomb = c => !!(c && c.x);
  function undoRecord(before, undone) {
    const u = undone && undone.lr;
    if (!u) return before || null;
    return before ? Object.assign({}, before, { u }) : { x: 1, u };
  }
  // Is card record a the winner over b for the same id?
  function cardWins(a, b) {
    if (!b) return true;
    if (!a) return false;
    const la = a.lr || "", lb = b.lr || "";
    // An undo marker counts at its undo time only against the review it undid or later ones
    const ta = a.u && lb >= a.u ? a.u : la, tb = b.u && la >= b.u ? b.u : lb;
    if (ta !== tb) return ta > tb;
    const ua = a.u === ta && !!a.u, ub = b.u === tb && !!b.u;                    // a tie on the undone review: the marker wins
    if (ua !== ub) return ua;
    if ((a.r || 0) !== (b.r || 0)) return (a.r || 0) > (b.r || 0);
    if ((a.u || "") !== (b.u || "")) return (a.u || "") > (b.u || "");           // same record: keep the undo marker
    return false;                                                                // full tie: keep what's there
  }
  function mergeCards(a, b) {
    const out = Object.assign({}, a || {});
    for (const [k, v] of Object.entries(b || {})) if (!(k in out) || cardWins(v, out[k])) out[k] = v;
    return out;
  }
  const liveCards = all => { const out = {}; for (const [k, v] of Object.entries(all || {})) if (!isTomb(v)) out[k] = v; return out; };
  // Put the stored tombstones back next to a set of live cards before saving; drop ones older than 60 days.
  function withTombstones(live, raw, now = new Date()) {
    const out = Object.assign({}, live), cut = new Date(+now - 60 * DAY).toISOString();
    for (const [k, v] of Object.entries(raw || {})) if (isTomb(v) && !(k in out) && v.u >= cut) out[k] = v;
    return out;
  }

  // Confidence history ('study-cal'): one entry per day, with a per-device split (dv) so two devices
  // studying on the same day add up instead of one replacing the other. Top-level fields are the totals.
  const CAL_KEYS = ["s", "u", "g"];
  const calEmpty = () => ({ n: 0, s: [0, 0], u: [0, 0], g: [0, 0], p: [0, 0, 0] });
  const calClean = e => ({ n: (e && e.n) || 0, s: ((e && e.s) || [0, 0]).slice(0, 2), u: ((e && e.u) || [0, 0]).slice(0, 2),
                           g: ((e && e.g) || [0, 0]).slice(0, 2), p: ((e && e.p) || [0, 0, 0]).slice(0, 3) });
  function calSum(parts) {
    const t = calEmpty();
    for (const e of parts) {
      t.n += e.n || 0;
      for (const k of CAL_KEYS) { t[k][0] += (e[k] || [])[0] || 0; t[k][1] += (e[k] || [])[1] || 0; }
      for (let i = 0; i < 3; i++) t.p[i] += (e.p || [])[i] || 0;
    }
    t.p[0] = +t.p[0].toFixed(4);
    return t;
  }
  // Devices of one day entry; an entry from before the split counts as one unnamed device "_".
  const calDevices = e => !e ? {} : e.dv ? e.dv : { _: calClean(e) };
  function calDay(dv) { return Object.assign(calSum(Object.values(dv)), { dv }); }
  function mergeCalDay(a, b) {
    const da = calDevices(a), db = calDevices(b), dv = Object.assign({}, da);
    for (const [id, e] of Object.entries(db)) if (!dv[id] || (e.n || 0) > (dv[id].n || 0)) dv[id] = e;   // same device: fuller copy wins
    return calDay(dv);
  }
  function mergeCal(a, b) {
    const out = {};
    for (const d of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) {
      const x = (a || {})[d], y = (b || {})[d];
      out[d] = x && y ? mergeCalDay(x, y) : (x || y);
    }
    const keys = Object.keys(out).sort(); while (keys.length > 60) delete out[keys.shift()];
    return out;
  }
  // Add one answer to today's entry for this device.
  function calAdd(entry, device, row) {
    const dv = Object.assign({}, calDevices(entry)), e = calClean(dv[device]);
    e.n++;
    const k = { sure: "s", unsure: "u", guess: "g" }[row.confidence];
    if (k) { e[k][0]++; if (row.correct) e[k][1]++; }
    if (row.predicted) { e.p[0] = +(e.p[0] + row.predicted).toFixed(4); e.p[1]++; if (row.correct) e.p[2]++; }
    dv[device] = e;
    return calDay(dv);
  }

  // ---------------- flagged cards ('study-flags') ----------------
  // { cardId: { at, q?, v?, k? } } while flagged; { off: 1, at } once unflagged. Keeping the unflag as an entry
  // (not deleting it) lets it beat an older flag from another device. Flagged cards are held out of sessions.
  const isFlagged = f => !!(f && !f.off);
  function flaggedIds(flags) { return new Set(Object.entries(flags || {}).filter(([, f]) => isFlagged(f)).map(([k]) => k)); }
  function setFlag(flags, id, on, now = new Date(), info = {}) {
    const out = Object.assign({}, flags || {});
    out[id] = on ? Object.assign({ at: now.toISOString() }, info) : { off: 1, at: now.toISOString() };
    return out;
  }
  // Newest change wins per card; unflag entries older than 60 days are dropped.
  function mergeFlags(a, b, now = new Date()) {
    const out = Object.assign({}, a || {}), cut = new Date(+now - 60 * DAY).toISOString();
    for (const [k, v] of Object.entries(b || {})) if (!(k in out) || ((v && v.at) || "") > ((out[k] && out[k].at) || "")) out[k] = v;
    for (const [k, v] of Object.entries(out)) if (v && v.off && (v.at || "") < cut) delete out[k];
    return out;
  }

  return { DAY, DOMAIN_WEIGHT, NEW_SHARE, SPRINT_SHARE, RATING, DEFAULT_W, State: F.State, daysUntil,
           isFlagged, flaggedIds, setFlag, mergeFlags,
           isTomb, undoRecord, cardWins, mergeCards, liveCards, withTombstones, mergeCal, mergeCalDay, calAdd, capDate, fmtDate, plan, scheduler, rate, ratePbq, pack, unpack, review,
           retrievability, dueAt, buildItems, contrastIndex, newPriority, conceptKey, acronymIndex, acronymsIn, pickMember, followUps, interleave, buildQueue, dueBy, nextFullPbq, pickVersion,
           checkExpansion, checkAcronym, checkPort, checkService, checkRow, rowOptions, maskAcronym, baseAcr, direction,
           calibration, domainRecall, recallAt, tune, predictionCheck };
});
