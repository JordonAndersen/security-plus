// Crash course, then initial routing
// (Moved out of index.html so the site works under a strict Content-Security-Policy: script-src 'self'.)
// ---------------- Crash course ----------------
const CC = (() => {
  const S = PBQ.crash;
  let done = store.get("cc-done", {});
  let cur = store.get("cc-cur", S.length ? S[0].id : null);
  const idx = () => Math.max(0, S.findIndex(s=>s.id===cur));
  function nav(){
    const n=S.filter(s=>done[s.id]).length;
    let html=`<div class="ccprog"><div class="muted">${n} of ${S.length} sections reviewed</div><div class="bar" style="width:100%"><i style="width:${S.length?Math.round(n/S.length*100):0}%"></i></div></div>`, last="";
    S.forEach(s=>{ if(s.group!==last){ html+=`<div class="grp">${esc(s.group)}</div>`; last=s.group; }
      html+=`<button class="${s.id===cur?"active":""}" data-cc-go="${s.id}"><span class="num ${done[s.id]?"pass":""}">${done[s.id]?"✓":"•"}</span><span>${esc(s.title)}</span></button>`; });
    html+=`<div class="tools"><button data-cc-reset="1">↺ Reset reviewed marks</button></div>`;
    $("#nav").innerHTML=html;
    $("#score").textContent=`Crash course · ${n}/${S.length} reviewed`;
  }
  function home(){
    if(!S.length){ $("#main").innerHTML='<div class="err">No crash course content loaded.</div>'; return; }
    const i=idx(), s=S[i];
    try{history.replaceState(null,"","#crash-"+s.id)}catch(e){}
    nav();
    $("#main").innerHTML = `
      <div class="mobile-nav"><select id="ccnav">${S.map(x=>`<option value="${x.id}" ${x.id===s.id?"selected":""}>${done[x.id]?"✓ ":""}${esc(x.group)} — ${esc(x.title)}</option>`).join("")}</select></div>
      <div class="meta"><span class="chip">Crash course</span><span class="chip">${esc(s.group)}</span><span class="chip">${i+1} of ${S.length}</span></div>
      <h2>${esc(s.title)}</h2>
      <div class="cc-body">${s.html}</div>
      <div class="actions">
        <button class="btn" data-cc-step="-1" ${i===0?"disabled":""}>← Previous</button>
        <label class="ccdone"><input type="checkbox" id="ccdone" ${done[s.id]?"checked":""}> I've reviewed this</label>
        <button class="btn primary" data-cc-step="1" ${i===S.length-1?"disabled":""}>Next →</button>
      </div>`;
    if(s.id==="retake") layoutRetake($("#main .cc-body"));
    window.scrollTo(0,0);
  }
  // Spec §6.6 [markup]: lay out the retake plan's existing content (crash/content.js is unchanged).
  // Each step is skipped if the content doesn't have the expected shape, leaving the original layout.
  function layoutRetake(body){
    if(!body) return;
    const kids=[...body.children], txt=el=>el.textContent.trim();
    const stand=kids.find(el=>el.tagName==="P" && /^Where you stand/i.test(txt(el))); if(stand) stand.classList.add("cc-standing");
    const rep=kids.find(el=>el.tagName==="P" && /^Use your score report/i.test(txt(el))); if(rep) rep.classList.add("cc-report");
    const tbl=body.querySelector("table.cc");
    const rows=tbl ? [...tbl.querySelectorAll("tr")].filter(r=>r.querySelector("th") && r.querySelector("td")) : [];
    if(rows.length){
      const wrap=document.createElement("div"); wrap.className="cc-weeks";
      rows.forEach(r=>{
        const head=txt(r.querySelector("th")), m=head.match(/^(Week\s*\d+)\s*[—–-]\s*(.+)$/i), td=r.querySelector("td"), btns=td.querySelector(".ccbtns");
        const item=document.createElement("article"); item.className="cc-week";
        item.innerHTML=`${m?`<div class="cc-wk">${esc(m[1])}</div>`:""}<h4>${esc(m?m[2]:head)}</h4>`;
        const body2=document.createElement("div"); body2.className="cc-wtext";
        [...td.childNodes].forEach(n=>{ if(n!==btns) body2.appendChild(n); });
        item.appendChild(body2); if(btns) item.appendChild(btns);   // same buttons, same data-cc handlers
        wrap.appendChild(item);
      });
      tbl.replaceWith(wrap);
    }
    const dh=[...body.querySelectorAll("h3")].find(h=>/^Daily minimum/i.test(txt(h))), ul=dh && dh.nextElementSibling;
    if(ul && ul.tagName==="UL"){
      const parts=[...ul.children].map(li=>txt(li).match(/^(\d+(?:\s+minutes?)?)\s+(?:of\s+)?(.+)$/i));
      if(parts.every(Boolean)){ ul.classList.add("cc-daily"); [...ul.children].forEach((li,k)=>{ li.innerHTML=`<b class="cc-qty">${esc(parts[k][1])}</b><span>${esc(parts[k][2])}</span>`; }); }
    }
    const last=body.lastElementChild; if(last && last.tagName==="P" && last.classList.contains("muted")) last.classList.add("cc-footnote");
  }
  function go(id){ cur=id; store.set("cc-cur",cur); home(); }
  const JUMP = {
    "mcq-hard":()=>{ MC.preset({levels:["hard"], doms:[1,2,3,4,5], pool:"all", mode:"study"}); setTab("mcq"); },
    "mcq-missed":()=>{ MC.preset({levels:["easy","medium","hard"], doms:[1,2,3,4,5], pool:"missed", mode:"study"}); setTab("mcq"); },
    "pbq-hard":()=>{ pbqLevel="hard"; store.set("pbq-level","hard"); const v=visibleIdx(); if(v.length) cur_pbq(v[0]); setTab("pbq"); },
    "exam":()=>{ EX.preset({level:"all"}); setTab("exam"); },
    "exam-hard":()=>{ EX.preset({level:"hard"}); setTab("exam"); },
    "ref-acr-cards":()=>{ REF.open("cards","acr-key"); setTab("ref"); },
    "ref-port-cards":()=>{ REF.open("cards","port-s2p"); setTab("ref"); },
    "ref-ports":()=>{ REF.open("ports"); setTab("ref"); },
    "ref-acr-quiz":()=>{ REF.open("quiz"); setTab("ref"); }
  };
  [1,2,3,4,5].forEach(d=>JUMP["mcq-d"+d]=()=>{ MC.preset({doms:[d], levels:["easy","medium","hard"], pool:"all", mode:"study"}); setTab("mcq"); });
  function cur_pbq(i){ cur_set(i); }
  document.addEventListener("click", e=>{
    const j=e.target.closest("[data-cc]"); if(j && JUMP[j.dataset.cc]) return JUMP[j.dataset.cc]();
    if(TAB!=="crash") return;
    const g=e.target.closest("[data-cc-go]"); if(g) return go(g.dataset.ccGo);
    const st=e.target.closest("[data-cc-step]"); if(st){ const i=idx()+(+st.dataset.ccStep); if(S[i]) go(S[i].id); return; }
    if(e.target.closest("[data-cc-reset]")){ done={}; store.set("cc-done",done); home(); }
  });
  document.addEventListener("change", e=>{
    if(TAB!=="crash") return;
    if(e.target.id==="ccdone"){ done[cur]=e.target.checked; if(!done[cur]) delete done[cur]; store.set("cc-done",done); nav(); }
    if(e.target.id==="ccnav") go(e.target.value);
  });
  return { home, go };
})();
function cur_set(i){ cur=i; }
// Typed or pasted #learn-… links in an already-open tab
window.addEventListener("hashchange",()=>{ const h=(location.hash||"").slice(1); if(h==="learn"||h.startsWith("learn-")){ const k=h.slice(6); if(k) LEARN.open(k); else setTab("learn"); } });
document.addEventListener("click", e=>{ const r=e.target.closest("[data-ccreview]"); if(r){ const id="d"+r.dataset.ccreview; setTab("crash"); if(PBQ.crash.some(s=>s.id===id)) CC.go(id); } });

// Initial route
(() => { const h=(location.hash||"").slice(1); if(h==="mcq"||h==="exam"||h==="ref") return setTab(h);
  if(h==="mine"||h==="admin"||h==="account"||h==="progress"||h==="study"){ window.__pendingTab=h==="progress"?"account":h; return setTab("pbq"); }   // opened by app/*-ui.js once they load
  if(h==="learn"||h.startsWith("learn-")){ setTab("learn"); const k=h.slice(6); if(k) LEARN.open(k); return; }
  if(h==="crash"||h.startsWith("crash-")){ const id=h.slice(6); setTab("crash"); if(id && PBQ.crash.some(s=>s.id===id)) CC.go(id); return; } const hi=Q.findIndex(x=>x.id===h); if(hi>=0) cur=hi; setTab("pbq"); })();
