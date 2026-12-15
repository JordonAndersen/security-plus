// Core: footer render, storage, tabs, performance-based questions, simulated terminal
// (Moved out of index.html so the site works under a strict Content-Security-Policy: script-src 'self'.)
document.getElementById("site-foot").innerHTML = siteFooter();
const DOMAINS = {1:"1.0 General Security Concepts",2:"2.0 Threats, Vulnerabilities & Mitigations",3:"3.0 Security Architecture",4:"4.0 Security Operations",5:"5.0 Program Management & Oversight"};
const Q = [...PBQ.bank].sort((a,b)=>a.domain-b.domain);
// Browser storage, namespaced with "sp:" (older un-prefixed keys are migrated on first read).
// Every write also notifies the cloud layer (app/cloud.js), which syncs it when signed in.
const STORE_PREFIX = "sp:";
const store = {
  get(k,d){ try{ let r=localStorage.getItem(STORE_PREFIX+k);
      if(r===null){ const old=localStorage.getItem(k); if(old!==null){ localStorage.setItem(STORE_PREFIX+k,old); localStorage.removeItem(k); r=old; } }
      return r===null ? d : (JSON.parse(r) ?? d); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem(STORE_PREFIX+k,JSON.stringify(v)); }catch(e){} if(window.CLOUD) CLOUD.changed(k,v); }
};
// Daily goal: questions answered per local day (kept 60 days; synced like other progress)
const DAILY = window.DAILY = {
  today(d=new Date()){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); },
  log(){ return store.get("daily-log",{}); },
  goal(){ return +store.get("daily-goal",20) || 20; },
  count(){ return this.log()[this.today()]||0; },
  bump(n=1){ if(!n) return; const l=this.log(), t=this.today(); l[t]=(l[t]||0)+n; const k=Object.keys(l).sort(); while(k.length>60) delete l[k.shift()]; store.set("daily-log",l); if(window.CLOUD&&CLOUD.renderAcct) CLOUD.renderAcct(); },
  streak(){ const l=this.log(), g=this.goal(), d=new Date(); let k=0; if((l[this.today(d)]||0)<g) d.setDate(d.getDate()-1);
    while((l[this.today(d)]||0)>=g){ k++; d.setDate(d.getDate()-1); } return k; }
};
let status = store.get("pbq-status",{});
let cur = 0, timerStart = 0, timerId = null, orderState = [], multiOrder = [];
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const shuffle = a => {a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// ---- Simulated terminal for command-line PBQs ----
// A PBQ may include term: { prompt, intro, cmds: { "cmd|alias|alias": "output", ... } }.
// Matching ignores case and extra spaces. Built-ins: help, clear, history (↑/↓ also recall).
const TERM = (() => {
  const logs = {}, hist = {}, hpos = {};
  const norm = c => c.trim().replace(/\s+/g," ").toLowerCase();
  const table = q => { if(q.__t) return q.__t; const t={}; for(const [k,v] of Object.entries(q.term.cmds)) k.split("|").forEach(a=>t[norm(a)]=v); return q.__t=t; };
  const find = id => Q.find(x=>x.id===id);
  function html(q){
    if(!q.term) return "";
    if(!logs[q.id]) logs[q.id] = [`<span class="t-dim">${esc(q.term.intro||"Type 'help' to list the commands available in this simulation.")}</span>`];
    return `<div class="term" data-term="${esc(q.id)}"><div class="term-out">${logs[q.id].join("\n")}</div>
      <div class="term-in"><span class="t-prompt">${esc(q.term.prompt||"$")}</span><input type="text" spellcheck="false" autocomplete="off" autocapitalize="off" data-term-input="${esc(q.id)}" aria-label="Terminal command"></div></div>`;
  }
  function run(id, raw){
    const q=find(id); if(!q) return; const L=logs[id], c=norm(raw);
    L.push(`<span class="t-prompt">${esc(q.term.prompt||"$")}</span> ${esc(raw)}`);
    if(raw.trim()){ (hist[id]=hist[id]||[]).push(raw); hpos[id]=hist[id].length; }
    if(!c){}
    else if(c==="clear"||c==="cls"){ L.length=0; }
    else if(c==="help"||c==="?"){ L.push(`<span class="t-dim">Commands available in this simulation:</span>\n`+Object.keys(q.term.cmds).map(k=>"  "+esc(k.split("|")[0])).join("\n")); }
    else if(c==="history"){ L.push(esc((hist[id]||[]).map((h,i)=>`${i+1}  ${h}`).join("\n"))); }
    else { const out=table(q)[c]; L.push(out!==undefined ? esc(out) : `<span class="t-err">${esc(raw.trim().split(" ")[0])}: command not found in this simulation. Type 'help' to see what's available.</span>`); }
    const box=document.querySelector(`[data-term="${CSS.escape(id)}"] .term-out`); if(box){ box.innerHTML=L.join("\n"); box.scrollTop=box.scrollHeight; }
  }
  document.addEventListener("keydown", e=>{
    const inp=e.target.closest && e.target.closest("[data-term-input]"); if(!inp) return;
    const id=inp.dataset.termInput, h=hist[id]||[];
    if(e.key==="Enter"){ e.preventDefault(); run(id, inp.value); inp.value=""; }
    else if(e.key==="ArrowUp"&&h.length){ e.preventDefault(); hpos[id]=Math.max(0,(hpos[id]??h.length)-1); inp.value=h[hpos[id]]; }
    else if(e.key==="ArrowDown"&&h.length){ e.preventDefault(); hpos[id]=Math.min(h.length,(hpos[id]??h.length)+1); inp.value=h[hpos[id]]||""; }
  });
  document.addEventListener("click", e=>{ const t=e.target.closest(".term"); if(t && !e.target.closest("input") && !window.getSelection().toString()) t.querySelector("input").focus(); });
  return { html, run };
})();

// Difficulty: questions carry level "easy" | "medium" | "hard" (untagged = medium)
const LEVELS = {easy:"Easy", medium:"Medium", hard:"Hard"};
const lvl = q => q.level || "medium";
let pbqLevel = store.get("pbq-level","all");
const lvlOk = q => pbqLevel==="all" || lvl(q)===pbqLevel;
const visibleIdx = () => Q.map((q,i)=>i).filter(i=>lvlOk(Q[i]));
const lvlChip = q => `<span class="chip lvl-${lvl(q)}">${LEVELS[lvl(q)]}</span>` + (q.custom ? `<span class="chip chip-custom" title="User-created question">Custom · ${esc(q.author||"")}${q.vis&&q.vis!=="public"?" ("+esc(q.vis)+")":""}</span>` : "");

const objChip = q => q.obj && OBJECTIVES[q.obj] ? `<span class="chip obj" title="Exam objective ${q.obj}: ${esc(OBJECTIVES[q.obj])}">${q.obj} ${esc(OBJECTIVES[q.obj])}</span>` : "";
function renderNav(){
  const pass = Q.filter(q=>status[q.id]==="pass").length;
  $("#score").textContent = `${pass} / ${Q.length} passed`;
  const cnt = l => Q.filter(q=>l==="all"||lvl(q)===l).length;
  let html=`<div class="lvlfilter"><label class="muted" for="pbqlevel">Difficulty</label><select id="pbqlevel">${["all","hard","medium","easy"].filter(l=>l==="all"||cnt(l)>0).map(l=>`<option value="${l}" ${pbqLevel===l?"selected":""}>${l==="all"?"All":LEVELS[l]} (${cnt(l)})</option>`).join("")}</select></div>`, last=0;
  Q.forEach((q,i)=>{
    if(!lvlOk(q)) return;
    if(q.domain!==last){ const g=Q.filter(x=>x.domain===q.domain&&lvlOk(x)); html+=`<div class="grp"><span>${esc(DOMAINS[q.domain])}</span><span class="gp">${g.filter(x=>status[x.id]==="pass").length}/${g.length}</span></div>`; last=q.domain; }
    html+=`<button class="${i===cur?"active":""}" data-go="${i}"><span class="num ${status[q.id]||""}">${i+1}</span><span>${esc(q.title)}${lvl(q)==="hard"?' <span class="hardtag">Hard</span>':""}</span></button>`;
  });
  html += `<div class="tools"><button data-act="random">🎲 Random question</button><button data-act="unpassed">➜ Next not yet passed</button><button data-act="resetall">↺ Reset progress</button></div>`;
  $("#nav").innerHTML = html;
}
function go(i){cur=i;render();window.scrollTo(0,0);try{history.replaceState(null,"","#"+Q[i].id)}catch(e){}}
function randomQ(){const v=visibleIdx().filter(i=>i!==cur);if(!v.length)return;go(v[Math.floor(Math.random()*v.length)])}
function nextUnpassed(){for(let k=1;k<=Q.length;k++){const i=(cur+k)%Q.length;if(lvlOk(Q[i])&&status[Q[i].id]!=="pass")return go(i)}}
function nextVisible(){for(let k=1;k<=Q.length;k++){const i=(cur+k)%Q.length;if(lvlOk(Q[i]))return go(i)}}

function cellOpts(q,ri,ci){
  if(q.rowOpts && q.rowOpts[ri]) return q.rowOpts[ri];
  return q.opts[ci];
}

let diagVals = {};
function gridTable(q){
  return `<table><thead><tr><th>Item</th>${q.cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>`+
    q.rows.map((r,ri)=>`<tr><td class="lbl">${esc(r.l)}<div class="why">${esc(r.w||"")}</div></td>`+
      r.a.map((a,ci)=>{
        const opts = cellOpts(q,ri,ci);
        const ctl = !opts
          ? `<input type="text" inputmode="decimal" id="c${ri}_${ci}" placeholder="Enter value">`
          : `<select id="c${ri}_${ci}" required><option value="" disabled selected hidden>Choose…</option>${opts.map(o=>`<option>${esc(o)}</option>`).join("")}</select>`;
        return `<td data-h="${esc(q.cols[ci])}">${ctl}<div class="correct">✓ ${esc(a)}</div></td>`;
      }).join("")+`</tr>`).join("")+`</tbody></table>`;
}
function render(){
  renderNav();
  const q = Q[cur];
  const type = q.type||"grid";
  let body = "";
  if(type==="order"){
    orderState = shuffle(q.items.map((_,i)=>i));
    while(orderState.every((v,i)=>v===i)) orderState = shuffle(orderState);
    body = `<ul class="order" id="order"></ul>`;
  } else if(type==="multi"){
    multiOrder = shuffle(q.choices.map((_,i)=>i));
    body = `<ul class="multi">`+multiOrder.map(i=>{const c=q.choices[i];return `<li id="m${i}"><label><input type="checkbox" value="${i}"><span class="txt">${esc(c.t)}<div class="why">${c.c?"✓ Correct — ":"✗ Not correct — "}${esc(c.w)}</div></span></label></li>`}).join("")+`</ul>`;
  } else if(DIAG.isDiag(q)){
    diagVals = {}; DIAG.reset(q.id);
    body = DIAG.html(q, diagVals) + (q.rows ? `<p class="task" style="margin-top:28px">Follow-up questions</p>`+gridTable(q) : "");
  } else {
    body = gridTable(q);
  }
  $("#main").innerHTML = `
   <div class="mobile-nav"><select id="mnav">${Q.map((x,i)=>lvlOk(x)||i===cur?`<option value="${i}" ${i===cur?"selected":""}>${i+1}. ${esc(x.title)}${lvl(x)==="hard"?" [HARD]":""} ${status[x.id]==="pass"?"✓":status[x.id]==="fail"?"✗":""}</option>`:"").join("")}</select></div>
   <div class="meta"><span class="chip">PBQ ${cur+1} of ${Q.length}</span>${lvlChip(q)}<span class="chip dom">${esc(DOMAINS[q.domain])}</span>${objChip(q)}<span class="chip">Target: ~${q.time||3} min</span></div>
   <h2>${esc(q.title)}</h2>
   <div class="scenario">${q.scenario}${q.log?`<pre class="log">${esc(q.log)}</pre>`:""}</div>${TERM.html(q)}
   <p class="task">${esc(q.task)}</p>
   <div id="work">${body}<div class="explain"><b>Key takeaway:</b> ${esc(q.explain)}${q.obj?`<div style="margin-top:8px">${LEARN.link(q.obj)}</div>`:""}</div></div>
   <div class="actions sticky">
     <span class="answered" id="pbqans"></span>
     <button class="btn primary" data-act="check">Check answers</button>
     <button class="btn" data-act="reveal">Show answers</button>
     <button class="btn" data-act="reset">Reset</button>
     <button class="btn" data-act="next">Next →</button>
     <span class="timer" id="timer">0:00</span>
   </div>
   <div class="result" id="result"></div>
   <p class="tip">Exam tip: performance-based questions come first. On the real exam, flag them, finish the multiple choice, then come back. Partial credit is generally believed to apply, so fill in every field.</p>`;
  if(type==="order") drawOrder();
  pbqAnswered(); window.__pbqCounted=false;
  clearInterval(timerId); timerStart=Date.now();
  timerId=setInterval(()=>{const s=Math.floor((Date.now()-timerStart)/1000);const t=$("#timer");if(t){t.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;t.style.color=s>(q.time||3)*60?"var(--bad)":""}},1000);
}

function pbqAnswered(){
  const el=$("#pbqans"); if(!el) return; const q=Q[cur], t=q.type||"grid";
  if(t==="order"){ el.innerHTML=`<span>${q.items.length} items to order</span>`; return; }
  if(t==="multi"){ const n=document.querySelectorAll("#work .multi input:checked").length; el.innerHTML=`<span>${n} selected</span>`; return; }
  const f=[...document.querySelectorAll("#work table select, #work td input")]; let n=f.filter(x=>x.value!=="").length, tot=f.length;
  if(DIAG.isDiag(q)){ const c=DIAG.count(q, diagVals); n+=c.done; tot+=c.total; }
  el.innerHTML=`<span class="pbar"><b style="width:${tot?Math.round(n/tot*100):0}%"></b></span><span>${n} / ${tot} answered</span>`;
}
document.addEventListener("input",e=>{ if(e.target.closest&&e.target.closest("#work")) pbqAnswered(); });
document.addEventListener("diag:change",()=>{ if(TAB==="pbq") pbqAnswered(); });
document.addEventListener("change",e=>{ if(e.target.closest&&e.target.closest("#work")) pbqAnswered(); });

function drawOrder(marks){
  const q=Q[cur];
  $("#order").innerHTML = orderState.map((idx,pos)=>{
    let fb="";
    if(marks){ fb = `<div class="fb">${marks[pos]?"✓":"Belongs at position "+(idx+1)+"."}${q.labels?" "+esc(q.labels[idx]):""}</div>`; }
    return `<li class="${marks?(marks[pos]?"ok":"bad"):""}"><span class="pos">${pos+1}</span><span class="txt">${esc(q.items[idx])}${fb}</span><span class="mv"><button aria-label="Move up" ${pos===0?"disabled":""} data-mv="${pos},-1">↑</button><button aria-label="Move down" ${pos===orderState.length-1?"disabled":""} data-mv="${pos},1">↓</button></span></li>`;
  }).join("");
}

function grade(){
  const q=Q[cur]; const type=q.type||"grid"; let right=0,total=0;
  if(type==="order"){
    const marks=orderState.map((v,i)=>v===i); right=marks.filter(Boolean).length; total=marks.length; drawOrder(marks);
  } else if(type==="multi"){
    q.choices.forEach((c,i)=>{const li=$("#m"+i);const on=li.querySelector("input").checked;const ok=on===!!c.c;total++;if(ok)right++;li.classList.toggle("ok",ok);li.classList.toggle("bad",!ok)});
  } else {
    if(DIAG.isDiag(q)){ const d=DIAG.score(q, diagVals); right+=d.right; total+=d.total; DIAG.mark(q.id, d.marks); }
    (q.rows||[]).forEach((r,ri)=>r.a.forEach((a,ci)=>{
      const el=$(`#c${ri}_${ci}`); total++;
      let ok;
      if(typeof a==="number"){ const v=parseFloat(el.value.replace(/[$,%\s]/g,"")); ok=!isNaN(v)&&Math.abs(v-a)<=0.001*Math.max(1,Math.abs(a)); }
      else ok = el.value===a;
      el.classList.toggle("ok",ok); el.classList.toggle("bad",!ok); if(ok) right++;
    }));
  }
  return {right,total};
}
function check(){
  const q=Q[cur]; const {right,total}=grade(); const pass=right===total;
  if(!window.__pbqCounted){ window.__pbqCounted=true; DAILY.bump(1);
    if(window.STUDY && STUDY.pbqDone) STUDY.pbqDone(q, total?right/total:0, Math.floor((Date.now()-timerStart)/1000)); }   // schedules the full PBQ (app/study.js)
  status[q.id]=pass?"pass":"fail"; store.set("pbq-status",status); renderNav();
  window.CLOUD&&CLOUD.log({question_id:q.id, kind:"pbq", domain:q.domain, level:lvl(q), correct:pass, score:total?+(right/total).toFixed(3):0, source:"pbq"});
  const secs=Math.floor((Date.now()-timerStart)/1000);
  const r=$("#result"); r.className="result show "+(pass?"pass":"fail");
  const unit = (q.type==="multi")?"choices judged correctly":"correct";
  r.innerHTML = pass ? `<b>All ${total} ${unit}</b> in ${Math.floor(secs/60)}m ${secs%60}s.` : `<b>${right} / ${total} ${unit}.</b> Fix the red items and check again, or choose “Show answers” to see the explanations.`;
  if(pass){ $("#work").classList.add("reveal"); if(DIAG.isDiag(q)) DIAG.mark(q.id, DIAG.score(q,diagVals).marks, true); }
}
function reveal(){ grade(); $("#work").classList.add("reveal"); const q=Q[cur]; if(DIAG.isDiag(q)) DIAG.mark(q.id, DIAG.score(q,diagVals).marks, true); }

// Event delegation (no inline handlers)
document.addEventListener("click",e=>{
  const g=e.target.closest("[data-go]"); if(g) return go(+g.dataset.go);
  const m=e.target.closest("[data-mv]"); if(m){const [p,d]=m.dataset.mv.split(",").map(Number);const t=p+d;[orderState[p],orderState[t]]=[orderState[t],orderState[p]];return drawOrder();}
  const tb=e.target.closest("[data-tab]"); if(tb) return setTab(tb.dataset.tab);
  const a=e.target.closest("[data-act]"); if(!a) return;
  const fn=({check, reveal, reset:render, next:nextVisible, random:randomQ, unpassed:nextUnpassed,
    resetall:()=>{status={};store.set("pbq-status",status);render()}})[a.dataset.act];
  if(fn) fn();
});
document.addEventListener("change",e=>{
  if(e.target.id==="mnav") go(+e.target.value);
  if(e.target.id==="pbqlevel"){ pbqLevel=e.target.value; store.set("pbq-level",pbqLevel); if(!lvlOk(Q[cur])){ const v=visibleIdx(); if(v.length) return go(v[0]); } renderNav(); }
});

let TAB="pbq";
// Phone navigation: the "Study" button opens a sheet with the remaining sections
function closeStudySheet(){ const s=$("#bsheet"); if(s) s.remove(); const b=document.querySelector("[data-bmore]"); if(b) b.setAttribute("aria-expanded","false"); }
function openStudySheet(){
  if($("#bsheet")) return closeStudySheet();
  const admin = window.CLOUD && CLOUD.isAdmin && CLOUD.isAdmin();
  const item=(t,label,sub)=>`<button role="menuitem" data-tab="${t}" class="${TAB===t?"on":""}"><b>${label}</b><span>${sub}</span></button>`;
  const el=document.createElement("div"); el.id="bsheet"; el.className="bsheet-bg";
  el.innerHTML=`<div class="bsheet" role="menu" aria-label="Study">${window.STUDY&&STUDY.visible()?item("study","Daily study","Spaced review planned around your exam date"):""}${item("learn","Learn","One page per exam objective, with your weak spots")}${item("crash","Crash course","High-yield summaries and exam strategy")}${item("ref","Acronyms & ports","Reference, flashcards and acronym quiz")}${item("mine","My questions","Write and share your own questions")}${admin?item("admin","Admin console","Review queue, users and roles"):""}</div>`;
  document.body.appendChild(el); document.querySelector("[data-bmore]").setAttribute("aria-expanded","true");
  const f=el.querySelector("button"); if(f) f.focus();
}
document.addEventListener("click",e=>{
  if(e.target.closest("[data-bmore]")) return openStudySheet();
  const s=$("#bsheet"); if(s && (e.target===s)) closeStudySheet();
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape" && $("#bsheet")) closeStudySheet(); });
function setTab(t){
  TAB=t; clearInterval(timerId); document.body.dataset.page=t;
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("on",b.dataset.tab===t));
  document.querySelectorAll(".bn").forEach(b=>b.classList.toggle("on", b.dataset.tab===t || (b.hasAttribute("data-bmore") && ["study","learn","ref","crash","mine","admin"].includes(t))));
  closeStudySheet();
  document.querySelector(".wrap").classList.toggle("single",t!=="pbq"&&t!=="crash");
  window.TAB_NOW=t;
  if(t==="mcq"){ try{history.replaceState(null,"","#mcq")}catch(e){} MC.home(); }
  else if(t==="exam"){ try{history.replaceState(null,"","#exam")}catch(e){} EX.home(); }
  else if(t==="ref"){ try{history.replaceState(null,"","#ref")}catch(e){} REF.home(); }
  else if(t==="crash"){ CC.home(); }
  else if(t==="learn"){ LEARN.home(); }
  else if(t==="mine"){ try{history.replaceState(null,"","#mine")}catch(e){} MINE.home(); }
  else if(t==="account"){ try{history.replaceState(null,"","#progress")}catch(e){} ACCOUNT.home(); }
  else if(t==="admin"){ try{history.replaceState(null,"","#admin")}catch(e){} ADMIN.home(); }
  else if(window.TAB_HANDLERS && TAB_HANDLERS[t]){ TAB_HANDLERS[t](); }   // self-contained features (e.g. app/study.js)
  else { if(!Q.length){ $("#main").innerHTML='<div class="err">No questions loaded.</div>'; return; } go(cur); }
  window.scrollTo(0,0);
}
