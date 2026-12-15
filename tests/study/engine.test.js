// Study engine tests. Run: node --test tests/study
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const E = require("../../web/app/study-engine.js");

// Load the real content the way the browser does.
const WEB = path.join(__dirname, "..", "..", "web");
function loadContent() {
  const g = { window: {} };
  g.window = g;
  const run = f => new Function("window", "PBQ", fs.readFileSync(path.join(WEB, f), "utf8"));
  new Function("window", fs.readFileSync(path.join(WEB, "app/registry.js"), "utf8").replace(/const OBJECTIVES/, "var OBJECTIVES"))(g);
  for (const d of ["questions", "mcq", "ref"]) for (const f of fs.readdirSync(path.join(WEB, d))) run(`${d}/${f}`)(g, g.PBQ);
  run("meta/objectives.js")(g, g.PBQ);
  run("meta/why-hard.js")(g, g.PBQ);
  run("meta/variants.js")(g, g.PBQ);
  run("study/contrasts.js")(g, g.PBQ);
  g.PBQ.apply();
  return g;
}
const G = loadContent();
const ITEMS = E.buildItems(G.PBQ);
const CONTRASTS = E.contrastIndex(G.STUDY_CONTRASTS, ITEMS);
const at = s => new Date(s);

test("phases follow the exam date", () => {
  assert.equal(E.plan(null).phase, "maintenance");
  assert.equal(E.plan(-3).phase, "maintenance");
  assert.equal(E.plan(90).phase, "foundation");
  assert.equal(E.plan(45).phase, "build");
  const s20 = E.plan(20), s6 = E.plan(6);
  assert.equal(s20.phase, "sprint"); assert.equal(s20.retention, 0.9); assert.equal(s6.retention, 0.93);
  assert.equal(E.plan(7).allowNew, true); assert.equal(E.plan(6).allowNew, false);
  assert.equal(E.plan(4).phase, "final"); assert.equal(E.plan(4).allowNew, false);
  assert.equal(E.plan(1).phase, "rest"); assert.equal(E.plan(1).cardLimit, 15);
  assert.equal(E.plan(0).phase, "exam-day"); assert.equal(E.plan(0).cardLimit, 0);
  assert.equal(E.plan(18).maxInterval, 17);
});

test("days until the exam counts calendar days", () => {
  assert.equal(E.daysUntil("2027-01-03", at("2026-12-14T08:00:00")), 20);
  assert.equal(E.daysUntil("2027-01-03", at("2026-12-14T23:30:00")), 20);
  assert.equal(E.daysUntil("2027-01-03", at("2027-01-03T09:00:00")), 0);
  assert.equal(E.daysUntil("", at("2026-12-14T08:00:00")), null);
});

test("rating: a guess or an unsure answer is never counted as known", () => {
  assert.equal(E.rate({ correct: false, confidence: "sure", latencyMs: 2000, kind: "mc" }), 1);
  assert.equal(E.rate({ correct: true, confidence: "guess", latencyMs: 2000, kind: "mc" }), 2);
  assert.equal(E.rate({ correct: true, confidence: "unsure", latencyMs: 2000, kind: "mc" }), 2);
  assert.equal(E.rate({ correct: true, confidence: "sure", latencyMs: 40000, kind: "mc" }), 3);
  assert.equal(E.rate({ correct: true, confidence: "sure", latencyMs: 5000, kind: "acronym" }), 4);
});

test("intervals never run past the day before the exam", () => {
  const now = at("2026-12-17T09:00:00"), p = E.plan(E.daysUntil("2027-01-03", now));
  let rec;
  for (let i = 0, t = now; i < 6; i++) { rec = E.review(rec, E.RATING.easy, t, p); t = new Date(rec.due); }
  assert.ok(rec.sd <= p.maxInterval, `scheduled ${rec.sd} days > cap ${p.maxInterval}`);
  // A card due after the cap counts as due on the cap date.
  const cap = E.capDate("2027-01-03");
  assert.equal(cap.getDate(), 2);
  const far = { ...rec, due: "2027-03-01T00:00:00.000Z" };
  assert.equal(E.dueAt(far, cap).getTime(), cap.getTime());
});

test("a miss comes back in the same session; a sure fast answer is pushed out", () => {
  const now = at("2026-12-17T09:00:00"), p = E.plan(17);
  const miss = E.review(undefined, E.RATING.again, now, p);
  const mins = (new Date(miss.due) - now) / 60000;
  assert.ok(mins > 0 && mins <= 15, `miss due in ${mins} min`);
  const known = E.review(undefined, E.RATING.easy, now, p);
  assert.ok((new Date(known.due) - now) / E.DAY >= 3, "known card should wait several days");
  const back = E.unpack(E.pack(E.unpack(known)));
  assert.equal(back.state, known.st);
});

test("queue: due first, then new; respects the time budget and the new cap", () => {
  const now = at("2026-12-17T09:00:00"), p = E.plan(17);
  const cards = {};
  // 10 cards reviewed two days ago, now due
  ITEMS.filter(i => i.kind === "mc").slice(0, 10).forEach(i => { cards[i.id] = E.review(undefined, E.RATING.good, at("2026-12-14T09:00:00"), p); cards[i.id].due = "2026-12-16T09:00:00.000Z"; });
  const q = E.buildQueue({ items: ITEMS, cards, now, plan: p, budgetSec: 20 * 60, cap: E.capDate("2027-01-03"), mcStats: {}, contrasts: CONTRASTS });
  assert.equal(q.dueTotal, 10);
  for (const id of Object.keys(cards)) assert.ok(q.queue.includes(id), "every due card is in the queue");
  assert.ok(q.newCount > 0 && q.newCount <= p.newCap);
  assert.ok(q.estMin <= 21, `estimated ${q.estMin} min`);
  assert.equal(new Set(q.queue).size, q.queue.length, "no duplicates");
});

test("queue: no new material in the final phase, card limit on rest day", () => {
  const now = at("2027-01-01T09:00:00");
  const q = E.buildQueue({ items: ITEMS, cards: {}, now, plan: E.plan(2), budgetSec: 1200, cap: null, mcStats: {}, contrasts: CONTRASTS });
  assert.equal(q.queue.length, 0);
  const cards = {}; ITEMS.slice(0, 40).forEach(i => { cards[i.id] = E.review(undefined, E.RATING.good, at("2026-12-20T09:00:00"), E.plan(14)); });
  const r = E.buildQueue({ items: ITEMS, cards, now: at("2027-01-02T09:00:00"), plan: E.plan(1), budgetSec: 3600, cap: null, mcStats: {}, contrasts: CONTRASTS });
  assert.ok(r.queue.length <= 15);
});

test("queue: contrast partners sit next to each other", () => {
  const now = at("2026-12-17T09:00:00"), p = E.plan(17);
  const cards = { "acr:RTO": E.review(undefined, E.RATING.good, at("2026-12-14T09:00:00"), p), "acr:RPO": E.review(undefined, E.RATING.good, at("2026-12-14T09:00:00"), p) };
  cards["acr:RTO"].due = "2026-12-16T09:00:00.000Z";                    // only RTO is due
  const q = E.buildQueue({ items: ITEMS, cards, now, plan: p, budgetSec: 600, cap: null, mcStats: {}, contrasts: CONTRASTS }).queue;
  const i = q.indexOf("acr:RTO"), j = q.indexOf("acr:RPO");
  assert.ok(i >= 0 && j >= 0 && Math.abs(i - j) === 1, `RTO at ${i}, RPO at ${j}`);
});

test("queue: missed questions from earlier practice come before ones you always get right", () => {
  const mcs = ITEMS.filter(i => i.kind === "mc" && i.domain === 4);
  const [missed, solid] = mcs;
  const stats = { [missed.q.id]: { s: 2, c: 0, l: 0 }, [solid.q.id]: { s: 4, c: 4, l: 1 } };
  assert.ok(E.newPriority(missed, { mc: stats }, CONTRASTS) > E.newPriority(solid, { mc: stats }, CONTRASTS));
});

test("interleaving avoids long runs of one topic", () => {
  const now = at("2026-12-17T09:00:00"), p = E.plan(17);
  const q = E.buildQueue({ items: ITEMS, cards: {}, now, plan: p, budgetSec: 3600, cap: null, mcStats: {}, contrasts: {} }).queue;
  const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));
  const key = id => { const it = byId[id]; return it.kind === "acronym" ? "a-" + it.cat : it.kind === "port" ? "port" : it.kind === "mc" ? "m-" + it.obj : "p-" + it.q.id; };
  let run = 1, worst = 1;
  for (let k = 1; k < q.length; k++) { run = key(q[k]) === key(q[k - 1]) ? run + 1 : 1; worst = Math.max(worst, run); }
  assert.ok(worst <= 2, `longest same-topic run ${worst}`);
});

test("answer checking: expansions allow small typos, acronyms ignore case and punctuation", () => {
  assert.ok(E.checkExpansion("advanced encryption standard", "Advanced Encryption Standard"));
  assert.ok(E.checkExpansion("Advanced Encyption Standard", "Advanced Encryption Standard"));
  assert.ok(E.checkExpansion("security information event management", "Security Information and Event Management"));
  assert.ok(!E.checkExpansion("security orchestration", "Security Information and Event Management"));
  assert.ok(!E.checkExpansion("", "Advanced Encryption Standard"));
  assert.ok(E.checkAcronym("tacacs+", "TACACS+"));
  assert.ok(E.checkAcronym("mac", "MAC (access)"));
  assert.ok(!E.checkAcronym("mac", "MAC (address)") === false);
  assert.ok(!E.checkAcronym("RPO", "RTO"));
  assert.equal(E.maskAcronym("RTO is the target; the RTO drives design.", "RTO"), "▢▢▢ is the target; the ▢▢▢ drives design.");
});

test("every acronym in the content can be answered by its own full name", () => {
  const bad = ITEMS.filter(i => i.kind === "acronym" && !E.checkExpansion(i.acr.f, i.acr.f)).map(i => i.acr.a);
  assert.deepEqual(bad, []);
});

test("every card type is built from the content", () => {
  const k = t => ITEMS.filter(i => i.kind === t).length;
  assert.equal(k("acronym"), G.PBQ.acr.length);
  assert.equal(k("port"), G.PBQ.ports.length);
  assert.equal(ITEMS.filter(i => i.kind === "mc").reduce((n, i) => n + i.members.length, 0), G.PBQ.mc.length, "every MC question belongs to exactly one card");
  assert.ok(k("pbqrow") > 300, "grid PBQ rows become cards");
  assert.ok(k("pbq") >= 5, "ordering and select-all PBQs become cards");
  assert.ok(!ITEMS.some(i => i.kind === "pbqrow" && i.q.term), "terminal PBQs stay whole");
  assert.equal(new Set(ITEMS.map(i => i.id)).size, ITEMS.length, "ids are unique");
});

test("new material mixes acronyms, ports, PBQ steps and every domain", () => {
  const q = E.buildQueue({ items: ITEMS, cards: {}, now: at("2026-12-17T09:00:00"), plan: E.plan(17), budgetSec: 3600, cap: null, hist: {}, contrasts: CONTRASTS }).queue;
  const kinds = new Set(q.map(id => id.split(":")[0]));
  for (const k of ["acr", "port", "mc", "pbqrow"]) assert.ok(kinds.has(k), `queue has ${k}`);
  const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));
  const doms = new Set(q.map(id => byId[id].domain).filter(Boolean));
  assert.equal(doms.size, 5);
});

test("ports and services: every port can be answered both ways", () => {
  for (const p of G.PBQ.ports) {
    assert.ok(E.checkPort(p.p, p.p), `port ${p.p}`);
    assert.ok(E.checkService(p.s.split("/")[0], p.s), `service ${p.s}`);
  }
  assert.ok(E.checkPort("21 20", "20, 21"));
  assert.ok(!E.checkPort("21", "20, 21"));
  assert.ok(E.checkService("scp", "SSH / SFTP / SCP"));
  assert.ok(!E.checkService("telnet", "SSH / SFTP / SCP"));
});

test("PBQ rows grade each column, numbers with tolerance", () => {
  const grid = ITEMS.find(i => i.kind === "pbqrow" && i.q.cols.length > 1);
  const r = grid.q.rows[grid.ri];
  assert.deepEqual(E.checkRow(grid.q, grid.ri, r.a), r.a.map(() => true));
  assert.equal(E.checkRow(grid.q, grid.ri, r.a.map(() => "nope")).some(Boolean), false);
  const num = ITEMS.find(i => i.kind === "pbqrow" && typeof i.q.rows[i.ri].a.find(a => typeof a === "number") === "number");
  if (num) {
    const vals = num.q.rows[num.ri].a.map(a => typeof a === "number" ? "$" + a.toLocaleString("en-US") : a);
    assert.ok(E.checkRow(num.q, num.ri, vals).every(Boolean), "numbers accept $ and commas");
  }
});

test("reworded versions rotate with each review and keep the answer", () => {
  const it = ITEMS.find(i => i.kind === "mc" && Array.isArray(i.q.variants));
  assert.ok(it, "some questions have versions");
  const seen = [0, 1, 2, 3].map(r => E.pickVersion(it.q, r ? { r } : undefined));
  assert.equal(seen[0].n, 0); assert.equal(seen[1].n, 1); assert.equal(seen[2].n, 2); assert.equal(seen[3].n, 0);
  assert.notEqual(seen[1].q.q, it.q.q);
  assert.deepEqual(seen[1].q.o, it.q.o); assert.equal(seen[1].q.a, it.q.a);
});

test("full PBQs: rating from score and time; the next one is due and from the weakest domain", () => {
  assert.equal(E.ratePbq(1, 100, 4), 3); assert.equal(E.ratePbq(1, 400, 4), 2);
  assert.equal(E.ratePbq(0.8, 100, 4), 2); assert.equal(E.ratePbq(0.5, 100, 4), 1);
  const bank = G.PBQ.bank, now = at("2026-12-17T09:00:00");
  const q = E.nextFullPbq(bank, {}, now, [3, 4, 2, 5, 1]);
  assert.equal(q.domain, 3);
  const cards = {}; bank.filter(b => b.domain === 3).forEach(b => { cards["pbqfull:" + b.id] = E.review(undefined, 3, now, E.plan(17)); });
  assert.equal(E.nextFullPbq(bank, cards, now, [3, 4, 2, 5, 1]).domain, 4, "domain 3 is done for now");
});

test("tuning recovers a learner's real starting memory from history", () => {
  // Simulate someone whose new cards rated Good are remembered for ~6 days (default ≈ 2.3).
  const trueS = 6, w = E.DEFAULT_W, rows = [];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) {
    const t = 1 + Math.floor(rnd() * 10), recalled = rnd() < E.recallAt(t, trueS, w);
    const t0 = Date.UTC(2026, 11, 1, 9) + i * 60000;
    rows.push({ card_id: "c" + i, rating: 3, at: t0 }, { card_id: "c" + i, rating: recalled ? 3 : 1, at: t0 + t * E.DAY });
  }
  const res = E.tune(rows);
  assert.ok(Math.abs(res.w[2] - trueS) / trueS < 0.25, `fitted ${res.w[2]} vs true ${trueS}`);
  assert.ok(res.fitted[1].kept && res.fitted[4].kept, "ratings without data keep defaults");
  assert.ok(res.w[3] >= res.w[2], "Easy never starts below Good");
  // Too little data: nothing changes.
  const few = E.tune(rows.slice(0, 6));
  assert.deepEqual(few.w, E.DEFAULT_W);
  // Tuned parameters are accepted by the scheduler.
  const rec = E.review(undefined, 3, at("2026-12-17T09:00:00"), Object.assign(E.plan(40), { w: res.w }));
  assert.ok((new Date(rec.due) - at("2026-12-17T09:00:00")) / E.DAY > 4);
});

test("prediction check groups reviews by predicted recall", () => {
  const out = E.predictionCheck([{ predicted: 0.95, correct: true }, { predicted: 0.92, correct: false }, { predicted: 0.5, correct: false }, { predicted: null, correct: true }]);
  assert.equal(out.length, 2);
  assert.equal(out.find(b => b.range.startsWith("90")).actual, 0.5);
});

test("predicted recall falls as time passes", () => {
  const p = E.plan(17), t0 = at("2026-12-17T09:00:00");
  const rec = E.review(undefined, E.RATING.good, t0, p);
  const r1 = E.retrievability(rec, new Date(+t0 + E.DAY), p), r5 = E.retrievability(rec, new Date(+t0 + 5 * E.DAY), p);
  assert.ok(r1 > 0.9 && r1 <= 1, `day 1: ${r1}`);
  assert.ok(r5 < r1 && r5 > 0.3, `day 5: ${r5}`);
  assert.equal(E.retrievability(undefined, t0, p), 0);
});

test("concepts: same objective + same short answer share one card, and rotate questions", () => {
  const siem = ITEMS.find(i => i.id === "kc:4.4:siem");
  assert.ok(siem, "SIEM questions in 4.4 form a concept");
  assert.equal(siem.members.length, 2);
  assert.ok(siem.links.includes("acr:SIEM"), "linked to the SIEM acronym card");
  const shown = [0, 1, 2, 3].map(r => E.pickMember(siem, r ? { r } : undefined).member.id);
  assert.notEqual(shown[0], shown[1]); assert.equal(shown[0], shown[2]);
  // No concept mixes objectives or uses long or numeric answers.
  for (const it of ITEMS.filter(i => i.members && i.members.length > 1)) {
    assert.equal(new Set(it.members.map(q => q.obj)).size, 1, it.id);
    assert.ok(it.concept.split(" ").length <= 4 && !/^[\d ]+$/.test(it.concept), it.id);
  }
  assert.equal(E.conceptKey({ obj: "5.2", o: ["$40,000", "x"], a: 0 }), null, "numbers are never a concept");
  assert.equal(E.conceptKey({ obj: "5.2", o: ["Disable NTLM where possible and use Kerberos", "x"], a: 0 }), null, "long answers aren't either");
});

test("acronym links come from capitalised tokens and skip ambiguous ones", () => {
  const idx = E.acronymIndex(G.PBQ.acr);
  assert.deepEqual(E.acronymsIn("Use a CASB with DLP", idx).sort(), ["acr:CASB", "acr:DLP"]);
  assert.deepEqual(E.acronymsIn("MAC filtering", idx), [], "MAC has two meanings, so no link");
  assert.deepEqual(E.acronymsIn("a casb", idx), [], "lower-case words aren't acronyms");
});

test("overthinking a miss counts as Hard, not Again", () => {
  assert.equal(E.rate({ correct: false, confidence: "sure", kind: "mc", tag: "overthought" }), 2);
  assert.equal(E.rate({ correct: false, confidence: "sure", kind: "mc", tag: "gap" }), 1);
});

test("follow-ups: each tag brings back the right cards", () => {
  const now = at("2026-12-17T09:00:00"), byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));
  const base = { items: ITEMS, cards: {}, contrasts: CONTRASTS, now, acr: G.PBQ.acr };
  // Confident miss: the same card, from tomorrow.
  const rto = byId["acr:RTO"];
  const conf = E.followUps({ ...base, it: rto, correct: false, confidence: "sure" });
  assert.equal(conf[0].id, "acr:RTO"); assert.ok(new Date(conf[0].nb) > now);
  // Mixed it up on an acronym: its look-alike.
  assert.ok(E.followUps({ ...base, it: rto, tag: "mixup", correct: false, confidence: "unsure" }).some(f => f.id === "acr:RPO"));
  // Mixed it up on a question: the acronym you picked and the right one.
  const siem = byId["kc:4.4:siem"];
  const mix = E.followUps({ ...base, it: siem, tag: "mixup", correct: false, confidence: "unsure", chosenText: "SOAR" }).map(f => f.id);
  assert.ok(mix.includes("acr:SOAR") && mix.includes("acr:SIEM"), mix.join());
  // Misread the question: up to two other BEST/FIRST questions in the same objective.
  const q = ITEMS.find(i => i.kind === "mc" && i.obj === "4.8");
  const qual = E.followUps({ ...base, it: q, tag: "qualifier", correct: false, confidence: "unsure" });
  assert.ok(qual.length >= 1 && qual.length <= 2 && qual.every(f => byId[f.id].obj === "4.8" && f.id !== q.id));
  // Didn't know it, on a PBQ step: a neighbouring row of the same PBQ.
  const row = ITEMS.find(i => i.kind === "pbqrow" && i.ri === 0);
  assert.ok(E.followUps({ ...base, it: row, tag: "gap", correct: false, confidence: "guess" }).some(f => f.id === `pbqrow:${row.q.id}:1`));
  // Correct answers queue nothing.
  assert.equal(E.followUps({ ...base, it: rto, tag: "mixup", correct: true, confidence: "sure" }).length, 0);
});

test("queue: follow-ups go in after due cards, wait for their start time, and skip new cards in the final phase", () => {
  const now = at("2026-12-17T09:00:00"), p = E.plan(17);
  const late = "acr:" + G.PBQ.acr.filter(a => !a.k).map(a => a.a).sort().pop();     // never picked as new today
  const early = "acr:" + G.PBQ.acr.filter(a => !a.k).map(a => a.a).sort().slice(-2)[0];
  const boosts = { [early]: { why: "mixup", nb: now.toISOString() }, [late]: { why: "confident", nb: "2026-12-18T00:00:00.000Z" } };
  const q = E.buildQueue({ items: ITEMS, cards: {}, now, plan: p, budgetSec: 900, cap: null, hist: {}, contrasts: {}, boosts });
  assert.ok(q.queue.includes(early)); assert.ok(!q.queue.includes(late), "not before tomorrow");
  assert.equal(q.boosted, 1);
  const fin = E.buildQueue({ items: ITEMS, cards: {}, now, plan: E.plan(3), budgetSec: 900, cap: null, hist: {}, contrasts: {}, boosts });
  assert.equal(fin.queue.length, 0, "no new cards in the final phase, even as follow-ups");
});

test("follow-ups are capped per session, confident misses first", () => {
  const now = at("2026-12-17T09:00:00"), boosts = {};
  ITEMS.filter(i => i.kind === "acronym").slice(0, 30).forEach((i, n) => { boosts[i.id] = { why: n === 29 ? "confident" : "linked", nb: now.toISOString() }; });
  const q = E.buildQueue({ items: ITEMS, cards: {}, now, plan: E.plan(17), budgetSec: 3600, cap: null, hist: {}, contrasts: {}, boosts });
  assert.equal(q.boosted, 12);
  const confidentId = Object.keys(boosts).find(k => boosts[k].why === "confident");
  assert.ok(q.queue.includes(confidentId));
});
