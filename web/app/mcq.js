// Multiple choice
// (Moved out of index.html so the site works under a strict Content-Security-Policy: script-src 'self'.)
// ---------------- Multiple choice ----------------
const MC = (() => {
  const BANK = PBQ.mc;
  let stats = store.get("mcq-stats", {});      // id -> {s: seen, c: correct, l: last result (1/0)}
  let prefs = Object.assign({doms:[1,2,3,4,5], n:25, mode:"study", pool:"all", levels:["easy","medium","hard"], obj:""}, store.get("mcq-prefs", {}));
  let S = null, tick = null;                  // current session

  const saveStats = () => store.set("mcq-stats", stats);
  const isMulti = q => Array.isArray(q.a);
  const correctSet = q => isMulti(q) ? [...q.a].sort() : [q.a];
  const same = (a,b) => a.length===b.length && [...a].sort().every((v,i)=>v===[...b].sort()[i]);
  const acc = list => { let s=0,c=0; list.forEach(q=>{const t=stats[q.id]; if(t){s+=t.s;c+=t.c}}); return s? c/s : null; };
  const pct = x => x==null ? "—" : Math.round(x*100)+"%";
  const barCls = x => x==null?"":x>=.8?"":x>=.65?"mid":"low";
  const fmt = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;

  function score(){
    const seen = BANK.filter(q=>stats[q.id]).length;
    const a=acc(BANK); $("#score").textContent = seen ? `${seen} / ${BANK.length} seen${a==null?"":" · "+pct(a)}` : "";
  }

  function pool(){
    return BANK.filter(q=>prefs.doms.includes(q.domain) && prefs.levels.includes(lvl(q)) && (!prefs.obj || q.obj===prefs.obj)).filter(q=>{
      const t=stats[q.id];
      if(prefs.pool==="unseen") return !t;
      if(prefs.pool==="missed") return t && t.l===0;
      if(prefs.pool==="weak") return t && t.c/t.s < .7;
      return true;
    });
  }

  function home(){
    clearInterval(tick); score();
    const doms=[1,2,3,4,5].map(d=>{
      const qs=BANK.filter(q=>q.domain===d), a=acc(qs), seen=qs.filter(q=>stats[q.id]).length;
      return `<label class="dom"><input type="checkbox" data-dom="${d}" ${prefs.doms.includes(d)?"checked":""}><span class="nm">${esc(DOMAINS[d])}<div class="muted">${seen} of ${qs.length} seen</div></span><span class="bar"><i class="${barCls(a)}" style="width:${a==null?0:Math.round(a*100)}%"></i></span><span class="stat">${pct(a)} correct</span></label>`;
    }).join("");
    const r=(name,val,label)=>`<label><input type="radio" name="${name}" value="${val}" ${String(prefs[name])===String(val)?"checked":""}> ${label}</label>`;
    $("#main").innerHTML = `
      <h2>Multiple-choice practice</h2>
      <p class="muted">${BANK.length} questions in the bank. Your accuracy is tracked per question in this browser, so “missed” and “weak” pools always target what you need most.</p>
      <div class="card"><h3>Domains</h3><div class="doms">${doms}</div></div>
      <div class="card"><h3>Exam objective</h3><div class="row" style="align-items:center"><select id="mcobj" style="max-width:520px"><option value="">All objectives</option>${[1,2,3,4,5].map(d=>`<optgroup label="${esc(DOMAINS[d])}">${Object.keys(OBJECTIVES).filter(k=>+k[0]===d).map(k=>{const qs=BANK.filter(q=>q.obj===k);return `<option value="${k}" ${prefs.obj===k?"selected":""}>${k} ${esc(OBJECTIVES[k])} (${qs.length} · ${pct(acc(qs))})</option>`}).join("")}</optgroup>`).join("")}</select>${prefs.obj?`<span class="chip obj">Drilling ${prefs.obj} only</span>`:""}</div></div>
      <div class="card"><h3>Difficulty</h3><div class="levels">
        ${["hard","medium","easy"].filter(l=>BANK.some(q=>lvl(q)===l)).map(l=>{const qs=BANK.filter(q=>lvl(q)===l);const a=acc(qs);return `<label><input type="checkbox" data-lvl="${l}" ${prefs.levels.includes(l)?"checked":""}> <span class="chip lvl-${l}">${LEVELS[l]}</span> <span class="muted">${qs.length} questions · ${pct(a)} correct</span></label>`}).join("")}
        <button class="btn" data-mc="hardonly" style="padding:5px 12px;margin-left:auto">Hard only — cram mode</button>
      </div></div>
      <div class="card"><h3>Mode</h3><div class="row">
        ${r("mode","study","<b>Study</b> — explanation after every question")}
        ${r("mode","exam","<b>Exam sim</b> — timed (1 min/question), results at the end")}
      </div></div>
      <div class="card"><h3>Question pool</h3><div class="row">
        ${r("pool","all","All")}${r("pool","unseen","Not seen yet")}${r("pool","missed","Missed last time")}${r("pool","weak","Below 70%")}
      </div></div>
      <div class="card"><h3>Number of questions</h3><div class="row">
        ${[10,25,50,90,9999].map(n=>r("n",n,n===9999?"All":n)).join("")}
      </div></div>
      <div class="actions"><button class="btn primary" data-mc="start">Start</button><span class="muted" id="poolinfo"></span>
        <button class="btn" data-mc="resetstats" style="margin-left:auto">Reset multiple-choice stats</button></div>`;
    info();
  }
  function info(){ const p=pool(); const el=$("#poolinfo"); if(el) el.textContent = `${p.length} question${p.length===1?"":"s"} match these settings.`; }

  function start(qs){
    qs = qs || shuffle(pool()).slice(0, prefs.n);
    if(!qs.length){ $("#poolinfo").textContent="No questions match — choose more domains or a different pool."; return; }
    S = { mode: prefs.mode, i: 0, start: Date.now(), limit: qs.length*60,
          items: qs.map(q=>({q, order: shuffle(q.o.map((_,k)=>k)), sel: [], done:false, flag:false})) };
    if(S.mode==="exam"){ clearInterval(tick); tick=setInterval(()=>{ const left=S.limit-Math.floor((Date.now()-S.start)/1000); const t=$("#mctimer"); if(t){t.textContent=fmt(Math.max(0,left)); t.className="timer"+(left<120?" crit":left<300?" warn":"");} if(left<=0) finish(); },1000); }
    show();
  }

  function show(){
    const it=S.items[S.i], q=it.q, multi=isMulti(q), need=multi?q.a.length:1;
    const reveal = S.mode==="study" && it.done;
    const cs = correctSet(q);
    const opts = it.order.map(k=>{
      let cls=""; if(reveal){ if(cs.includes(k)) cls="ok"; else if(it.sel.includes(k)) cls="bad"; }
      return `<li><label class="opt ${cls}"><input type="${multi?"checkbox":"radio"}" name="mcopt" value="${k}" ${it.sel.includes(k)?"checked":""} ${reveal?"disabled":""}><span>${esc(q.o[k])}</span></label></li>`;
    }).join("");
    const right = it.done && same(it.sel, cs);
    const letter = k => String.fromCharCode(65+it.order.indexOf(k));
    const fb = reveal ? `<div class="feedback ${right?"pass":"fail"}" role="status"><p class="verdict">${right?"✓ Correct":`✕ Not quite — the answer ${multi?"is":"is"} ${cs.map(letter).join(" + ")}`}</p>
      <div class="fb-body"><div class="overline">Explanation</div><p><b>${multi?"Answers":"Answer"}:</b> ${cs.map(k=>`${letter(k)}. ${esc(q.o[k])}`).join(" · ")}</p><p>${esc(q.e)}</p>${whyOthers(q,it,cs,right)}
      <div class="fb-foot">${LEARN.link(q.obj)}<button class="linkbtn" data-ccreview="${q.domain}">Review ${esc(DOMAINS[q.domain].replace(/^\d\.0 /,""))} in the Crash course →</button></div></div></div>` : "";
    let btns;
    if(S.mode==="study") btns = it.done
      ? `<button class="btn primary" data-mc="next">${S.i===S.items.length-1?"See results":"Next question →"}</button>`
      : `<button class="btn primary" data-mc="submit" ${it.sel.length?"":"disabled"}>Submit</button><button class="btn" data-mc="skip">Skip</button>`;
    else btns = `<button class="btn" data-mc="prev" ${S.i===0?"disabled":""}>← Previous</button><button class="btn ${it.flag?"flag-on":""}" data-mc="flag">${it.flag?"⚑ Flagged":"⚐ Flag for review"}</button><button class="btn primary" data-mc="next">${S.i===S.items.length-1?"Review & finish":"Next →"}</button>`;
    const gridNav = S.mode==="exam" ? `<div class="grid-nav">${S.items.map((x,k)=>`<button data-mcjump="${k}" class="${x.sel.length?"ans":""} ${k===S.i?"cur":""} ${x.flag?"fl":""}">${k+1}</button>`).join("")}</div>` : "";
    const nOk=S.items.filter(x=>x.done&&same(x.sel,correctSet(x.q))).length, nBad=S.items.filter(x=>x.done&&!same(x.sel,correctSet(x.q))).length;
    const segCls=(x,k)=>k===S.i?"cur":S.mode==="exam"?(x.sel.length?"ans":""):x.done?(same(x.sel,correctSet(x.q))?"ok":"bad"):k<S.i?"skip":"";
    const segs = S.items.length<=60 ? `<div class="segs" aria-hidden="true">${S.items.map((x,k)=>`<i class="${segCls(x,k)}"></i>`).join("")}</div>`
      : `<div class="segs cont" aria-hidden="true"><b style="width:${Math.round((S.i+1)/S.items.length*100)}%"></b></div>`;
    const sess = `<div class="sessbar">${segs}<div class="sessmeta"><span>${S.i+1} of ${S.items.length}</span>${S.mode==="study"?`<span><span class="dot dot-ok"></span>${nOk} correct<span class="dot-bad"></span>${nBad} missed</span>`:`<span>${S.items.filter(x=>x.sel.length).length} answered${S.items.some(x=>x.flag)?` · ${S.items.filter(x=>x.flag).length} flagged`:""}</span>`}</div></div>`;
    const keys = `<span class="keys"><span><kbd>A</kbd>–<kbd>${String.fromCharCode(64+Math.min(it.order.length,9))}</kbd> choose</span>${S.mode==="study"?`<span><kbd>Enter</kbd> ${it.done?"next":"submit"}</span>`:`<span><kbd>←</kbd><kbd>→</kbd> move</span><span><kbd>F</kbd> flag</span>`}</span>`;
    $("#main").innerHTML = `${sess}
      <div class="meta"><span class="chip">Question ${S.i+1} of ${S.items.length}</span>${lvlChip(q)}<span class="chip dom">${esc(DOMAINS[q.domain])}</span>${objChip(q)}${S.mode==="exam"?`<span class="chip">Time left <b id="mctimer" class="timer">${fmt(Math.max(0,S.limit-Math.floor((Date.now()-S.start)/1000)))}</b></span>`:""}${it.flag?'<span class="chip flagged">Flagged</span>':""}</div>
      <p class="qtext">${esc(q.q)}${multi&&!/choose/i.test(q.q)?` <span class="muted">(Choose ${["","one","two","three","four"][need]||need}.)</span>`:""}</p>
      <ul class="opts">${opts}</ul>${fb}
      <div class="actions">${btns}<button class="btn" data-mc="quit" style="margin-left:auto">${S.mode==="exam"?"Finish now":"End session"}</button></div>${gridNav}
      <p class="tip">${S.mode==="study"?"Tip: read the explanation even when you get it right — it often covers why the other options are wrong.":"Exam sim: no feedback until the end, just like the real test. Flag anything you want to revisit."}${keys}</p>`;
    window.scrollTo(0,0);
  }

  // Optional data: q.w = ["why option 0 is wrong", ...] (same order as q.o). Hidden when a question has none.
  function whyOthers(q,it,cs,right){
    if(!Array.isArray(q.w)) return "";
    const rows=it.order.filter(k=>!cs.includes(k)&&q.w[k]).map(k=>`<li><b>${String.fromCharCode(65+it.order.indexOf(k))}. ${esc(q.o[k])}</b> — ${esc(q.w[k])}</li>`);
    return rows.length?`<details class="whyopts" ${right?"":"open"}><summary>Why the other options are wrong</summary><ul>${rows.join("")}</ul></details>`:"";
  }
  function review(){
    const qs=shuffle(BANK.filter(q=>stats[q.id]&&stats[q.id].l===0)).slice(0,50);
    if(!qs.length) return false; prefs.mode="study"; start(qs); return true;
  }
  function readSel(){ const it=S.items[S.i]; it.sel=[...document.querySelectorAll('input[name=mcopt]:checked')].map(x=>+x.value); }
  function record(it){ DAILY.bump(it.sel.length?1:0); const ok=same(it.sel,correctSet(it.q)); const t=stats[it.q.id]||{s:0,c:0,l:0}; t.s++; if(ok)t.c++; t.l=ok?1:0; stats[it.q.id]=t;
    window.CLOUD&&CLOUD.log({question_id:it.q.id, kind:"mc", domain:it.q.domain, level:lvl(it.q), correct:ok, score:ok?1:0, source:S.mode==="exam"?"exam":"study"}); return ok; }

  function finish(){
    clearInterval(tick);
    if(S.mode==="exam"){ readSel(); S.items.forEach(it=>{ it.done=true; record(it); }); saveStats(); }
    const done=S.items.filter(it=>it.done), right=done.filter(it=>same(it.sel,correctSet(it.q)));
    const p = done.length? right.length/done.length : 0;
    const secs=Math.floor((Date.now()-S.start)/1000);
    const byDom=[1,2,3,4,5].map(d=>{const xs=done.filter(it=>it.q.domain===d); if(!xs.length) return ""; const r=xs.filter(it=>same(it.sel,correctSet(it.q))).length; return `<div class="dom" style="cursor:default"><span class="nm">${esc(DOMAINS[d])}</span><span class="bar"><i class="${barCls(r/xs.length)}" style="width:${Math.round(r/xs.length*100)}%"></i></span><span class="stat">${r} / ${xs.length}</span></div>`}).join("");
    const wrong=done.filter(it=>!same(it.sel,correctSet(it.q)));
    const list=(S.mode==="exam"?done:wrong).map((it,k)=>{const q=it.q,cs=correctSet(q),ok=same(it.sel,cs);return `<div class="review"><div class="muted">${esc(DOMAINS[q.domain])}</div><b>${esc(q.q)}</b>
      <div class="yours" style="color:${ok?"var(--ok)":"var(--bad)"}">${ok?"✓":"✗"} Your answer: ${it.sel.length?it.sel.map(x=>esc(q.o[x])).join(" + "):"(blank)"}</div>
      ${ok?"":`<div class="yours" style="color:var(--ok)">Correct: ${cs.map(x=>esc(q.o[x])).join(" + ")}</div>`}<p class="muted" style="margin:6px 0 0">${esc(q.e)}</p></div>`}).join("");
    $("#main").innerHTML = `
      <h2>Results</h2>
      <div class="card"><p class="big" style="color:${p>=.83?"var(--ok)":"var(--bad)"}">${Math.round(p*100)}%</p>
      <p class="muted">${right.length} of ${done.length} correct · ${fmt(secs)} elapsed. Aim for 85%+ on practice sets; the real exam's passing score is 750 on a 100–900 scale.</p></div>
      <div class="card"><h3>By domain</h3><div class="doms">${byDom||'<span class="muted">No questions answered.</span>'}</div></div>
      <div class="actions">${wrong.length?`<button class="btn primary" data-mc="retrymissed">Retry the ${wrong.length} missed</button>`:""}<button class="btn" data-mc="home">New session</button></div>
      <div class="card"><h3>${S.mode==="exam"?"Full review":"Questions to review"}</h3>${list||'<p class="muted">Nothing missed. Nice work.</p>'}</div>`;
    S.wrong = wrong.map(it=>it.q); score(); window.scrollTo(0,0);
  }

  document.addEventListener("click", e=>{
    const j=e.target.closest("[data-mcjump]"); if(j&&S){ readSel(); S.i=+j.dataset.mcjump; return show(); }
    const b=e.target.closest("[data-mc]"); if(!b) return;
    const act=b.dataset.mc;
    if(act==="start") return start();
    if(act==="home") return home();
    if(act==="resetstats"){ stats={}; saveStats(); return home(); }
    if(act==="hardonly"){ prefs.levels=["hard"]; store.set("mcq-prefs",prefs); return home(); }
    if(act==="retrymissed"){ const m=S.wrong; prefs.mode="study"; return start(shuffle(m)); }
    if(!S) return;
    const it=S.items[S.i];
    if(act==="submit"){ readSel(); if(!it.sel.length) return; it.done=true; record(it); saveStats(); score(); return show(); }
    if(act==="skip"||act==="next"){ if(S.mode==="exam") readSel(); if(S.i<S.items.length-1){S.i++; return show();} return finish(); }
    if(act==="prev"){ readSel(); S.i=Math.max(0,S.i-1); return show(); }
    if(act==="flag"){ readSel(); it.flag=!it.flag; return show(); }
    if(act==="quit") return finish();
  });
  document.addEventListener("change", e=>{
    const t=e.target;
    if(t.name==="mcopt"){ const sb=document.querySelector("[data-mc=submit]"); if(sb) sb.disabled=!document.querySelector("input[name=mcopt]:checked"); return; }
    if(t.dataset && t.dataset.dom){ const d=+t.dataset.dom; prefs.doms = t.checked ? [...new Set([...prefs.doms,d])] : prefs.doms.filter(x=>x!==d); }
    else if(t.dataset && t.dataset.lvl){ const l=t.dataset.lvl; prefs.levels = t.checked ? [...new Set([...prefs.levels,l])] : prefs.levels.filter(x=>x!==l); }
    else if(["mode","pool","n"].includes(t.name)){ prefs[t.name] = t.name==="n" ? +t.value : t.value; }
    else if(t.id==="mcobj"){ prefs.obj=t.value; if(prefs.obj){ const d=+prefs.obj[0]; if(!prefs.doms.includes(d)) prefs.doms=[...prefs.doms,d]; } store.set("mcq-prefs",prefs); return home(); }
    else return;
    store.set("mcq-prefs",prefs); info();
  });
  document.addEventListener("keydown", e=>{
    if(!S || TAB!=="mcq" || e.ctrlKey || e.metaKey || e.altKey || !document.querySelector("input[name=mcopt]")) return;
    const tg=e.target; if(tg.matches && tg.matches("input[type=text],input[type=search],textarea,select")) return;
    const it=S.items[S.i], k=e.key.toLowerCase();
    let n=-1; if(/^[1-9]$/.test(k)) n=+k-1; else if(/^[a-i]$/.test(k) && !(k==="f"&&S.mode==="exam")) n=k.charCodeAt(0)-97;
    if(n>=0 && n<it.order.length){ const inp=document.querySelectorAll("input[name=mcopt]")[n]; if(inp && !inp.disabled){ e.preventDefault(); if(inp.type==="checkbox") inp.checked=!inp.checked; else inp.checked=true; inp.dispatchEvent(new Event("change",{bubbles:true})); inp.focus({preventScroll:true}); } return; }
    if(tg.closest && tg.closest("button")) return;   // Enter on a focused button already clicks it
    const click=sel=>{ const b=document.querySelector(sel); if(b && !b.disabled){ e.preventDefault(); b.click(); } };
    if(k==="enter") return click(it.done||S.mode==="exam" ? "[data-mc=next]" : "[data-mc=submit]");
    if(S.mode==="exam"){ if(k==="f") return click("[data-mc=flag]"); if(k==="arrowright") return click("[data-mc=next]"); if(k==="arrowleft") return click("[data-mc=prev]"); }
  });
  // Lets the practice exam record results into the same per-question stats
  function rec(q, ok, counted=true, source="exam"){ DAILY.bump(counted?1:0); const t=stats[q.id]||{s:0,c:0,l:0}; t.s++; if(ok)t.c++; t.l=ok?1:0; stats[q.id]=t; saveStats();
    window.CLOUD&&CLOUD.log({question_id:q.id, kind:"mc", domain:q.domain, level:lvl(q), correct:ok, score:ok?1:0, source}); }
  function preset(o){ Object.assign(prefs, {obj:""}, o); store.set("mcq-prefs", prefs); }
  return { home, rec, same, correctSet, preset, review, missed:()=>BANK.filter(q=>stats[q.id]&&stats[q.id].l===0).length };
})();
