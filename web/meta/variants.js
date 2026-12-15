// Reworded versions of multiple-choice questions, used by the Study tab so each review asks the same
// idea in different words (you recall the concept, not the wording). Shown in rotation: original, then these.
// A version can give just a new stem { q } (it keeps the original options, answer and explanation),
// or a full { q, o, a, e }. tools/validate.js checks every entry. Loaded before app/apply-meta.js.
PBQ.addVariants({
  // ---- Domain 1 ----
  "x1-005": [
    { q: "A captured TLS session must stay unreadable even if the server's private key is stolen next year. Which key exchange makes that true?" },
    { q: "Which key exchange generates a fresh key pair for every session, so one compromised long-term key can't decrypt past traffic?" }
  ],
  "x1-006": [
    { q: "A developer needs one AES mode that both encrypts and detects tampering, as TLS 1.3 requires. Which mode?" },
    { q: "Which AES mode is an authenticated-encryption (AEAD) mode rather than confidentiality-only?" }
  ],
  "x1-007": [
    { q: "To slow down offline guessing, a password is run through a function thousands of times before it becomes a key. Which function does this?" },
    { q: "Which option is a key-stretching function designed to turn a weak password into a stronger encryption key?" }
  ],
  "x1-008": [
    { q: "In Zero Trust, the policy engine says \"allow.\" Which component actually lets the traffic through or blocks it?" },
    { q: "Which Zero Trust component sits in the data plane, between the subject and the resource?" }
  ],
  "x1-010": [
    { q: "One TLS certificate must be valid for three different domain names. Which certificate field lists them?" },
    { q: "A wildcard certificate won't work because the names span different domains. What lets one certificate list several unrelated names?" }
  ],
  // ---- Domain 2 ----
  "x2-009": [
    { q: "Logs show the same admin hash being used to authenticate to many servers without the password ever being typed. What is the BEST long-term fix?" },
    { q: "Which change BEST limits pass-the-hash attacks across a Windows domain?" }
  ],
  "x2-011": [
    { q: "Malware leaves no file on disk: an Office document starts a scripting engine that runs entirely in memory. Which tool is MOST likely to catch it?" },
    { q: "Signature-based antivirus missed a fileless attack. Which endpoint tool watches process behavior and would MOST likely flag it?" }
  ],
  "x2-012": [
    { q: "A comment field lets users post script that runs in other visitors' browsers. Which pair of fixes is BEST?" },
    { q: "Which combination BEST prevents injected script from running when a page displays user-supplied text?" }
  ],
  "x2-013": [
    { q: "A user types a bank's address and is quietly kept on plain HTTP by an attacker on the same network. Which response header prevents this downgrade?" },
    { q: "Which header tells browsers to use only HTTPS for a site, defeating SSL stripping?" }
  ],
  "x2-014": [
    { q: "Code in a guest machine breaks out and runs on the host's hypervisor. What is this called?" },
    { q: "Which threat applies specifically to virtualized environments rather than to every system?" }
  ],
  "x2-015": [
    { q: "An ISAC shares threat indicators: one standard defines how the data is written, another defines how it's delivered. Which pair?" },
    { q: "Which pair is a threat-intelligence data format and the protocol that transports it?" }
  ],
  "x2-016": [
    { q: "A building sensor has a password baked into firmware and the vendor won't fix it. What is the BEST way to reduce the risk?" },
    { q: "Which control BEST contains an IoT device that can't be patched or have its credentials changed?" }
  ],
  "x2-017": [
    { q: "Employees get a fake delivery text with a link, then a fake bank call asking for a code. What are these two attacks called, in that order?" },
    { q: "Which pair names phishing by SMS and phishing by phone call?" }
  ],
  "h2-001": [
    { q: "An attacker takes over the CEO's actual mailbox and uses it to ask accounts payable to change a vendor's bank details. Which term BEST fits?" },
    { q: "The fraud request came from a real, compromised company mailbox, not a look-alike address. Which term BEST describes the attack?" }
  ],
  // ---- Domain 3 ----
  "x3-007": [
    { q: "A site-to-site VPN must keep packet contents confidential. Which IPsec protocol provides that?" },
    { q: "Which IPsec protocol adds encryption, not just integrity, to the payload?" }
  ],
  "x3-008": [
    { q: "Every corporate laptop already has its own certificate. Which Wi-Fi setup BEST uses that for strong, per-device authentication?" },
    { q: "Which wireless configuration avoids shared passphrases entirely by using certificates on managed devices?" }
  ],
  "x3-009": [
    { q: "Replication traffic between two offices crosses the public internet. Which option protects it while it's moving?" },
    { q: "Which choice protects data in motion between sites, rather than data stored on a disk?" }
  ],
  "x3-010": [
    { q: "Security wants to see which unapproved cloud apps staff use and stop sensitive files being uploaded to them. Which tool?" },
    { q: "Which product sits between users and SaaS apps to find shadow IT and apply DLP policies?" }
  ],
  "x3-011": [
    { q: "A plant controller speaks a protocol with no authentication and can't be upgraded. What is the BEST compensating control?" },
    { q: "Which approach BEST protects legacy industrial devices whose protocols have no built-in security?" }
  ],
  "x3-013": [
    { q: "The team needs a sensor that sits in the traffic path and drops known exploit traffic. Which device?" },
    { q: "Which device is placed inline and can stop an attack, not just alert on it?" }
  ],
  "x3-014": [
    { q: "Contractors must work with sensitive files without the data ever being stored on their own laptops. Which technology fits?" },
    { q: "Which solution hosts users' desktops in the data center and sends only the screen to the device?" }
  ],
  // ---- Domain 4 ----
  "x4-011": [
    { q: "An account that normally logs on 9–5 starts pulling large amounts of data overnight. Which capability flagged it by comparing against normal behavior?" },
    { q: "Which tool builds a baseline of each user's normal activity and alerts on deviations?" }
  ],
  "x4-012": [
    { q: "The SOC wants one platform that ties an endpoint alert to the phishing email and the cloud sign-in that preceded it. Which?" },
    { q: "Which detection platform correlates telemetry across endpoints, email, identity and cloud, not just endpoints?" }
  ],
  "x4-013": [
    { q: "Domain admin passwords live in a vault, change after each use, and are checked out only for approved tasks. Which solution provides this?" },
    { q: "Which solution vaults and rotates privileged credentials and records admin sessions?" }
  ],
  "x4-014": [
    { q: "SPF and DKIM are set up, but spoofed mail still reaches inboxes. Which record tells receivers to reject mail that fails?" },
    { q: "Which email standard publishes the domain owner's policy (none, quarantine or reject) and asks for reports?" }
  ],
  "x4-015": [
    { q: "An auditor wants automated proof that servers match a hardening benchmark, using standard checklists. Which protocol suite does this?" },
    { q: "Which suite uses OVAL and XCCDF content to scan configurations against a baseline automatically?" }
  ],
  "x4-016": [
    { q: "An analyst needs to see the actual contents of a suspicious transfer, not just its size and endpoints. Which data source?" },
    { q: "NetFlow shows the connection happened. Which source shows what was inside it?" }
  ],
  "x4-017": [
    { q: "Only the RADIUS server has a certificate; users sign in with a username and password inside a TLS tunnel. Which EAP method is this?" },
    { q: "Which EAP method needs a server certificate but not client certificates, and protects the password exchange in a tunnel?" }
  ],
  "x4-019": [
    { q: "A Linux web server should stay confined to its own files even if it's compromised as root. Which mechanism enforces that mandatory policy?" },
    { q: "Which Linux security module applies mandatory access control labels to processes and files?" }
  ],
  "x4-020": [
    { q: "Litigation is likely after an incident. Before anything else happens to the relevant mailboxes, what must be put in place?" },
    { q: "Which step stops the normal deletion of data that may be needed as evidence?" }
  ],
  "x4-021": [
    { q: "A firewall must allow device administrators to authenticate to a TACACS+ server. Which port should be opened?" },
    { q: "Which transport and port does TACACS+ use?" }
  ],
  "x4-022": [
    { q: "Admins should have no standing rights; elevation is granted for one change ticket and then removed automatically. Which concept is this?" },
    { q: "Which access approach grants privileges only for the time a task needs them?" }
  ],
  "h4-001": [
    { q: "EDR shows ransomware encrypting shares from one workstation. What is the FIRST response action?" },
    { q: "An infected host is actively spreading malware. Which action comes FIRST in the response?" }
  ],
  // ---- Domain 5 ----
  "x5-007": [
    { q: "Two agencies want a document that assigns each one specific duties, going beyond a statement of intent. Which document?" },
    { q: "Which agreement spells out each party's responsibilities and is more formal than an MOU?" }
  ],
  "x5-008": [
    { q: "A retailer collects customer data and hires a cloud firm to store it. Under GDPR, which role does the retailer have?" },
    { q: "Under GDPR, which role determines the purposes and means of processing personal data?" }
  ],
  "x5-009": [
    { q: "Leadership wants an early-warning metric that phishing risk is rising. Which is the BEST key risk indicator?" },
    { q: "Which metric would serve as a KRI for social-engineering exposure?" }
  ],
  "x5-010": [
    { q: "Before signing with a vendor, you want an independent auditor's report that its controls worked over the last year. Which report?" },
    { q: "Which report gives third-party assurance of control effectiveness over a period of time, not just on one date?" }
  ],
  "x5-011": [
    { q: "Rather than spend on new controls, the company buys a policy that pays out after a breach. Which risk strategy is this?" },
    { q: "Which risk response shifts the financial impact of an incident to another party?" }
  ],
  "x5-012": [
    { q: "Before a penetration test starts, which document lists in-scope systems, test windows and forbidden techniques?" },
    { q: "Which document sets the boundaries of what a penetration tester is allowed to do?" }
  ],
  "x5-013": [
    { q: "A merchant outsources card processing to a SaaS provider. Which standard still applies, and who answers for compliance?" },
    { q: "Card payments are handled entirely by a vendor's cloud service. Which standard applies, and does accountability move to the vendor?" }
  ],
  "x5-015": [
    { q: "A legacy system can't meet the patching standard, so the CISO signs off on a documented deviation that expires in six months. What is this?" },
    { q: "Which risk-register entry records an approved, time-limited departure from a policy, with an owner and compensating controls?" }
  ]
});
