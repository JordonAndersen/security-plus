// Site footer, question registry and exam objectives
// (Moved out of index.html so the site works under a strict Content-Security-Policy: script-src 'self'.)
// Site footer shown on every page (also inside the sign-in page, see app/cloud.js).
// SUPPORT_URL: the Ko-fi page for optional tips. Leave "" to hide every "Buy me a coffee" link.
window.SUPPORT_URL = "";
window.DISCLAIMER = "Security+ Practice Lab is an independent study aid. It is not affiliated with, sponsored by, or endorsed by CompTIA, Inc. CompTIA and Security+ are trademarks of CompTIA, Inc. All questions are original practice material, not actual exam content.";
window.supportLink = (label) => window.SUPPORT_URL ? `<a class="support-link" href="${window.SUPPORT_URL}" target="_blank" rel="noopener noreferrer">${label || "☕ Buy me a coffee"}</a>` : "";
window.siteFooter = () => `<p>${window.DISCLAIMER}</p>${window.SUPPORT_URL ? `<p class="sf-support">Free to use. If it helped you, ${window.supportLink()} — totally optional.</p>` : ""}`;
// Question registry. Each file in /questions calls PBQ.add([...]).
window.PBQ = {
  bank: [], mc: [],
  add(list){ for (const q of list) this.bank.push(q); },                 // performance-based questions
  addMC(domain, list){ for (const q of list) this.mc.push(Object.assign({domain}, q)); },  // multiple choice
  acr: [], ports: [],
  addAcronyms(list){ this.acr.push(...list); },   // reference: acronyms
  addPorts(list){ this.ports.push(...list); },    // reference: ports
  crash: [], addCrash(list){ this.crash.push(...list); },  // crash course sections
  obj: {}, addObjectives(m){ Object.assign(this.obj, m); },  // meta: question id -> SY0-701 objective ("2.4")
  why: {}, addWhy(m){ Object.assign(this.why, m); },
  learn: {}, addLearn(list){ for (const x of list) this.learn[x.id] = x; },   // Learn pages, one per objective          // meta: MC id -> why each wrong option is wrong
  variants: {}, addVariants(m){ Object.assign(this.variants, m); },   // meta: MC id -> reworded versions (Study tab)
  apply(){ for (const q of [...this.bank, ...this.mc]) { if (this.obj[q.id] && !q.obj) q.obj = this.obj[q.id]; if (this.why[q.id] && !q.w) q.w = this.why[q.id]; if (this.variants[q.id] && !q.variants) q.variants = this.variants[q.id]; } }
};
// SY0-701 exam objectives
const OBJECTIVES = {
  "1.1":"Security controls", "1.2":"Fundamental security concepts", "1.3":"Change management", "1.4":"Cryptographic solutions",
  "2.1":"Threat actors and motivations", "2.2":"Threat vectors and attack surfaces", "2.3":"Types of vulnerabilities", "2.4":"Indicators of malicious activity", "2.5":"Mitigation techniques",
  "3.1":"Architecture models", "3.2":"Securing enterprise infrastructure", "3.3":"Protecting data", "3.4":"Resilience and recovery",
  "4.1":"Securing computing resources", "4.2":"Asset management", "4.3":"Vulnerability management", "4.4":"Alerting and monitoring", "4.5":"Enhancing enterprise security", "4.6":"Identity and access management", "4.7":"Automation and orchestration", "4.8":"Incident response", "4.9":"Data sources for investigations",
  "5.1":"Security governance", "5.2":"Risk management", "5.3":"Third-party risk", "5.4":"Security compliance", "5.5":"Audits and assessments", "5.6":"Security awareness"
};
window.OBJECTIVES = OBJECTIVES;
