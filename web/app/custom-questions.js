// Load cached user-created questions into the banks
// (Moved out of index.html so the site works under a strict Content-Security-Policy: script-src 'self'.)
(() => {
  let rows = [];
  try { rows = JSON.parse(localStorage.getItem("sp:__custom") || "[]"); } catch (e) { return; }
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const paras = t => String(t || "").split(/\n+/).filter(x => x.trim()).map(x => `<p>${esc(x)}</p>`).join("");
  for (const r of rows) {
    try {
      const d = r.data || {}, base = { id: "u-" + r.id, domain: r.domain, level: r.level, custom: true, author: r.author, vis: r.vis };
      if (/^[1-5]\.[1-9]$/.test(d.obj || "") && +d.obj[0] === r.domain) base.obj = d.obj;
      if (r.kind === "mc") PBQ.addMC(r.domain, [Object.assign(base, { q: d.q, o: d.o, a: d.a, e: d.e })]);
      else if (r.kind === "pbq-match") PBQ.add([Object.assign(base, { type: "grid", title: d.title, scenario: paras(d.scenario), log: d.log || undefined, task: d.task,
        cols: [d.col || "Answer"], opts: [d.options], rows: (d.rows || []).map(x => ({ l: x.l, a: [x.a], w: x.w || "" })), explain: d.explain, time: 4 })]);
      else if (r.kind === "pbq-order") PBQ.add([Object.assign(base, { type: "order", title: d.title, scenario: paras(d.scenario), log: d.log || undefined, task: d.task,
        items: d.items, explain: d.explain, time: 3 })]);
    } catch (e) { /* skip a bad cached row rather than break the app */ }
  }
})();
