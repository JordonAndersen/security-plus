// Acronyms & ports reference
// (Moved out of index.html so the site works under a strict Content-Security-Policy: script-src 'self'.)
// ---------------- Acronyms & ports reference ----------------
const REF = (() => {
  const A = [...PBQ.acr].sort((x,y)=>x.a.localeCompare(y.a, undefined, {sensitivity:"base"}));
  const P = PBQ.ports;
  const CATS = ["Crypto","Identity","Network","Wireless","Threats","Ops","Cloud","Hardware","Resilience","GRC","Dev"];
  const CATNAME = {Crypto:"Cryptography & PKI",Identity:"Identity & access",Network:"Networking & protocols",Wireless:"Wireless & mobile",Threats:"Threats & attacks",Ops:"Security operations",Cloud:"Cloud & virtualization",Hardware:"Hardware, endpoint & OT",Resilience:"Resilience & recovery",GRC:"Governance, risk & compliance",Dev:"Development & apps"};
  let known = store.get("ref-known", {});
  let st = Object.assign({view:"acr", q:"", cat:"all", key:false, bad:false, deck:"acr-key", unmastered:true}, store.get("ref-prefs", {}));
  let deck = [], di = 0, flipped = false, sess = {k:0,u:0};
  const save = () => store.set("ref-prefs", {view:st.view, cat:st.cat, key:st.key, deck:st.deck, unmastered:st.unmastered, qmode:st.qmode, qset:st.qset, qn:st.qn});
  const norm = s => s.toLowerCase();
  const hl = (s) => { const q=st.q.trim(); if(!q) return esc(s); const i=norm(s).indexOf(norm(q)); if(i<0) return esc(s); return esc(s.slice(0,i))+"<mark>"+esc(s.slice(i,i+q.length))+"</mark>"+esc(s.slice(i+q.length)); };

  function shell(inner){
    const sub = (v,l)=>`<button class="tab ${st.view===v?"on":""}" data-ref-view="${v}">${l}</button>`;
    $("#score").textContent = `${A.length} acronyms · ${P.length} ports · ${Object.values(known).filter(v=>v===1).length} mastered`;
    $("#main").innerHTML = `<h2>Acronyms &amp; ports</h2>
      <div class="tabs" style="display:inline-flex;margin-bottom:14px">${sub("acr","Acronyms")}${sub("ports","Ports")}${sub("cards","Flashcards")}${sub("quiz","Acronym quiz")}</div>${inner}`;
  }

  // ---- Acronyms ----
  function acrList(){
    const q=norm(st.q.trim());
    return A.filter(x=>(st.cat==="all"||x.c===st.cat) && (!st.key||x.k) && (!q || norm(x.a).includes(q) || norm(x.f).includes(q) || norm(x.d).includes(q)));
  }
  function acrRender(){
    const list=acrList();
    const el=$("#reflist"); if(!el) return;
    $("#refcount").textContent = `${list.length} of ${A.length}`;
    el.innerHTML = list.length ? list.map(x=>`<div class="acr ${known["a:"+x.a]===1?"mastered":""}">
      <div class="acr-h"><span class="acr-a">${hl(x.a)}</span>${x.k?'<span class="chip lvl-hard" title="High-yield for the exam">High-yield</span>':""}<span class="chip">${esc(CATNAME[x.c]||x.c)}</span></div>
      <div class="acr-f">${hl(x.f)}</div><div class="acr-d">${hl(x.d)}</div>${x.t?`<div class="acr-t"><b>Exam tip:</b> ${esc(x.t)}</div>`:""}</div>`).join("")
      : `<p class="muted">No matches.</p>`;
  }
  function acrView(){
    shell(`<div class="card refbar">
        <input type="search" id="refq" placeholder="Search acronym, name, or description (e.g. 'EAP', 'port 49', 'encryption')" value="${esc(st.q)}">
        <select id="refcat"><option value="all">All categories</option>${CATS.map(c=>`<option value="${c}" ${st.cat===c?"selected":""}>${CATNAME[c]} (${A.filter(x=>x.c===c).length})</option>`).join("")}</select>
        <label class="muted"><input type="checkbox" id="refkey" ${st.key?"checked":""}> High-yield only</label>
        <span class="muted" id="refcount"></span>
      </div><div id="reflist" class="acrgrid"></div>`);
    acrRender();
  }

  // ---- Ports ----
  function portRender(){
    const q=norm(st.q.trim());
    const list=P.filter(x=>(!st.bad||x.bad) && (!q || norm(x.p).includes(q) || norm(x.s).includes(q) || norm(x.d).includes(q) || norm(x.sec).includes(q)));
    const el=$("#reflist"); if(!el) return;
    $("#refcount").textContent = `${list.length} of ${P.length}`;
    el.innerHTML = `<table class="porttable"><thead><tr><th>Port</th><th>Protocol</th><th>Service</th><th>What it does</th><th>Secure alternative / note</th></tr></thead><tbody>${list.map(x=>`<tr>
      <td data-h="Port"><b class="portnum">${hl(x.p)}</b></td><td data-h="Protocol">${esc(x.pr)}</td>
      <td data-h="Service"><b>${hl(x.s)}</b>${x.bad?' <span class="chip lvl-hard">Insecure</span>':""}${x.k?' <span class="chip">High-yield</span>':""}</td>
      <td data-h="What it does">${hl(x.d)}</td><td data-h="Secure alternative">${hl(x.sec)}</td></tr>`).join("")}</tbody></table>`;
  }
  function portView(){
    shell(`<div class="card refbar">
        <input type="search" id="refq" placeholder="Search port or service (e.g. '636', 'RADIUS', 'mail')" value="${esc(st.q)}">
        <label class="muted"><input type="checkbox" id="refbad" ${st.bad?"checked":""}> Insecure protocols only</label>
        <span class="muted" id="refcount"></span>
      </div>
      <div class="card" style="font-size:13.5px"><b>Patterns to memorize:</b> secure versions usually move to a new port (HTTP 80 → HTTPS 443, LDAP 389 → LDAPS 636, IMAP 143 → IMAPS 993, POP3 110 → POP3S 995, FTP 21 → FTPS 989/990).
      <b>Exceptions:</b> SNMPv3 keeps 161/162, SFTP uses SSH's 22, and SMTP uses STARTTLS on 25/587 (implicit TLS on 465).</div>
      <div id="reflist"></div>`);
    portRender();
  }

  // ---- Flashcards ----
  const DECKS = {
    "acr-key": {label:"Acronyms — high-yield", build:()=>A.filter(x=>x.k).map(acrCard)},
    "acr-all": {label:"Acronyms — all", build:()=>A.map(acrCard)},
    ...Object.fromEntries(CATS.map(c=>["acr-"+c,{label:"Acronyms — "+CATNAME[c], build:()=>A.filter(x=>x.c===c).map(acrCard)}])),
    "port-p2s": {label:"Ports — port → service", build:()=>P.map(x=>({key:"p:"+x.p, front:`<div class="fc-big">${esc(x.p)}</div><div class="muted">${esc(x.pr)} — what service?</div>`, back:`<div class="fc-big">${esc(x.s)}</div><p>${esc(x.d)}</p><p class="muted"><b>Secure alternative:</b> ${esc(x.sec)}</p>`}))},
    "port-s2p": {label:"Ports — service → port", build:()=>P.map(x=>({key:"p:"+x.p, front:`<div class="fc-big">${esc(x.s)}</div><div class="muted">Which port(s) and protocol?</div>`, back:`<div class="fc-big">${esc(x.p)} <span class="muted" style="font-size:16px">${esc(x.pr)}</span></div><p>${esc(x.d)}</p><p class="muted"><b>Secure alternative:</b> ${esc(x.sec)}</p>`}))}
  };
  function acrCard(x){ return {key:"a:"+x.a, front:`<div class="fc-big">${esc(x.a)}</div><div class="muted">What does it stand for, and what does it do?</div>`, back:`<div class="fc-full">${esc(x.f)}</div><p>${esc(x.d)}</p>${x.t?`<p class="acr-t"><b>Exam tip:</b> ${esc(x.t)}</p>`:""}`}; }
  function buildDeck(){
    let d=DECKS[st.deck] ? DECKS[st.deck].build() : DECKS["acr-key"].build();
    if(st.unmastered){ const u=d.filter(c=>known[c.key]!==1); if(u.length) d=u; }
    deck=shuffle(d); di=0; flipped=false; sess={k:0,u:0};
  }
  function cardsView(){
    if(!deck.length) buildDeck();
    const total=DECKS[st.deck]?DECKS[st.deck].build():[];
    const mastered=total.filter(c=>known[c.key]===1).length;
    const c=deck[di];
    shell(`<div class="card refbar">
        <select id="refdeck">${Object.entries(DECKS).map(([k,v])=>`<option value="${k}" ${st.deck===k?"selected":""}>${esc(v.label)}</option>`).join("")}</select>
        <label class="muted"><input type="checkbox" id="refunm" ${st.unmastered?"checked":""}> Skip cards I've mastered</label>
        <span class="muted">${mastered} / ${total.length} mastered in this deck</span>
      </div>
      ${c ? `<div class="fc ${flipped?"flipped":""}" data-ref-act="flip">
          <div class="muted" style="font-size:12px">Card ${di+1} of ${deck.length} · this session: ${sess.k} known, ${sess.u} to review</div>
          <div class="fc-front">${c.front}</div>
          ${flipped?`<div class="fc-back">${c.back}</div>`:`<div class="muted" style="margin-top:18px">Click or press Space to reveal</div>`}
        </div>
        <div class="actions">${flipped
          ? `<button class="btn" data-ref-act="miss">✗ Didn't know (1)</button><button class="btn primary" data-ref-act="know">✓ Knew it (2)</button>`
          : `<button class="btn primary" data-ref-act="flip">Reveal</button>`}
          <button class="btn" data-ref-act="reshuffle" style="margin-left:auto">Restart deck</button></div>`
        : `<div class="card"><p class="big">Deck complete</p><p class="muted">${sess.k} known · ${sess.u} to review. Cards you missed stay in the "not mastered" pool.</p>
           <div class="actions"><button class="btn primary" data-ref-act="reshuffle">Go again</button></div></div>`}
      <p class="tip">Keyboard: Space = reveal, 1 = didn't know, 2 = knew it. A card counts as mastered once you mark it known; marking it missed puts it back in the pool.</p>`);
  }
  function mark(ok){ const c=deck[di]; if(!c) return; known[c.key]=ok?1:0; store.set("ref-known",known); ok?sess.k++:sess.u++; di++; flipped=false; cardsView(); }

  // ---- Acronym quiz (auto-generated multiple choice) ----
  let QZ = null;
  const QMODES = {f:"Acronym → full name", a:"Full name → acronym", d:"Description → acronym"};
  const QSETS = {key:"High-yield", all:"All acronyms", weak:"Ones I've missed or not mastered", ...Object.fromEntries(CATS.map(c=>[c,CATNAME[c]]))};
  const base = a => a.replace(/ \(.*\)$/,"");   // "MAC (access)" -> "MAC"
  function quizPool(){
    const set=st.qset||"key";
    if(set==="key") return A.filter(x=>x.k);
    if(set==="all") return A;
    if(set==="weak") return A.filter(x=>known["a:"+x.a]!==1);
    return A.filter(x=>x.c===set);
  }
  function makeQ(x, mode){
    const same=A.filter(y=>y!==x && y.c===x.c && base(y.a)!==base(x.a) && y.f!==x.f);
    const pool=same.length>=3?same:A.filter(y=>y!==x && base(y.a)!==base(x.a) && y.f!==x.f);
    const ds=shuffle(pool).slice(0,3);
    const show = y => mode==="f" ? y.f : base(y.a);
    const opts=shuffle([x,...ds]);
    const prompt = mode==="f" ? `<div class="fc-big">${esc(base(x.a))}</div><div class="muted">What does it stand for?</div>`
      : mode==="a" ? `<div class="fc-full">${esc(x.f)}</div><div class="muted">Which acronym?</div>`
      : `<div style="font-size:16px">${esc(x.d)}</div><div class="muted" style="margin-top:6px">Which acronym is this describing?</div>`;
    return {x, prompt, opts:opts.map(o=>({y:o, label:show(o)})), pick:null};
  }
  function quizStart(){
    const pool=quizPool(); const n=st.qn||20;
    QZ = {items: shuffle(pool).slice(0,n).map(x=>makeQ(x, st.qmode||"f")), i:0, right:0};
    quizView();
  }
  function quizView(){
    if(!QZ){
      const pool=quizPool();
      const r=(name,val,label,cur)=>`<label><input type="radio" name="${name}" value="${val}" ${String(cur)===String(val)?"checked":""}> ${label}</label>`;
      shell(`<div class="card"><h3>Question style</h3><div class="row">${Object.entries(QMODES).map(([k,v])=>r("qmode",k,v,st.qmode||"f")).join("")}</div></div>
        <div class="card"><h3>Which acronyms</h3><select id="qset">${Object.entries(QSETS).map(([k,v])=>`<option value="${k}" ${ (st.qset||"key")===k?"selected":""}>${esc(v)}</option>`).join("")}</select> <span class="muted">${pool.length} available</span></div>
        <div class="card"><h3>How many</h3><div class="row">${[10,20,50,9999].map(n=>r("qn",n,n===9999?"All":n,st.qn||20)).join("")}</div></div>
        <div class="actions"><button class="btn primary" data-ref-act="qstart" ${pool.length<1?"disabled":""}>Start quiz</button></div>
        <p class="tip">Wrong answers come from the same category, so you have to know the difference (e.g., SAML vs SAE vs SASE), not just recognize the letters. Correct answers count as mastered, and misses go back into the "missed" pool.</p>`);
      return;
    }
    const it=QZ.items[QZ.i];
    if(!it){
      const pct=QZ.items.length?Math.round(QZ.right/QZ.items.length*100):0;
      const missed=QZ.items.filter(q=>q.pick!==q.x);
      shell(`<div class="card"><p class="big" style="color:${pct>=85?"var(--ok)":"var(--bad)"}">${pct}%</p><p class="muted">${QZ.right} of ${QZ.items.length} correct.</p></div>
        ${missed.length?`<div class="card"><h3>Review what you missed</h3>${missed.map(q=>`<div class="review"><b>${esc(q.x.a)}</b> — ${esc(q.x.f)}<p class="muted" style="margin:4px 0 0">${esc(q.x.d)}${q.x.t?` <b>Tip:</b> ${esc(q.x.t)}`:""}</p></div>`).join("")}</div>`:""}
        <div class="actions"><button class="btn primary" data-ref-act="qstart">Another round</button><button class="btn" data-ref-act="qsetup">Change settings</button></div>`);
      return;
    }
    const answered=it.pick!==null;
    shell(`<div class="meta"><span class="chip">Question ${QZ.i+1} of ${QZ.items.length}</span><span class="chip">${esc(CATNAME[it.x.c])}</span><span class="chip">Score ${QZ.right}</span></div>
      <div class="fc" style="cursor:default;min-height:0;padding:26px">${it.prompt}</div>
      <ul class="opts" style="margin-top:14px">${it.opts.map((o,k)=>{let cls=""; if(answered){ if(o.y===it.x) cls="ok"; else if(o.y===it.pick) cls="bad"; } return `<li><label class="opt ${cls}"><input type="radio" name="qzopt" data-qz="${k}" ${answered?"disabled":""} ${o.y===it.pick?"checked":""}><span>${esc(o.label)}</span></label></li>`;}).join("")}</ul>
      ${answered?`<div class="feedback ${it.pick===it.x?"pass":"fail"}"><b>${esc(it.x.a)}</b> = ${esc(it.x.f)}<p style="margin:6px 0 0">${esc(it.x.d)}</p>${it.x.t?`<p class="acr-t" style="margin:6px 0 0"><b>Exam tip:</b> ${esc(it.x.t)}</p>`:""}</div>
        <div class="actions"><button class="btn primary" data-ref-act="qnext">${QZ.i===QZ.items.length-1?"See results":"Next →"} (Enter)</button><button class="btn" data-ref-act="qsetup" style="margin-left:auto">End quiz</button></div>`
      :`<p class="tip">Keyboard: 1–4 to answer, Enter for next.</p>`}`);
  }
  function quizAnswer(k){ const it=QZ&&QZ.items[QZ.i]; if(!it||it.pick!==null) return; it.pick=it.opts[k].y; const ok=it.pick===it.x; if(ok) QZ.right++; known["a:"+it.x.a]=ok?1:0; store.set("ref-known",known);
    window.CLOUD&&CLOUD.log({question_id:("acr:"+it.x.a).slice(0,80), kind:"acronym", correct:ok, score:ok?1:0, source:"quiz"}); quizView(); }

  function home(){ ({acr:acrView, ports:portView, cards:cardsView, quiz:quizView})[st.view](); }
  function open(view, d){ st.view=view; st.q=""; if(d){ st.deck=d; buildDeck(); } save(); }

  document.addEventListener("click", e=>{
    if(TAB!=="ref") return;
    const v=e.target.closest("[data-ref-view]"); if(v){ st.view=v.dataset.refView; st.q=""; save(); return home(); }
    const a=e.target.closest("[data-ref-act]"); if(!a) return;
    const act=a.dataset.refAct;
    if(act==="flip"){ if(!flipped){ flipped=true; cardsView(); } return; }
    if(act==="know") return mark(true);
    if(act==="miss") return mark(false);
    if(act==="reshuffle"){ buildDeck(); return cardsView(); }
    if(act==="qstart") return quizStart();
    if(act==="qnext"){ QZ.i++; return quizView(); }
    if(act==="qsetup"){ QZ=null; return quizView(); }
  });
  document.addEventListener("input", e=>{
    if(TAB!=="ref" || e.target.id!=="refq") return;
    st.q=e.target.value; (st.view==="ports"?portRender:acrRender)();
  });
  document.addEventListener("change", e=>{
    if(TAB!=="ref") return; const t=e.target;
    if(t.id==="refcat"){ st.cat=t.value; save(); acrRender(); }
    if(t.id==="refkey"){ st.key=t.checked; save(); acrRender(); }
    if(t.id==="refbad"){ st.bad=t.checked; portRender(); }
    if(t.id==="refdeck"){ st.deck=t.value; save(); buildDeck(); cardsView(); }
    if(t.id==="refunm"){ st.unmastered=t.checked; save(); buildDeck(); cardsView(); }
    if(t.dataset && t.dataset.qz!==undefined) quizAnswer(+t.dataset.qz);
    if(t.name==="qmode"){ st.qmode=t.value; save(); }
    if(t.name==="qn"){ st.qn=+t.value; save(); }
    if(t.id==="qset"){ st.qset=t.value; save(); quizView(); }
  });
  document.addEventListener("keydown", e=>{
    if(TAB==="ref" && st.view==="quiz" && QZ && !/select|textarea/i.test(e.target.tagName) && !(e.target.type==="text"||e.target.type==="search")){
      const it=QZ.items[QZ.i];
      if(it && it.pick===null && /^[1-4]$/.test(e.key)){ e.preventDefault(); return quizAnswer(+e.key-1); }
      if(it && it.pick!==null && e.key==="Enter"){ e.preventDefault(); QZ.i++; return quizView(); }
      return;
    }
    if(TAB!=="ref" || st.view!=="cards" || /input|select|textarea/i.test(e.target.tagName)) return;
    if(e.key===" "){ e.preventDefault(); if(!flipped && deck[di]){ flipped=true; cardsView(); } }
    else if(flipped && e.key==="1") mark(false);
    else if(flipped && e.key==="2") mark(true);
  });
  return { home, open };
})();
