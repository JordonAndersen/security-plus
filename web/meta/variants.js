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
  "x1-001": [
    { q: "A vendor later claims they never agreed to a contract. Which algorithm lets you prove they signed it?" },
    { q: "Which option uses the signer's private key, so the signer can't later deny having signed a document?" }
  ],
  "x1-002": [
    { q: "Full-disk encryption on a company laptop keeps its keys in a chip soldered to the motherboard. What is that chip?" },
    { q: "Which hardware component stores and seals a single computer's disk-encryption keys?" }
  ],
  "x1-003": [
    { q: "A browser needs to know right now whether one server's certificate has been revoked, without downloading a whole list. What does it query?" },
    { q: "Which protocol answers a live yes/no question about whether a specific certificate is still valid?" }
  ],
  "x1-004": [
    { q: "An admin creates a key pair on a web server and needs to send the public key and subject details to the certificate authority. What file does she send?" },
    { q: "Which file holds a public key plus identifying details and is submitted to a CA so it can issue a certificate?" }
  ],
  "x1-009": [
    { q: "A cloud workload must keep sensitive data protected even while the CPU is actively processing it. Which TWO technologies do this? (Choose two.)" },
    { q: "Which TWO protect data while it is loaded in memory and being computed on? (Choose two.)" }
  ],
  "d1-001": [
    { q: "An attacker quietly changes the dosage numbers in a pharmacy database but copies nothing out. Which security goal was compromised?" },
    { q: "Records were altered without permission, though nobody outside saw them and the system stayed up. Which CIA principle was broken?" }
  ],
  "d1-002": [
    { q: "A manager claims he never sent an email approving a wire transfer. What would have proven he did?" },
    { q: "Which technique lets a recipient prove to a third party exactly who sent an email?" }
  ],
  "d1-003": [
    { q: "An auditor wants to see which commands an admin ran after signing in to a server. Which part of AAA provides that record?" },
    { q: "Logging session times, commands and data used, after a user is already signed in, is which AAA function?" }
  ],
  "d1-004": [
    { q: "A new CISO maps each existing control to a framework's requirements and lists the ones the company doesn't meet yet. What is she doing?" },
    { q: "Comparing where security is today against a target baseline to find what's missing is called:" }
  ],
  "d1-005": [
    { q: "A retailer wants to stop someone driving a car through its glass storefront without blocking people walking in. What should it install?" },
    { q: "Which short, sturdy barrier stops vehicles but lets people walk between them?" }
  ],
  "d1-006": [
    { q: "A data center entrance has two doors, and the second won't open until the first has closed behind you. What does this stop?" },
    { q: "Which physical attack is a mantrap mainly designed to defeat?" }
  ],
  "d1-007": [
    { q: "A fake database row for a customer who doesn't exist triggers an alert the moment anyone queries it. What is this fake record?" },
    { q: "Which deception technique uses bait data with no legitimate use, so any use signals an intruder?" }
  ],
  "d1-008": [
    { q: "Which chip on a PC's motherboard records boot measurements and protects the BitLocker key?" },
    { q: "Measured boot results and a laptop's disk-encryption keys are kept in which built-in component?" }
  ],
  "d1-009": [
    { q: "A bank must sign millions of transactions a day using keys that can never leave tamper-resistant hardware. What should it buy?" },
    { q: "Which device is built for high-volume, tamper-resistant key generation and storage at enterprise scale?" }
  ],
  "d1-010": [
    { q: "A team moves from 128-bit to 256-bit AES keys. What changes?" },
    { q: "What is the effect of choosing AES-256 instead of AES-128?" }
  ],
  "d1-011": [
    { q: "A running database holds Social Security numbers in one column. Which encryption keeps just that column protected while the rest stays readable to the app?" },
    { q: "Disk encryption doesn't help once a database is mounted. Which encryption protects one sensitive column in a live database?" }
  ],
  "d1-012": [
    { q: "A message is hidden inside the pixels of a vacation photo, so nobody knows it's there. Which technique is this?" },
    { q: "Which technique hides the very existence of data instead of scrambling it with a key?" }
  ],
  "d1-013": [
    { q: "A shared record of transactions is copied across many nodes, and each block includes the previous block's hash, so history can't be quietly rewritten. What is it?" },
    { q: "Which technology makes tampering detectable by linking each block of records to the hash of the one before it?" }
  ],
  "d1-014": [
    { q: "A phone app needs to know whether a single server certificate is revoked right now, without fetching a long list. Which protocol?" },
    { q: "Which protocol asks a responder for the current status of just one certificate?" }
  ],
  "d1-015": [
    { q: "Which certificate is signed by its own key and pre-installed in operating system trust stores?" },
    { q: "In a certificate chain, which certificate has no issuer above it?" }
  ],
  "d1-016": [
    { q: "A patch breaks the payroll system at 2 a.m. Which part of the change request tells the team exactly how to roll it back?" },
    { q: "Which change management item describes how to undo a change and return to the last good state?" }
  ],
  "d1-017": [
    { q: "Updating a shared authentication service will briefly break the three apps that rely on it. What should the change request record about those apps?" },
    { q: "Other systems that will be affected because they rely on the component being changed are called:" }
  ],
  "d1-018": [
    { q: "Which TWO tools mislead or disrupt attackers rather than physically keeping them out? (Choose two.)" },
    { q: "A security team wants to lure intruders and cut off malware's command channel. Which TWO technologies fit? (Choose two.)" }
  ],
  "d1-019": [
    { q: "A sensor in a server room alerts when it senses movement after hours but can't stop anyone. Which control type is it?" },
    { q: "Infrared, ultrasonic and microwave motion sensors are which kind of control?" }
  ],
  "d1-020": [
    { q: "A battery-powered sensor needs public-key crypto as strong as 3072-bit RSA but with far less processing. Which algorithm?" },
    { q: "Which asymmetric algorithm reaches the same strength as RSA with much shorter keys?" }
  ],
  "d1-021": [
    { q: "Two users chose the same password, yet their stored hashes look completely different. What made that happen?" },
    { q: "Why is a unique random value added to each password before hashing?" }
  ],
  "d1-022": [
    { q: "A server wants each TLS session to use a fresh key that is thrown away afterward, so old sessions stay safe if its key leaks. Which key exchange?" },
    { q: "Which key exchange gives perfect forward secrecy by creating new temporary keys for each session?" }
  ],
  "h1-001": [
    { q: "An auditor needs proof of exactly which administrator changed a firewall rule, in a way the admin can't dispute. Which setup BEST supports that?" },
    { q: "Which approach gives non-repudiation for administrator actions?" }
  ],
  "h1-002": [
    { q: "Backups can only be reached through an MFA-protected jump host and are stored encrypted. How should these two controls be classified?" },
    { q: "A jump host requiring MFA and encrypted backups both protect the backup server. Which description fits them BEST?" }
  ],
  "h1-003": [
    { q: "A firewall upgrade is scheduled tonight. Which change management item does the MOST to limit an outage if the upgrade goes wrong?" },
    { q: "Which prepared item MOST directly limits downtime when a planned change fails?" }
  ],
  "h1-004": [
    { q: "A customer validates a software update's signature against the vendor's certificate and it checks out. What does that confirm? (Choose two.)" },
    { q: "Code signed with a publisher's private key passes verification. Which TWO things are now true? (Choose two.)" }
  ],
  "h1-005": [
    { q: "A cloud app's signing keys must sit in FIPS 140-2 Level 3 validated, tamper-resistant hardware. Which option is STRONGEST?" },
    { q: "Which key storage option for a cloud application meets hardware tamper-resistance requirements?" }
  ],
  "h1-006": [
    { q: "In a Zero Trust design, which component evaluates policy and makes the allow or deny decision for each access request?" },
    { q: "Zero Trust splits access control into parts. Which part actually decides whether a request is allowed?" }
  ],
  "h1-007": [
    { q: "A junior admin says hashing passwords encrypts them. Which statement about hashing is actually true?" },
    { q: "Which property of a cryptographic hash is CORRECT?" }
  ],
  "h1-008": [
    { q: "Access to an internal app is granted only if the laptop is compliant and the user passes MFA, and both are checked again mid-session. What concept is this?" },
    { q: "Which approach keeps re-checking identity, device health and context during a session instead of trusting once at login?" }
  ],
  "h1-009": [
    { q: "A fake share called \"HR_Salaries_Old\" exists only to raise an alert if anyone opens it. Why is that alert so valuable?" },
    { q: "Why do decoy files and shares that no real user needs make good detection tools?" }
  ],
  "h1-010": [
    { q: "An attacker recorded a site's TLS traffic for months and later steals the server's private key. With forward secrecy in place, what happens?" },
    { q: "What does perfect forward secrecy protect after a server's long-term private key is compromised?" }
  ],
  "o11-001": [
    { q: "An HR policy says staff must lock their workstations whenever they step away. What category and type of control is it?" },
    { q: "A written rule telling employees to lock their screens is which control category and type?" }
  ],
  "o11-002": [
    { q: "After ransomware, files are brought back from last night's backup. What type of control is the restore?" },
    { q: "Which control type fixes or restores systems after an incident, as restoring from backup does?" }
  ],
  "o11-003": [
    { q: "An old app can't do MFA, so it's placed behind an MFA-protected VPN and its logs are reviewed daily. Which control type BEST describes this?" },
    { q: "When a required control can't be used, an alternative that gives similar protection is which type?" }
  ],
  "o11-004": [
    { q: "A notice on the fence says \"This area is monitored by CCTV.\" What type of control is the notice itself?" },
    { q: "Which control type is a warning sign meant to discourage intruders?" }
  ],
  "o11-005": [
    { q: "Which control is implemented in technology and identifies, rather than stops, malicious activity?" },
    { q: "Which of these is a technical detective control?" }
  ],
  "o11-006": [
    { q: "Which TWO controls are governance-focused managerial controls? (Choose two.)" },
    { q: "Which TWO are administrative (managerial) controls? (Choose two.)" }
  ],
  "o11-007": [
    { q: "Which example fits an operational control?" },
    { q: "Operational controls are BEST described as:" }
  ],
  "o11-008": [
    { q: "A two-door entry that admits one person at a time is added to a data center. What category and type of control is it?" },
    { q: "A mantrap that stops tailgating is which control category and type?" }
  ],
  "o11-009": [
    { q: "Floodlights that snap on when someone walks through the lot at night are BEST classified as:" },
    { q: "Which category and type describes security lighting that discourages intruders?" }
  ],
  "o11-010": [
    { q: "A monitor notices a changed web file, and automation then puts back the known-good version. How are these two controls classified?" },
    { q: "File integrity monitoring paired with an automatic restore from a clean copy: which types are they?" }
  ],
  "o13-001": [
    { q: "A change to the shared ERP system affects finance, sales and logistics. Who should approve it?" },
    { q: "Which group reviews risk, impact and timing before approving significant production changes?" }
  ],
  "o13-002": [
    { q: "The CAB asks which users and services will be affected by a change, and how badly. What activity is this?" },
    { q: "Estimating what a change will affect, and the risk of making it or not, is called:" }
  ],
  "o13-003": [
    { q: "A server update needs a reboot, and staff can't lose access during the workday. Which change management element handles this?" },
    { q: "Which part of change management schedules work for the time when it will disrupt the fewest users?" }
  ],
  "o13-004": [
    { q: "Months after a firewall change, troubleshooting is slowed because the documentation no longer matches reality. Which task was skipped?" },
    { q: "Which post-change documentation step is MOST commonly forgotten?" }
  ],
  "o13-005": [
    { q: "A newly rolled-out endpoint agent refuses to start on every server. What change management step was MOST likely missed?" },
    { q: "New software deployed through a change won't run anywhere. Which technical implication was probably overlooked?" }
  ],
  "o13-006": [
    { q: "Which TWO technical implications should a change request address? (Choose two.)" },
    { q: "When reviewing a change, which TWO technical factors must be considered? (Choose two.)" }
  ],
  "o13-007": [
    { q: "Every firewall configuration change is committed to a Git repository with a reviewer and can be reverted. Which change management concept is this?" },
    { q: "Tracking who changed what and when, with easy rollback, describes which concept?" }
  ],
  "o13-008": [
    { q: "A library upgrade passed staging tests, but in production it broke an old app that needed the previous version. What was overlooked?" },
    { q: "A change broke a legacy system that relied on the component being upgraded. Which consideration was missed?" }
  ],
  "o13-009": [
    { q: "Who is the change owner in a change management process?" },
    { q: "Which description fits the owner of a change?" }
  ],
  "o13-010": [
    { q: "A zero-day under active attack is patched immediately rather than waiting for the weekly CAB. How does this stay within change management?" },
    { q: "What keeps an urgent, out-of-cycle patch compliant with the change process?" }
  ],
  "d1-101": [
    { q: "Two systems share a secret key and need to confirm a message wasn't altered and came from the other system. What should they use?" },
    { q: "Which technique combines a hash with a shared key to prove both integrity and authenticity?" }
  ],
  "d1-102": [
    { q: "An admin exports a web server's certificate together with its private key into one password-protected file. Which format is it?" },
    { q: "Which file format bundles a certificate chain and its private key?" }
  ],
  "d1-103": [
    { q: "An audit flags a legacy system still encrypting with Triple DES. Which algorithm is the problem?" },
    { q: "Which symmetric cipher has a 64-bit block size and is deprecated by NIST?" }
  ],
  "d1-104": [
    { q: "Which physical control discourages intruders mainly after dark by removing hiding places?" },
    { q: "Lights that switch on when someone moves nearby are an example of which kind of control?" }
  ],
  "d1-105": [
    { q: "After logging in successfully, a user tries to open the HR share and the system checks her permissions. What is that check?" },
    { q: "Deciding what a verified user is allowed to access is which step?" }
  ],
  "d1-106": [
    { q: "A company uses firewalls, EDR, MFA and encryption so that if one control fails, the others still protect the data. What principle is this?" },
    { q: "Which principle layers multiple different controls so that no single failure leads to compromise?" }
  ],
  "d1-107": [
    { q: "A microservice proves its identity to an API with a client certificate instead of a user logging in. Which concept is this?" },
    { q: "Devices and services proving who they are with certificates or tokens is called:" }
  ],
  "d1-108": [
    { q: "Which TWO are jobs of a certificate authority? (Choose two.)" },
    { q: "What TWO functions does a CA perform in a PKI? (Choose two.)" }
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
  "x2-001": [
    { q: "A switch feature checks every ARP reply against the DHCP snooping bindings and drops ones that don't match. Which attack does it stop?" },
    { q: "An attacker on the LAN keeps sending forged replies to claim the gateway's IP address. Which attack would Dynamic ARP Inspection block?" }
  ],
  "x2-002": [
    { q: "Investigators find attackers have quietly held access to a defense contractor's network for two years using custom tools. What is the MOST likely threat actor?" },
    { q: "Which term describes a patient, well-resourced attacker that stays hidden in a network for a long time, often backed by a nation-state?" }
  ],
  "x2-003": [
    { q: "A user installed a \"free game\" that secretly lets an attacker watch the screen and run commands on the PC. What type of malware is it?" },
    { q: "Which malware disguises itself as legitimate software while giving an attacker hidden control of the machine?" }
  ],
  "x2-004": [
    { q: "An attacker enters http://169.254.169.254/ into an app's \"import from URL\" field and gets cloud credentials back. Which attack is this?" },
    { q: "Which attack abuses an application into making requests on the attacker's behalf to systems only the server can reach?" }
  ],
  "x2-005": [
    { q: "A program confirms a user may open a file, but an attacker swaps the file for a link to a protected file before it is opened. What flaw is this?" },
    { q: "Which vulnerability is a race condition between verifying a resource and actually using it?" }
  ],
  "x2-006": [
    { q: "A scan finds routers answering management queries with the default read string \"public\". Which protocol is exposing device details?" },
    { q: "Which network management protocol in its older versions sends a cleartext community string and should be upgraded to v3?" }
  ],
  "x2-007": [
    { q: "A pen tester recovers a home router's Wi-Fi password in a few hours by brute-forcing an 8-digit setup PIN. Which feature should have been turned off?" },
    { q: "Which push-button or PIN-based Wi-Fi enrollment feature has a design flaw that makes its PIN easy to guess?" }
  ],
  "x2-008": [
    { q: "An attacker convinces a mobile carrier to move a victim's number to a new SIM card. Which second factor can the attacker now receive?" },
    { q: "Which MFA method fails if someone ports or swaps the user's phone number?" }
  ],
  "x2-010": [
    { q: "Data is being smuggled out inside DNS lookups. Which TWO signs would you expect in the DNS logs? (Choose two.)" },
    { q: "Which TWO observations MOST strongly suggest data exfiltration through DNS? (Choose two.)" }
  ],
  "x2-018": [
    { q: "Someone sets up an access point broadcasting the company's network name in the parking lot. Which TWO tools would spot it? (Choose two.)" },
    { q: "Which TWO systems monitor the airwaves for unauthorized access points posing as the corporate network? (Choose two.)" }
  ],
  "d2-001": [
    { q: "An attacker with custom zero-days, a large budget and years of patience targets a power grid for intelligence. Who is MOST likely behind it?" },
    { q: "Which threat actor usually has the most funding and skill and pursues long-term espionage against critical infrastructure?" }
  ],
  "d2-002": [
    { q: "Activists take down a whaling company's website and post their slogans on its homepage. What type of threat actor?" },
    { q: "Which threat actor is driven by political or social causes and often uses defacement or DDoS?" }
  ],
  "d2-003": [
    { q: "Sales staff start sharing quotes through a personal cloud account IT never approved. What does this create?" },
    { q: "Technology adopted by employees without IT's knowledge or approval is called:" }
  ],
  "d2-004": [
    { q: "Ransomware gangs and carding forums are MOST often motivated by what?" },
    { q: "Why do organized crime groups usually attack organizations?" }
  ],
  "d2-005": [
    { q: "Flash drives labeled \"Executive Bonuses\" are scattered in the lobby, hoping someone plugs one in. What threat vector is this?" },
    { q: "An attack that relies on someone connecting a found USB stick uses which vector?" }
  ],
  "d2-006": [
    { q: "A botnet takes over thousands of security cameras by logging in with the username and password printed in the manual. What weakness is it using?" },
    { q: "Which threat vector is closed by changing factory logins during hardening?" }
  ],
  "d2-007": [
    { q: "Attackers break into an IT outsourcing firm and then use its remote tools to reach every customer it manages. What type of attack?" },
    { q: "Compromising a trusted vendor or provider to reach its customers is called:" }
  ],
  "d2-008": [
    { q: "Malware spreads overnight from one unpatched server to hundreds more without anyone opening a file. What type is it?" },
    { q: "Which malware copies itself across a network by exploiting vulnerabilities, with no help from users?" }
  ],
  "d2-009": [
    { q: "Antivirus finds nothing on disk, yet an attacker is running encoded PowerShell commands in memory using Windows' own tools. What technique is this?" },
    { q: "Which attack technique abuses trusted built-in system utilities so there's no malicious file to scan?" }
  ],
  "d2-010": [
    { q: "A stranger with a reader in a backpack brushed past employees, and later their door badges were copied. Which attack happened?" },
    { q: "Which attack reads and duplicates a proximity access card from a short distance?" }
  ],
  "d2-011": [
    { q: "An attacker records a valid login exchange on the network and sends the same packets an hour later to get in. Which attack?" },
    { q: "Kerberos uses timestamps to stop which attack that re-sends captured authentication data?" }
  ],
  "d2-012": [
    { q: "An attacker in the middle strips stronger options from the handshake so both sides settle on TLS 1.0. What attack is this?" },
    { q: "Disabling legacy protocol versions on servers prevents which attack?" }
  ],
  "d2-013": [
    { q: "Researchers produce two different PDF files with identical SHA-1 hashes. What type of attack did they demonstrate?" },
    { q: "Why were MD5 and SHA-1 deprecated? Because they are vulnerable to which attack?" }
  ],
  "d2-014": [
    { q: "Logs show one login attempt with \"Spring2026!\" for each of 3,000 accounts, then nothing for an hour, then another password. What attack?" },
    { q: "Which attack stays under lockout thresholds by trying a few common passwords against many accounts?" }
  ],
  "d2-015": [
    { q: "After a streaming service's breach, attackers log in to employees' work accounts with the same email and password pairs. What is this?" },
    { q: "Which attack works because people reuse the same password on many sites?" }
  ],
  "d2-016": [
    { q: "A user logged in to their bank visits a malicious page whose hidden form silently submits a transfer to the bank. What attack is this?" },
    { q: "Anti-forgery tokens and SameSite cookies defend against which attack on authenticated sessions?" }
  ],
  "d2-017": [
    { q: "A PDF-from-URL feature is abused to fetch the cloud instance metadata service and return its credentials. What is this?" },
    { q: "Which attack makes a server send requests to internal resources it can reach but the attacker can't?" }
  ],
  "d2-018": [
    { q: "A regular user exploits a bug in a service running as SYSTEM and gains full admin rights. What happened?" },
    { q: "Gaining higher permissions than you were granted by exploiting a flaw is called:" }
  ],
  "d2-019": [
    { q: "A setuid program verifies that a temp file belongs to the user, but an attacker replaces it with a symlink before it is written. Which flaw?" },
    { q: "Which race condition happens when a resource changes between being checked and being used?" }
  ],
  "d2-020": [
    { q: "Developers find their C code copies user input into a fixed-size array without checking the length. What is the BEST fix?" },
    { q: "Which practice in code MOST directly prevents writing past the end of a memory buffer?" }
  ],
  "d2-021": [
    { q: "An S3 bucket of database backups was left with public read access. Which type of vulnerability is it?" },
    { q: "A cloud resource exposed by the customer's own wrong settings falls under which vulnerability category?" }
  ],
  "d2-022": [
    { q: "Which TWO log patterns MOST suggest someone else is using an employee's credentials? (Choose two.)" },
    { q: "Which TWO signs point to a stolen account rather than normal IT activity? (Choose two.)" }
  ],
  "d2-023": [
    { q: "An attacker has phished one laptop. Which control BEST stops them from reaching servers in other departments?" },
    { q: "VLANs, ACLs and microsegmentation reduce which risk after an initial compromise?" }
  ],
  "d2-024": [
    { q: "An infusion pump runs an old OS the vendor will never update. How should it be protected?" },
    { q: "When a device can't be patched, which compensating control BEST limits the exposure?" }
  ],
  "d2-025": [
    { q: "A new web server comes with FTP, Telnet and a sample app installed. What hardening step MOST shrinks what attackers can target?" },
    { q: "Which practice reduces attack surface the most during server build-out?" }
  ],
  "d2-026": [
    { q: "An automated call claiming to be the bank's fraud team asks the customer to read back a code. What attack is this?" },
    { q: "Which social engineering attack uses phone calls or voicemail?" }
  ],
  "d2-027": [
    { q: "Malware edits a PC's hosts file so the real bank URL resolves to an attacker's server. Which attack?" },
    { q: "Which attack sends users to a fake site even when they type the right address?" }
  ],
  "d2-028": [
    { q: "A developer hides code that deletes the payroll database if his account is ever disabled. What is this?" },
    { q: "Which malicious code waits quietly until a condition, like a date, triggers it?" }
  ],
  "d2-029": [
    { q: "Malware has patched the kernel so it never appears in process lists or file listings. What is it MOST likely?" },
    { q: "Which malware often requires booting from clean media or reimaging because it hides inside the OS itself?" }
  ],
  "d2-030": [
    { q: "Developers must stop SQL and command injection in their own application code. Which TWO changes help? (Choose two.)" },
    { q: "Which TWO coding practices fix injection flaws? (Choose two.)" }
  ],
  "d2-031": [
    { q: "A switch's MAC address table fills with thousands of fake entries and it starts sending traffic out every port. What attack is this?" },
    { q: "Which attack overflows a switch's CAM table so the attacker can sniff traffic meant for others?" }
  ],
  "d2-032": [
    { q: "Hosts on a LAN suddenly map the gateway's IP to an attacker's MAC address. What is the attacker preparing?" },
    { q: "Gratuitous forged ARP replies are used to set up which kind of attack?" }
  ],
  "d2-033": [
    { q: "Card numbers are stolen from many online stores at once through a shared analytics script that was tampered with. What kind of attack?" },
    { q: "Which attack injects skimming code into a third-party script that many checkout pages load?" }
  ],
  "d2-034": [
    { q: "A finance employee angry about being disciplined emails payroll files to a personal account before quitting. What kind of threat actor?" },
    { q: "Which threat actor already has legitimate access and misuses it, often for revenge or money?" }
  ],
  "h2-002": [
    { q: "A caller posing as IT uses details about the employee's team and project to sound legitimate, then asks for her MFA code. Which TWO techniques are combined? (Choose two.)" },
    { q: "An attacker phones a user with a well-researched cover story to get a one-time code. Which TWO social engineering techniques is he using? (Choose two.)" }
  ],
  "h2-003": [
    { q: "Attackers try a handful of common passwords against every account in the company's cloud tenant. What is the BEST defense?" },
    { q: "Which control MOST effectively stops password spraying against a cloud identity provider?" }
  ],
  "h2-004": [
    { q: "An on-path attacker keeps users on plain HTTP by rewriting HTTPS links into HTTP. Which control defeats the stripping step?" },
    { q: "Which control makes browsers refuse to load a site over HTTP, so SSL stripping fails?" }
  ],
  "h2-005": [
    { q: "An access log shows a request for /download?file=%2e%2e%2f%2e%2e%2fetc%2fpasswd. What attack is this?" },
    { q: "A request contains encoded ../ sequences aimed at a system file. What is the attacker trying to do?" }
  ],
  "h2-006": [
    { q: "Which vulnerability exists only because workloads share a hypervisor?" },
    { q: "Which threat applies specifically to virtual machines and cloud hosts rather than to all systems?" }
  ],
  "h2-007": [
    { q: "A cloud team leaves a container orchestration API reachable from the internet with no login required. How is this weakness categorized?" },
    { q: "An exposed, unauthenticated management interface in the cloud is BEST described as which vulnerability type?" }
  ],
  "h2-008": [
    { q: "An employee plugs in a USB cable left in the break room, and it starts typing commands as if it were a keyboard. What attack is this?" },
    { q: "A device posing as a keyboard injects keystrokes when connected. Which threat vector and attack is this?" }
  ],
  "h2-009": [
    { q: "Which observation MOST strongly suggests a self-spreading worm rather than one compromised machine?" },
    { q: "What network pattern indicates malware is propagating on its own across the LAN?" }
  ],
  "h2-010": [
    { q: "A look-alike domain hosts a perfect copy of the company's sign-in page. Which control BEST keeps stolen credentials from being useful?" },
    { q: "Users are lured to a cloned login page on a typo domain. What MOST reduces the success of this credential theft?" }
  ],
  "h2-011": [
    { q: "Why do plant operators often leave old control-system devices without updates?" },
    { q: "What MOST often keeps legacy industrial control devices from being patched?" }
  ],
  "h2-012": [
    { q: "A caller who knows an executive's ID number and birth date asks the help desk to reset her MFA. What should the help desk do?" },
    { q: "What is the BEST control against social engineering attacks that target help desk MFA resets?" }
  ],
  "h2-013": [
    { q: "Which TWO attacks are stopped by validating and sanitizing user input? (Choose two.)" },
    { q: "Checking user input in a web application defends against which TWO attacks? (Choose two.)" }
  ],
  "h2-014": [
    { q: "Staff were infected after visiting an industry news site they trust and use daily, which attackers had compromised. What attack is this, and what helps most?" },
    { q: "Attackers compromise a legitimate website their targets frequent. Which attack is this, paired with the BEST mitigation?" }
  ],
  "h2-015": [
    { q: "Attackers stayed hidden in an aerospace firm's network for over a year, steadily copying engineering designs. Which actor and trait fit BEST?" },
    { q: "Long dwell time, stealth and theft of intellectual property MOST likely point to which threat actor?" }
  ],
  "h2-016": [
    { q: "A supplier's remote access account was used to break in after the supplier was breached. What BEST reduces this risk going forward?" },
    { q: "How should third-party remote access be set up to limit damage if a vendor is compromised?" }
  ],
  "h2-017": [
    { q: "EDR shows the web server process launching a shell that runs whoami right after a form is submitted. What is happening?" },
    { q: "A web application's process spawns cmd.exe after user input. Which attack is MOST likely?" }
  ],
  "o21-001": [
    { q: "A teenager runs a downloaded DDoS tool against a school website without knowing how it works. What kind of threat actor is this?" },
    { q: "Which threat actor has low skill and relies entirely on tools written by others?" }
  ],
  "o21-002": [
    { q: "What sets an insider threat apart from every other threat actor?" },
    { q: "Which characteristic defines an insider threat?" }
  ],
  "o21-003": [
    { q: "A gang copies a law firm's client files and demands payment to keep them from being leaked. What motivation is this?" },
    { q: "Threatening to release stolen data unless a ransom is paid is driven by which motivation?" }
  ],
  "o21-004": [
    { q: "Military-linked hackers knock out an enemy nation's communications during an invasion. What is their motivation?" },
    { q: "Cyberattacks carried out to support a military campaign fall under which motivation?" }
  ],
  "o21-005": [
    { q: "A researcher discovers a bug, tells the vendor privately and never exploits it. What motivation does this show?" },
    { q: "Responsible disclosure through a bug bounty reflects which motivation?" }
  ],
  "o21-006": [
    { q: "When profiling threat actors, which TWO attributes does SY0-701 use? (Choose two.)" },
    { q: "Which TWO characteristics are used to compare threat actors in the exam objectives? (Choose two.)" }
  ],
  "o21-007": [
    { q: "Employees who sign up for unapproved apps usually mean well. Why is shadow IT still treated as a threat actor?" },
    { q: "What makes shadow IT a source of risk even without bad intent?" }
  ],
  "d2-101": [
    { q: "After compromising a web server, an attacker uses its stored credentials to log in to database and file servers. What attack stage is this?" },
    { q: "Pivoting from the first compromised host to others inside the network is called:" }
  ],
  "d2-102": [
    { q: "An attacker dumps NTLM hashes from memory and uses them to log in to other servers without ever cracking them. What attack?" },
    { q: "Credential Guard and limiting local admin rights help defend against which attack?" }
  ],
  "d2-103": [
    { q: "A free flashlight app quietly records the user's browsing and location and sends it to a third party. Which malware type?" },
    { q: "Which malware collects information about a user without consent?" }
  ],
  "d2-104": [
    { q: "Malware loads its code into a trusted, running process so it runs with that process's rights and blends in. What technique?" },
    { q: "DLL injection is an example of which attack?" }
  ],
  "d2-105": [
    { q: "An attacker broadcasts a rogue access point with the company's network name to harvest logins. What is this?" },
    { q: "Which wireless attack impersonates a legitimate access point?" }
  ],
  "d2-106": [
    { q: "Contacts and messages are copied off a phone over Bluetooth without the owner noticing. What attack is this?" },
    { q: "Which Bluetooth attack steals data rather than just sending messages?" }
  ],
  "d2-107": [
    { q: "Thousands of files on a share are suddenly renamed with a strange new extension, and text files appear in every folder. What is MOST likely happening?" },
    { q: "Which sign MOST strongly points to ransomware encrypting files on the network?" }
  ],
  "d2-108": [
    { q: "Attackers are exploiting a flaw the vendor hasn't fixed yet. What should the security team do right away?" },
    { q: "What is the BEST immediate response to an actively exploited zero-day with no patch?" }
  ],
  "d2-109": [
    { q: "Phishing emails link to \"micros0ft-login.com\", a domain built to look like the real brand. What technique is this?" },
    { q: "Registering a look-alike domain to trick users is called:" }
  ],
  "d2-110": [
    { q: "A botnet of thousands of infected devices floods a website until it can't respond. What attack?" },
    { q: "Which attack uses many compromised systems to exhaust a target's bandwidth or resources?" }
  ],
  "d2-111": [
    { q: "Why is it dangerous to keep running an operating system the vendor no longer supports?" },
    { q: "What makes end-of-life software a lasting vulnerability?" }
  ],
  "d2-112": [
    { q: "Attackers keep sending Word documents with malicious macros. Which control BEST stops those macros from running?" },
    { q: "Which configuration MOST effectively blocks macro malware delivered by email?" }
  ],
  "d2-113": [
    { q: "Which TWO observations suggest traffic is being intercepted by an attacker in the middle? (Choose two.)" },
    { q: "Which TWO signs point to an on-path attack on the LAN? (Choose two.)" }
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
  "x3-001": [
    { q: "A login form is being hit with ' OR 1=1 -- payloads. Which device inspects HTTP traffic and is BEST for blocking them?" },
    { q: "Which security appliance is purpose-built to inspect web requests and stop application-layer attacks like SQL injection?" }
  ],
  "x3-002": [
    { q: "A company wants branch networking and web filtering, cloud app control and zero-trust access, all delivered from the cloud. What architecture is this?" },
    { q: "Which architecture merges wide-area networking with security services such as a secure web gateway and ZTNA, delivered from cloud points of presence?" }
  ],
  "x3-003": [
    { q: "A team rents virtual machines in the cloud and installs their own Windows Server image. Under which model are they responsible for OS patches?" },
    { q: "In which cloud service model does the provider stop at the hypervisor, leaving the operating system to the customer?" }
  ],
  "x3-004": [
    { q: "The business can tolerate losing 4 hours of transactions, but the last good backup was 18 hours old. Which target was missed?" },
    { q: "Which recovery objective measures how much data, in time, can be lost after an incident?" }
  ],
  "x3-005": [
    { q: "When building power cuts out, servers keep running on batteries long enough to shut down cleanly. Which device provides this?" },
    { q: "Which device bridges a short power loss with battery power?" }
  ],
  "x3-006": [
    { q: "A team defines its servers, networks and firewall rules in Terraform files stored in Git. What practice is this?" },
    { q: "Which practice builds infrastructure from code files that can be reviewed, versioned and redeployed the same way every time?" }
  ],
  "x3-012": [
    { q: "An outage at one cloud provider took a company offline for a day. Which TWO design changes would MOST reduce that risk? (Choose two.)" },
    { q: "Which TWO approaches remove dependence on a single cloud provider or location? (Choose two.)" }
  ],
  "d3-001": [
    { q: "A company runs its own Linux images on rented cloud VMs. Who applies the OS security updates, and under which model?" },
    { q: "Under which service model does the customer manage the operating system and everything above it?" }
  ],
  "d3-002": [
    { q: "Whether a company uses IaaS, PaaS or SaaS, what can it never hand off to the provider?" },
    { q: "Under the shared responsibility model, which duty stays with the customer in every cloud model?" }
  ],
  "d3-003": [
    { q: "A security team configures its perimeter firewall to drop everything if it crashes, even if that causes an outage. Which failure mode?" },
    { q: "Which failure mode chooses security over availability by blocking traffic when a device fails?" }
  ],
  "d3-004": [
    { q: "Fire code requires exit doors with electronic locks to release when power is lost. Which failure mode is that?" },
    { q: "When people's safety is at stake, which failure mode should electronic exit locks use?" }
  ],
  "d3-005": [
    { q: "One sensor watches a copy of traffic from a SPAN port; the other sits in the traffic path. Which statement describes the difference?" },
    { q: "What is the main operational difference between intrusion detection and intrusion prevention?" }
  ],
  "d3-006": [
    { q: "An online store needs a device that understands HTTP and blocks XSS payloads before they reach its web servers. What should it deploy?" },
    { q: "Which control filters web requests to protect an application from attacks like SQL injection?" }
  ],
  "d3-007": [
    { q: "A small office wants firewall, intrusion prevention, antivirus, web filtering and VPN in a single box. What should it buy?" },
    { q: "Which all-in-one appliance is simple to manage but becomes a single point of failure?" }
  ],
  "d3-008": [
    { q: "A firewall rule blocks a file-sharing app even when it switches to port 443. Which capability makes that possible?" },
    { q: "Which firewall capability identifies traffic by what application it is, not by which port it uses?" }
  ],
  "d3-009": [
    { q: "Employees' web requests pass through a server that blocks gambling sites, logs browsing and caches popular pages. What is that server's main job?" },
    { q: "What does a proxy that sits between internal users and the internet usually do?" }
  ],
  "d3-010": [
    { q: "A VPN must keep the contents of each IPsec packet secret. Which IPsec protocol provides that?" },
    { q: "Which part of IPsec provides confidentiality, not just integrity?" }
  ],
  "d3-011": [
    { q: "Two office firewalls build an IPsec VPN that wraps each whole packet, original headers included, inside a new one. Which mode?" },
    { q: "Which IPsec mode hides the original source and destination by encrypting the entire packet?" }
  ],
  "d3-012": [
    { q: "A retailer wants each store to use cheap broadband and LTE links, with a central controller choosing the best path for each application. Which technology?" },
    { q: "Which technology manages multiple WAN links from a central controller with application-aware routing?" }
  ],
  "d3-013": [
    { q: "A data center manages all its switches from one controller that programs their forwarding behavior through APIs. What approach is this?" },
    { q: "Which networking approach makes the network programmable by moving decisions to a central controller?" }
  ],
  "d3-014": [
    { q: "A water utility runs PLCs that speak Modbus and can't be rebooted during operation. What is its biggest security concern?" },
    { q: "Why are industrial control systems so hard to secure?" }
  ],
  "d3-015": [
    { q: "A help desk screen shows only the last four digits of a card, and the stored value is swapped for a random reference. Which TWO techniques are used? (Choose two.)" },
    { q: "Which TWO methods protect data by substituting or hiding it rather than encrypting it? (Choose two.)" }
  ],
  "d3-016": [
    { q: "A German regulator requires that citizens' records stay on servers inside the EU and under EU law. Which concept is this?" },
    { q: "Which concept says data is subject to the laws of the country where it physically resides?" }
  ],
  "d3-017": [
    { q: "A memory-scraping malware grabs card numbers while the payment app is processing them. Which data state was attacked?" },
    { q: "Data held in CPU registers or RAM while being worked on is in which state?" }
  ],
  "d3-018": [
    { q: "How should a company label CAD files for a product that hasn't been announced?" },
    { q: "Trade secrets and unreleased designs BEST fit which data classification?" }
  ],
  "d3-019": [
    { q: "Before patching a VM, an admin saves its exact state in seconds so it can be rolled back. What did she take?" },
    { q: "Which kind of copy freezes a VM or storage volume at a moment in time almost instantly?" }
  ],
  "d3-020": [
    { q: "When the power drops, the data center runs on batteries for a few minutes until the diesel backup starts. What supplies those minutes?" },
    { q: "Which device bridges the gap between a power cut and generator startup?" }
  ],
  "d3-021": [
    { q: "Department heads sit around a table and talk through what each would do if ransomware hit, with no systems touched. What test is this?" },
    { q: "Which DR test is discussion-only, cheap and focused on checking plans and roles?" }
  ],
  "d3-022": [
    { q: "During a DR test, the backup site processes the same live transactions as production so results can be compared. What is this test?" },
    { q: "Which DR test runs the recovery site alongside production without switching users over?" }
  ],
  "d3-023": [
    { q: "A critical service runs in two different cloud providers so a single provider's outage won't take it down. What is this?" },
    { q: "Avoiding a single cloud vendor as a point of failure is called:" }
  ],
  "d3-024": [
    { q: "Three web servers behind a load balancer all handle requests at the same time. Which configuration is this?" },
    { q: "In which setup do all nodes share the load continuously instead of one waiting on standby?" }
  ],
  "d3-025": [
    { q: "A company wants Wi-Fi authentication where both laptops and the RADIUS server prove themselves with certificates. Which EAP method?" },
    { q: "Which EAP type uses mutual certificate authentication and needs no passwords?" }
  ],
  "d3-026": [
    { q: "Why does defining cloud resources in reviewed, version-controlled templates improve security?" },
    { q: "Which benefit is the strongest security reason to adopt infrastructure as code?" }
  ],
  "d3-027": [
    { q: "A developer uploads a function that runs only when a file lands in storage and pays only for each run. What architecture is this?" },
    { q: "Which cloud architecture hides servers completely and charges per execution?" }
  ],
  "d3-028": [
    { q: "Backup copies are kept in a data center in another state, far from the main site. What does this protect against?" },
    { q: "Storing replicas far from the primary site, so one regional disaster can't hit both, is called:" }
  ],
  "d3-029": [
    { q: "A switch port shuts itself down when a second device's MAC address shows up on it. Which feature is doing this?" },
    { q: "Which switch feature limits each port to specific or a set number of MAC addresses?" }
  ],
  "d3-030": [
    { q: "Admins must connect to a hardened host before they can reach any server. Which TWO advantages does this give? (Choose two.)" },
    { q: "Which TWO are reasons to require admins to go through a bastion host? (Choose two.)" }
  ],
  "h3-001": [
    { q: "A flaw is found in the Python runtime supplied by a platform-as-a-service provider. Who should patch it?" },
    { q: "Under PaaS, whose job is it to patch a vulnerable language runtime that the platform provides?" }
  ],
  "h3-002": [
    { q: "An inline intrusion prevention device crashes, and leadership insists the online store must stay reachable. How should the device behave on failure?" },
    { q: "Which failure setting keeps traffic flowing, uninspected, when an inline security device fails?" }
  ],
  "h3-003": [
    { q: "Why might an operational technology network use a passive monitor on a tap instead of an inline blocking device?" },
    { q: "For a fragile industrial network, what is the main advantage of passive intrusion detection over inline prevention?" }
  ],
  "h3-004": [
    { q: "Which IPsec option proves where packets came from and that they weren't changed, but leaves the contents readable?" },
    { q: "A design needs packet authentication and integrity without encryption. Which IPsec protocol fits?" }
  ],
  "h3-005": [
    { q: "Backups run once a day at midnight; a crash at 6 p.m. loses 18 hours of data against a 4-hour tolerance. Which objective was missed?" },
    { q: "Losing more data than the business can tolerate, measured in hours, breaks which recovery objective?" }
  ],
  "h3-006": [
    { q: "The DR site is hot, but restoring the database there takes 10 hours and the recovery time target is 4. What change MOST likely fixes this?" },
    { q: "Failover keeps missing the RTO because data must be restored from backups first. What is the BEST improvement?" }
  ],
  "h3-007": [
    { q: "Shoppers lose their carts when the load balancer sends their next request to a different server. Which feature fixes this?" },
    { q: "Which load balancer setting keeps each client's session on the same back-end server?" }
  ],
  "h3-008": [
    { q: "Which design BEST matches a SASE architecture?" },
    { q: "A company wants networking and security delivered as cloud services close to users. Which architecture fits?" }
  ],
  "h3-009": [
    { q: "How can an organization stop infected laptops from attacking each other while still letting them reach servers?" },
    { q: "Which approach BEST blocks east-west traffic between endpoints?" }
  ],
  "h3-010": [
    { q: "Before picking encryption, DLP rules or storage, what must be decided about a data set first?" },
    { q: "Which decision comes first, because every protection choice depends on it?" }
  ],
  "h3-011": [
    { q: "EU customer records are hosted in Frankfurt, but support staff in the U.S. can open them remotely. Which concern does this raise MOST directly?" },
    { q: "Data stored in one jurisdiction but accessed from another MOST directly raises which issue?" }
  ],
  "h3-012": [
    { q: "A manager says the RAID array means the company doesn't need backups. Which statement is correct?" },
    { q: "What is TRUE about RAID?" }
  ],
  "h3-013": [
    { q: "Which corporate Wi-Fi setup gives the strongest protection, including against evil twin access points?" },
    { q: "Which wireless configuration is MOST secure for an enterprise?" }
  ],
  "h3-014": [
    { q: "An attacker gets permission to push commits to the repository that defines all of a company's cloud infrastructure. What is the biggest danger?" },
    { q: "With infrastructure as code, what is the GREATEST risk if the template repository is compromised?" }
  ],
  "h3-015": [
    { q: "A company worries that the cloud provider's own admins could read data in VM memory while it's being processed. Which control BEST addresses this?" },
    { q: "Which technology protects data while it's being computed on, even from the host's administrators?" }
  ],
  "d3-101": [
    { q: "A company's public web and mail servers sit in a separate zone between the internet and the internal LAN. What is that zone?" },
    { q: "Which network zone isolates internet-facing servers from the internal network?" }
  ],
  "d3-102": [
    { q: "A device in front of a web farm spreads incoming requests across servers and stops sending traffic to one that fails a health check. What is it?" },
    { q: "Which device improves availability by distributing client requests across a pool of servers?" }
  ],
  "d3-103": [
    { q: "A firewall remembers outbound connections and lets the replies back in without a separate inbound rule. What kind of firewall is it?" },
    { q: "Which firewall keeps a connection table and allows return traffic automatically?" }
  ],
  "d3-104": [
    { q: "Several state agencies with the same compliance needs share one cloud environment built for them. Which deployment model?" },
    { q: "Which cloud model is shared by a specific group of organizations with common concerns?" }
  ],
  "d3-105": [
    { q: "A company wants to discover which SaaS apps employees use and enforce DLP on them. Which tool?" },
    { q: "Which tool sits between users and cloud services to give visibility and enforce policy?" }
  ],
  "d3-106": [
    { q: "A nuclear plant's control systems have no network link to anything else; data moves only on approved media. What strategy is this?" },
    { q: "Physically isolating a network from all other networks is called:" }
  ],
  "d3-107": [
    { q: "BitLocker protects a laptop's files if the device is stolen. Which data state does it protect?" },
    { q: "Data sitting on a storage drive is in which state?" }
  ],
  "d3-108": [
    { q: "Ransomware encrypted a company's backups along with production. Which backup practice would have prevented that?" },
    { q: "What backup rule BEST ensures you can recover after ransomware?" }
  ],
  "d3-109": [
    { q: "Before the holiday rush, an online store checks it has enough servers, storage and staff for peak load. What is this?" },
    { q: "Which resilience concept makes sure people, technology and infrastructure can handle demand and growth?" }
  ],
  "d3-110": [
    { q: "An auditor finds routers sending SNMP community strings in cleartext. Which version should replace it?" },
    { q: "Which SNMP version adds user authentication and encryption?" }
  ],
  "d3-111": [
    { q: "Which TWO design choices MOST improve a web application's availability? (Choose two.)" },
    { q: "Which TWO measures remove single points of failure for a web application? (Choose two.)" }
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
  "x4-001": [
    { q: "A SOC needs firewall, server and VPN logs collected in one place, with alerts when events across them match an attack pattern. Which tool?" },
    { q: "Which system aggregates and correlates security events from across the environment?" }
  ],
  "x4-002": [
    { q: "When an impossible-travel alert fires, a platform automatically disables the account and opens a ticket. What kind of tool is running that playbook?" },
    { q: "Which tool runs automated response workflows across security products?" }
  ],
  "x4-003": [
    { q: "Network engineers must be allowed to run show commands on routers but not configuration commands, and every command must be logged. Which protocol fits BEST?" },
    { q: "Which AAA protocol encrypts the entire payload and can authorize each command an admin types on a switch?" }
  ],
  "x4-004": [
    { q: "Employees sign in once and reach a partner's web portal through an XML assertion from the company's identity provider. Which standard is this?" },
    { q: "Which federation standard carries identity assertions as signed XML documents?" }
  ],
  "x4-005": [
    { q: "A photo-printing site asks to read your cloud drive. You approve on the drive's own page and the site gets a limited token, not your password. Which standard is this?" },
    { q: "Which framework grants an app scoped, revocable access to a user's data without sharing the user's credentials?" }
  ],
  "x4-006": [
    { q: "A vendor advisory names a flaw with a unique ID like CVE-2024-3400 so everyone refers to the same bug. What is that identifier system?" },
    { q: "Which system gives each publicly known vulnerability a unique identifier?" }
  ],
  "x4-007": [
    { q: "An alert fires because the hash of /etc/shadow no longer matches its baseline. Which tool raised it?" },
    { q: "Which control hashes critical system files and alerts when they change unexpectedly?" }
  ],
  "x4-008": [
    { q: "An employee loses a company phone. IT locks it, wipes it remotely and confirms it had a passcode policy applied. Which system made that possible?" },
    { q: "Which platform pushes configuration and security policy to mobile devices and can erase them remotely?" }
  ],
  "x4-009": [
    { q: "An admin wants every domain-joined workstation to lock after 10 minutes and block USB storage. Which Windows mechanism pushes those settings?" },
    { q: "In Active Directory, which object applies configuration settings to groups of users and computers?" }
  ],
  "x4-010": [
    { q: "A user logs on once in the morning and then reaches file shares all day without typing the password again. Which Kerberos item allows this?" },
    { q: "Which Kerberos ticket, issued by the KDC at logon, is presented to request service tickets?" }
  ],
  "x4-018": [
    { q: "After a wave of real-time phishing proxies, a company wants MFA that a fake login page can't capture and replay. Which TWO should it choose? (Choose two.)" },
    { q: "Which TWO authentication methods resist phishing because they're bound to the real site or a certificate? (Choose two.)" }
  ],
  "d4-001": [
    { q: "A team is about to roll out secure configurations to all servers. What must it do before deploying anything?" },
    { q: "Which comes first in the lifecycle of a secure configuration baseline?" }
  ],
  "d4-002": [
    { q: "A Wi-Fi site survey produces a color-coded floor plan of signal strength. What is that called?" },
    { q: "Which output from a wireless survey shows coverage and dead spots across a building?" }
  ],
  "d4-003": [
    { q: "An attacker captured a home Wi-Fi handshake to crack offline, but the network uses WPA3 and the attack fails. Which feature stopped it?" },
    { q: "Which WPA3 handshake prevents offline dictionary attacks against the passphrase?" }
  ],
  "d4-004": [
    { q: "A build pipeline scans source code for flaws before it's ever compiled or run. Which testing type?" },
    { q: "Which kind of application testing reviews code at rest instead of a running app?" }
  ],
  "d4-005": [
    { q: "A session cookie was captured on plain HTTP. Which attribute would have made the browser send it only over encrypted connections?" },
    { q: "Which cookie flag keeps the browser from sending the cookie over unencrypted HTTP?" }
  ],
  "d4-006": [
    { q: "An email gateway runs each unknown attachment in an isolated VM and watches what it does before delivering it. What is this?" },
    { q: "Which technique executes suspicious files in a contained environment to observe their behavior?" }
  ],
  "d4-007": [
    { q: "Laptops from HR will be given to new hires in Sales. What should happen to the drives first?" },
    { q: "Which method makes data unrecoverable while leaving the drive usable?" }
  ],
  "d4-008": [
    { q: "An e-waste company shreds a hospital's old drives. Which document proves to auditors it happened?" },
    { q: "Which document records what was destroyed, when and how?" }
  ],
  "d4-009": [
    { q: "A scan that logs in to each server and checks installed packages finds far more missing patches than an outside scan did. What type of scan?" },
    { q: "Which vulnerability scan type gives the most accurate view of local software versions and settings?" }
  ],
  "d4-010": [
    { q: "A scanner flags an Apache flaw on a server that runs IIS. What is this result?" },
    { q: "A finding that turns out not to exist after investigation is a:" }
  ],
  "d4-011": [
    { q: "A vulnerability is rated 9.8 Critical. Which standard produced that number?" },
    { q: "Which system scores vulnerability severity on a 0 to 10 scale?" }
  ],
  "d4-012": [
    { q: "Hospitals in a region share indicators and attack reports through an industry-run organization. What is it?" },
    { q: "Which organization lets members of one sector share threat intelligence with each other?" }
  ],
  "d4-013": [
    { q: "A patch was installed for a critical finding. How should the team confirm it's actually fixed?" },
    { q: "Which step confirms remediation worked in the vulnerability management lifecycle?" }
  ],
  "d4-014": [
    { q: "A medical imaging server can't be patched until the vendor recertifies it next quarter. How should the open vulnerability be handled?" },
    { q: "When a patch must wait months for business reasons, what is the BEST way to manage the risk in the meantime?" }
  ],
  "d4-015": [
    { q: "A SOC wants one console that pulls logs from firewalls, servers and cloud apps and raises an alert when events across them line up. Which tool?" },
    { q: "Which platform normalizes and correlates events from many log sources to detect attacks?" }
  ],
  "d4-016": [
    { q: "A phishing alert in the SIEM automatically triggers a workflow that disables the user, quarantines the email and opens a ticket. What runs that workflow?" },
    { q: "Which tool runs response playbooks across security products without waiting for an analyst?" }
  ],
  "d4-017": [
    { q: "A server raises an alert because a system DLL's hash no longer matches its known-good value. Which control caught it?" },
    { q: "Which tool keeps hashes of critical files and alerts when they change?" }
  ],
  "d4-018": [
    { q: "A switch immediately notifies the management server when a port goes down, without being asked. What kind of message is that?" },
    { q: "Which SNMP message does a device send on its own initiative when something happens?" }
  ],
  "d4-019": [
    { q: "An employee tries to email a spreadsheet full of card numbers to a personal address, and the message is blocked. What blocked it?" },
    { q: "Which control inspects outgoing content and stops PII or card data from leaving?" }
  ],
  "d4-020": [
    { q: "A company wants its endpoint alerts combined with email, network and cloud signals in one detection platform. What is that called?" },
    { q: "Which technology broadens endpoint detection to correlate data from many security layers?" }
  ],
  "d4-021": [
    { q: "An accountant's account suddenly pulls gigabytes of files in the middle of the night, far outside normal patterns. Which tool would flag this?" },
    { q: "Which technology learns each user's normal activity and alerts on unusual deviations?" }
  ],
  "d4-022": [
    { q: "The company's resolver refuses to answer lookups for known phishing domains. What control is this?" },
    { q: "Which control stops users reaching malicious sites by blocking the name lookup?" }
  ],
  "d4-023": [
    { q: "On a Linux web server, a policy stops the httpd process from reading home directories even if it's compromised. Which feature?" },
    { q: "Which Linux module enforces mandatory access control on what each process may do?" }
  ],
  "d4-024": [
    { q: "An engineer was fired this morning. What matters MOST right now?" },
    { q: "Which offboarding step is the most urgent?" }
  ],
  "d4-025": [
    { q: "A university's students sign in to a publisher's site with their campus account; the publisher trusts the university's identity provider. Which concept?" },
    { q: "Which concept lets one organization trust identities issued by another, so users don't need separate accounts?" }
  ],
  "d4-026": [
    { q: "A calendar app asks for permission to read your mailbox, and you grant it a token on the mail provider's consent screen. Which protocol is this?" },
    { q: "Which protocol provides delegated authorization through access tokens?" }
  ],
  "d4-027": [
    { q: "An identity provider sends a signed XML assertion to a SaaS app so users don't log in again. Which standard?" },
    { q: "Which SSO standard uses XML assertions between an IdP and a service provider?" }
  ],
  "d4-028": [
    { q: "A policy allows finance staff to open payroll only from a compliant company device inside the country during business hours. Which access model?" },
    { q: "Which model grants access by evaluating attributes of the user, the resource and the environment?" }
  ],
  "d4-029": [
    { q: "An admin requests domain admin rights, gets approval and receives them for two hours, after which they vanish. What is this?" },
    { q: "Which privileged access practice removes standing admin rights and grants them only when needed, for a limited time?" }
  ],
  "d4-030": [
    { q: "Which TWO are possession factors? (Choose two.)" },
    { q: "Which TWO authentication factors depend on a physical item the user holds? (Choose two.)" }
  ],
  "d4-031": [
    { q: "Attackers run a convincing fake login page that relays everything users type. Which MFA would defeat it?" },
    { q: "Which second factor can't be replayed from a look-alike site because it's tied to the real site's origin?" }
  ],
  "d4-032": [
    { q: "Users keep changing their password ten times in a row to get back to their favorite. Which setting stops this?" },
    { q: "Which setting works with password history to prevent cycling straight back to an old password?" }
  ],
  "d4-033": [
    { q: "A CISO is warned that adding many automated playbooks has a downside. Which is a real one?" },
    { q: "Which drawback is listed for security automation and orchestration?" }
  ],
  "d4-034": [
    { q: "An analyst pulls an infected laptop's network cable so the malware can't spread. Which incident response phase is this?" },
    { q: "Isolating affected systems to stop the damage spreading happens in which phase?" }
  ],
  "d4-035": [
    { q: "Analysts use a new threat report to search logs for signs of an attacker that no alert has caught. What is this activity?" },
    { q: "Which activity assumes a breach and looks for hidden adversaries proactively?" }
  ],
  "d4-036": [
    { q: "A lawsuit is expected, so counsel orders that a manager's files and email must not be deleted under normal rules. What is this?" },
    { q: "Which instruction suspends normal deletion so potential evidence is preserved?" }
  ],
  "d4-037": [
    { q: "A seized laptop's log shows who took it, from whom, when and why at every hand-off. What is this record?" },
    { q: "Which documentation keeps evidence admissible by tracking everyone who handled it?" }
  ],
  "d4-038": [
    { q: "Why does an examiner hash a drive image at acquisition and again after analysis?" },
    { q: "What is the purpose of hashing a forensic image before working on it?" }
  ],
  "d4-039": [
    { q: "After recovery, investigators trace the breach back to an unpatched VPN device that let attackers in. What is this step?" },
    { q: "Which process finds the underlying cause of an incident so it doesn't happen again?" }
  ],
  "d4-040": [
    { q: "A team wants a scanner that checks each server automatically against CIS Benchmark settings using standard XCCDF content. What should it use?" },
    { q: "Which tool automates configuration compliance checks against published benchmarks?" }
  ],
  "d4-041": [
    { q: "Remote employees' laptops still block gambling sites at home because software on each laptop enforces the policy. What kind of filtering is this?" },
    { q: "Which web filtering keeps working when the device is off the corporate network?" }
  ],
  "d4-042": [
    { q: "A team has a list of confirmed vulnerabilities. Which TWO are ways to respond to them? (Choose two.)" },
    { q: "Which TWO actions belong to responding to vulnerabilities? (Choose two.)" }
  ],
  "d4-043": [
    { q: "Which TWO activities belong to managing hardware and software assets? (Choose two.)" },
    { q: "Which TWO tasks are part of the asset management lifecycle? (Choose two.)" }
  ],
  "d4-044": [
    { q: "Why does a security team encourage everyone to use a password manager?" },
    { q: "What is the main security benefit of a password manager?" }
  ],
  "h4-002": [
    { q: "A responder arrives at a running, compromised server. Which evidence should be captured before anything else?" },
    { q: "Following the order of volatility, what should be collected first from a live system?" }
  ],
  "h4-003": [
    { q: "A detection rule fires constantly on legitimate admin maintenance scripts, burying real alerts. What should the SOC do?" },
    { q: "How should analysts handle a SIEM rule that produces a flood of false positives from known, normal activity?" }
  ],
  "h4-004": [
    { q: "A team says a critical vulnerability is fixed. What evidence MOST reliably proves it?" },
    { q: "Which is the best way to verify that remediation actually worked?" }
  ],
  "h4-005": [
    { q: "A user who moved from Finance to Marketing still has access to the general ledger. What would a regular access review catch here?" },
    { q: "Periodic user access reviews MOST directly detect which problem when people change jobs?" }
  ],
  "h4-006": [
    { q: "Which of these sign-in combinations actually uses two different authentication factor types?" },
    { q: "Which pairing counts as genuine multifactor authentication?" }
  ],
  "h4-007": [
    { q: "Terminated employees' badges and accounts should shut off the moment HR records the termination. What BEST makes that happen?" },
    { q: "What BEST ensures access is removed promptly and reliably when someone leaves?" }
  ],
  "h4-008": [
    { q: "An attacker logs in with a real employee's stolen password and quietly reads thousands of files on a file server. Which data source would BEST reveal this?" },
    { q: "Stolen but valid credentials are being used for mass file access. What is the best way to detect it?" }
  ],
  "h4-009": [
    { q: "In court, a defense attorney claims the forensic copy was altered. What BEST proves it matches the original?" },
    { q: "How does an examiner demonstrate that a forensic image hasn't changed since it was acquired?" }
  ],
  "h4-010": [
    { q: "A policy grants access only if the user is in HR, on a compliant device, in business hours and in the office. Which access model is this?" },
    { q: "Which model evaluates several characteristics of the user, device and environment together to decide access?" }
  ],
  "h4-011": [
    { q: "On a defense system, documents carry classification labels and users have clearances; owners can't change who may read them. Which model?" },
    { q: "Which access control model relies on system-enforced labels and clearances with no owner discretion?" }
  ],
  "h4-012": [
    { q: "Attackers keep kicking laptops off the corporate Wi-Fi with forged disconnect frames. Which feature would stop this?" },
    { q: "Enabling Protected Management Frames (802.11w) defends against which attack?" }
  ],
  "h4-013": [
    { q: "Before letting SOAR disable accounts automatically, what risk should the team weigh MOST?" },
    { q: "What is the biggest danger of automating account disabling through playbooks?" }
  ],
  "h4-014": [
    { q: "A guest laptop is scanned for antivirus and patches when it connects, by code that runs temporarily and then removes itself. What is this?" },
    { q: "How does an agentless NAC posture assessment work?" }
  ],
  "h4-015": [
    { q: "A network scan finds a device no one recognizes. What should be done FIRST?" },
    { q: "An unidentified host appears on the network. What is the BEST first action?" }
  ],
  "h4-016": [
    { q: "Several automation scripts share one service account password. How should it be managed?" },
    { q: "What is the BEST practice for a service account credential used by multiple scripts?" }
  ],
  "h4-017": [
    { q: "Counsel needs a former employee's mailbox collected and handed over for litigation. What is this process?" },
    { q: "Identifying, collecting and producing electronic records for a legal case is called:" }
  ],
  "h4-018": [
    { q: "An analyst needs to see exactly what data a suspected command-and-control channel sent. Which source can show that?" },
    { q: "Which data source contains the actual payloads of network traffic?" }
  ],
  "h4-019": [
    { q: "An employee's password showed up in a dump from a breached shopping site. What control BEST handles this risk?" },
    { q: "What is the recommended defense against users having passwords that appear in public breach lists?" }
  ],
  "h4-020": [
    { q: "During an incident, nobody knew who had authority to take the payment system offline. Which preparation would have prevented that confusion?" },
    { q: "What preparation step defines who can make critical decisions during an incident?" }
  ],
  "h4-021": [
    { q: "How do a SIEM and a SOAR platform divide the work?" },
    { q: "What is the key difference between a SIEM and SOAR?" }
  ],
  "h4-022": [
    { q: "Attackers keep sending push approvals until tired users tap Approve. Which TWO changes BEST stop this? (Choose two.)" },
    { q: "Which TWO controls defeat MFA push-bombing attacks? (Choose two.)" }
  ],
  "o44-001": [
    { q: "A SOC sends syslog from every server, firewall and application to one central platform. What is this activity called?" },
    { q: "Which monitoring activity brings logs from many sources into one place?" }
  ],
  "o44-002": [
    { q: "Compliance requires keeping logs for a year, but analysts almost never look past the last month. What is the most cost-effective approach?" },
    { q: "Which practice keeps old logs available for compliance without paying for fast storage?" }
  ],
  "o44-003": [
    { q: "Endpoint protection finds a malicious download and moves it into an isolated folder where it can't run. Which response is this?" },
    { q: "Isolating a suspicious file so it can't execute, while keeping it for analysis, is called:" }
  ],
  "o44-004": [
    { q: "Attackers stole data for weeks without a single alert. What type of detection result is this?" },
    { q: "A real attack that the monitoring tools missed completely is a:" }
  ],
  "o44-005": [
    { q: "Why might a team choose agent-based monitoring over agentless monitoring?" },
    { q: "What is a key benefit of installing a monitoring agent on each host?" }
  ],
  "o44-006": [
    { q: "An analyst wants to spot a workstation suddenly sending gigabytes to a strange IP, without paying to store full packets. Which data source?" },
    { q: "Which source shows who talked to whom and how much, at low storage cost?" }
  ],
  "o44-007": [
    { q: "Before closing an alert, an analyst confirms with a fresh scan that the indicator is gone. Which step is this?" },
    { q: "Proving that a fix worked before closing the ticket is which part of alert response?" }
  ],
  "o42-001": [
    { q: "A team scans every subnet to find all connected devices so the inventory is complete. What is this activity?" },
    { q: "Which asset management activity discovers what assets actually exist?" }
  ],
  "o42-002": [
    { q: "Every company laptop is tied to a named person who is responsible for it. Which asset management activity is this?" },
    { q: "Giving each asset an accountable owner is called:" }
  ],
  "o42-003": [
    { q: "Before buying a new SaaS tool, security reviews its features and the vendor's practices. Which lifecycle phase is this?" },
    { q: "In which asset lifecycle phase is it cheapest to build in security requirements?" }
  ],
  "o42-004": [
    { q: "Solid-state drives that held confidential files are going to a recycler. What is the right way to sanitize them?" },
    { q: "Which sanitization method is appropriate for SSDs being resold or recycled?" }
  ],
  "o42-005": [
    { q: "Tax records must be kept for seven years and then disposed of. Which concept is this?" },
    { q: "Rules about how long data is kept and when it must be destroyed are called:" }
  ],
  "o42-006": [
    { q: "Which TWO security benefits come directly from keeping an accurate asset inventory? (Choose two.)" },
    { q: "Why does an up-to-date inventory matter for security? Choose TWO direct benefits. (Choose two.)" }
  ],
  "o42-007": [
    { q: "An old server is shut down and removed. Which cleanup step is MOST often forgotten and leaves a security gap?" },
    { q: "When decommissioning a server, what is most commonly left behind that attackers can abuse?" }
  ],
  "o42-008": [
    { q: "Why does IT put barcode or RFID labels on every laptop and monitor?" },
    { q: "Asset tags MAINLY help with:" }
  ],
  "o42-009": [
    { q: "Drives that stored top secret information are being retired. How should they be disposed of?" },
    { q: "For the most sensitive data, which disposal method removes any chance of recovery?" }
  ],
  "o42-010": [
    { q: "Staff keep work documents in personal cloud accounts IT doesn't know exist. What is the main asset management problem?" },
    { q: "Why is untracked shadow IT storage a problem for asset management?" }
  ],
  "o47-001": [
    { q: "Why automate creating accounts and assigning access for new hires?" },
    { q: "What is the main benefit of automated user provisioning?" }
  ],
  "o47-002": [
    { q: "A pipeline check refuses any deployment that would expose SSH to the entire internet. What is this called?" },
    { q: "An automated control that blocks insecure configurations while letting teams move fast is a:" }
  ],
  "o47-003": [
    { q: "If nobody acknowledges a critical alert within 15 minutes, automation pages the on-call engineer. What is this?" },
    { q: "Automatically passing an unhandled alert to the next responder is called:" }
  ],
  "o47-004": [
    { q: "Dozens of undocumented scripts run critical tasks, and the only person who understood them has left. Which automation concern does this show?" },
    { q: "Which consideration is illustrated when automation becomes hard to maintain or change?" }
  ],
  "o47-005": [
    { q: "What does it mean to call automation a workforce multiplier?" },
    { q: "Automation as a workforce multiplier means:" }
  ],
  "o47-006": [
    { q: "Each commit to the repository triggers an automated build and security scan. What practice is this?" },
    { q: "Automatically testing every code change as it's committed is part of:" }
  ],
  "o47-007": [
    { q: "Which TWO are drawbacks or considerations to weigh before adding security automation? (Choose two.)" },
    { q: "Which TWO factors count against security automation and must be planned for? (Choose two.)" }
  ],
  "o47-008": [
    { q: "A playbook locks any account after five failed logins, and an attacker deliberately fails logins for every executive. What is the problem?" },
    { q: "How can an attacker turn an automatic account lockout playbook against the organization?" }
  ],
  "o47-009": [
    { q: "Templates make sure every new web server comes up with the same hardened settings. Which automation benefit is this?" },
    { q: "Building every system from the same automated template provides which benefit?" }
  ],
  "o47-010": [
    { q: "An alert in the SIEM automatically opens a ticket and adds a firewall block. How are these tools usually connected?" },
    { q: "Security orchestration links different products together mainly through:" }
  ],
  "d4-101": [
    { q: "An admin wants every domain PC to require 14-character passwords and block USB storage. Which Windows tool pushes those settings?" },
    { q: "Which Windows feature enforces configuration baselines across Active Directory computers?" }
  ],
  "d4-102": [
    { q: "A purple team runs a fake Mimikatz attack to confirm the EDR raises an alert. What activity is this?" },
    { q: "Running attack simulations to confirm that detections work is called:" }
  ],
  "d4-103": [
    { q: "An outage is traced to a firewall rule change. Which log shows who made it and when?" },
    { q: "Which data source records configuration changes on a network device and the account that made them?" }
  ],
  "d4-104": [
    { q: "Admins no longer have permanent admin accounts; they check out a vaulted password that changes after each session. What is this?" },
    { q: "Which solution vaults, rotates and records privileged credentials?" }
  ],
  "d4-105": [
    { q: "A never-before-seen malware sample is caught because it started encrypting files and deleting shadow copies. Which detection method caught it?" },
    { q: "Which detection technique can catch new or polymorphic malware with no known signature?" }
  ],
  "d4-106": [
    { q: "An examiner connects a seized drive through a device that permits reads but blocks writes. Why?" },
    { q: "What is the purpose of a write blocker during forensic acquisition?" }
  ],
  "d4-107": [
    { q: "When someone leaves, how can the company cut off all their SaaS accounts at once?" },
    { q: "Which approach BEST removes a departing user's access to every cloud app at the same time?" }
  ],
  "d4-108": [
    { q: "DNS logs show a workstation making thousands of queries like a8f3k2...x9.badsite.net. What is MOST likely going on?" },
    { q: "Many long, random subdomain lookups to one external domain MOST likely indicate:" }
  ],
  "d4-109": [
    { q: "IT wants to revoke one departing employee's Wi-Fi access without changing everyone else's password. Which setup allows this?" },
    { q: "Which wireless setup authenticates each user individually instead of using one shared key?" }
  ],
  "d4-110": [
    { q: "The SOC follows a numbered checklist for every reported phishing email. What is that document?" },
    { q: "Which document gives step-by-step response actions for one incident type?" }
  ],
  "d4-111": [
    { q: "After an incident is closed, the team meets to update playbooks and controls. What is the main goal?" },
    { q: "Why hold a lessons-learned review after an incident?" }
  ],
  "d4-112": [
    { q: "A purchasing clerk can create orders but must have someone else approve them. Which control is this?" },
    { q: "Which control splits a critical task between two people to prevent fraud?" }
  ],
  "d4-113": [
    { q: "While an accountant is required to take two weeks off, her replacement finds fake vendor payments. Which practice exposed the fraud?" },
    { q: "Which practice can uncover hidden fraud by having someone else do a person's job for a while?" }
  ],
  "d4-114": [
    { q: "Which TWO steps belong in a switch hardening checklist? (Choose two.)" },
    { q: "Which TWO practices make network switches more secure? (Choose two.)" }
  ],
  "d4-115": [
    { q: "An alert shows five failed MFA prompts followed by a successful login from a new country. What should the analyst do next?" },
    { q: "Repeated MFA failures and then a successful foreign login trigger an alert. What is the BEST response?" }
  ],
  "d4-116": [
    { q: "Which MFA method lets attackers spam prompts until a tired user taps Approve?" },
    { q: "Push bombing works against which type of MFA?" }
  ],
  "d4-117": [
    { q: "Why does security operations depend on an accurate inventory of hardware, software and cloud assets?" },
    { q: "What is the main security reason to keep an asset inventory?" }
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
  ],
  "x5-001": [
    { q: "A hosting contract promises 99.95% uptime and gives service credits if the provider misses it. What document is this?" },
    { q: "Which agreement defines measurable service levels and the penalties for missing them?" }
  ],
  "x5-002": [
    { q: "A company already has a master contract with a consultant. Which document describes the deliverables, timeline and price for one new engagement?" },
    { q: "Under a master service agreement, what document lays out a single project's scope and deliverables?" }
  ],
  "x5-003": [
    { q: "A server outage costs $20,000 each time and happens about three times a year. Which value expresses the $60,000 yearly figure?" },
    { q: "Single loss expectancy multiplied by the annual rate of occurrence gives which risk metric?" }
  ],
  "x5-004": [
    { q: "A U.S. clinic must protect diagnoses and treatment records it stores. Which law sets those requirements?" },
    { q: "Protected health information held by U.S. healthcare providers and insurers falls under which regulation?" }
  ],
  "x5-005": [
    { q: "New hires must sign a document saying they won't use company laptops for personal crypto mining or browsing illegal sites. What is it?" },
    { q: "Which policy tells employees what they may and may not do with company computers and networks?" }
  ],
  "x5-006": [
    { q: "Before writing a continuity plan, a team works out how long payroll can be down and how much data it can lose. Which analysis produces those numbers?" },
    { q: "Which assessment identifies critical business functions and sets their maximum tolerable downtime and recovery objectives?" }
  ],
  "x5-014": [
    { q: "An organization keeps failing required regulatory audits. Which TWO outcomes could it face? (Choose two.)" },
    { q: "Which TWO are real penalties an organization can suffer for ignoring the rules it must follow? (Choose two.)" }
  ],
  "x5-016": [
    { q: "Version 2.0 of NIST's Cybersecurity Framework added a sixth core function about strategy, roles and oversight. What is it called?" },
    { q: "Which function, new in NIST CSF 2.0, sits alongside Identify, Protect, Detect, Respond and Recover?" }
  ],
  "d5-001": [
    { q: "Employees sign a document saying they won't stream movies or install personal software on work laptops. What is it?" },
    { q: "Which policy lists the rules for using company systems, email and internet?" }
  ],
  "d5-002": [
    { q: "\"All laptops must use BitLocker with XTS-AES 256\" is an example of which document type?" },
    { q: "Which document type is a mandatory, specific requirement that supports a policy?" }
  ],
  "d5-003": [
    { q: "A numbered checklist explains exactly how to create a new hire's accounts and assign groups. What type of document is it?" },
    { q: "Which document type describes how to carry out a task, step by step?" }
  ],
  "d5-004": [
    { q: "A document suggests, but doesn't require, using passphrases of four random words. What type of document is it?" },
    { q: "Which governance document is advisory and leaves room for judgment?" }
  ],
  "d5-005": [
    { q: "A risk team expresses every risk as an annual dollar loss computed from SLE and ARO. Which kind of analysis is it doing?" },
    { q: "Risk analysis that relies on measurable numbers such as ALE rather than high/medium/low ratings is called:" }
  ],
  "d5-006": [
    { q: "A $200,000 database server would lose half its value in a breach expected once every five years. What is the annualized loss expectancy?" },
    { q: "Asset value $200,000, exposure factor 0.5, ARO 0.2. Calculate the ALE." }
  ],
  "d5-007": [
    { q: "A spreadsheet lists each identified risk with its owner, score, KRIs and treatment status. What is it called?" },
    { q: "Which document is the central record of an organization's risks and how each is being handled?" }
  ],
  "d5-008": [
    { q: "The board says it will accept higher risk to enter new markets quickly. How would you describe its risk appetite?" },
    { q: "Which risk appetite describes an organization willing to accept more risk in pursuit of growth?" }
  ],
  "d5-009": [
    { q: "A company buys a policy that pays for breach response and legal costs. Which risk treatment is this?" },
    { q: "Paying a third party to absorb the financial impact of a risk is which strategy?" }
  ],
  "d5-010": [
    { q: "A bank shuts down a mobile feature because no control can make its fraud risk acceptable. Which strategy did it choose?" },
    { q: "Eliminating a risk by stopping the activity that creates it is called:" }
  ],
  "d5-011": [
    { q: "The business says it can lose at most one hour of order data. Which metric captures that, and what does it drive?" },
    { q: "Which business impact metric sets how much data, measured in time, can be lost, and so how often to back up?" }
  ],
  "d5-012": [
    { q: "A vendor says its drives run 1.2 million hours on average before failing. Which metric is that?" },
    { q: "Which reliability metric measures the average operating time between failures?" }
  ],
  "d5-013": [
    { q: "A customer wants contractual permission to inspect a vendor's security controls directly. Which clause provides it?" },
    { q: "Which contract clause lets the customer assess a supplier's controls itself?" }
  ],
  "d5-014": [
    { q: "Before signing with a payroll provider, a company reviews its audit reports, finances and breach history. What is this?" },
    { q: "Investigating a vendor's security and stability before committing to it is called:" }
  ],
  "d5-015": [
    { q: "During procurement, a vendor fills out hundreds of yes/no questions about encryption, access control and incident response. What is that document?" },
    { q: "Which document collects a vendor's answers about its security controls during third-party risk assessment?" }
  ],
  "d5-016": [
    { q: "A former customer in France asks a company to erase all the personal data it holds on her. Which GDPR right is she using?" },
    { q: "Which GDPR right lets a person demand deletion of their personal data?" }
  ],
  "d5-017": [
    { q: "A retailer decides what customer data to collect and why, and hires a cloud firm to store it. Under GDPR, what is the retailer?" },
    { q: "Under GDPR, who decides the purposes and means of processing personal data?" }
  ],
  "d5-018": [
    { q: "A company is found violating PCI DSS for the third year running. Which TWO consequences could follow? (Choose two.)" },
    { q: "Which TWO outcomes are realistic penalties for failing regulatory compliance? (Choose two.)" }
  ],
  "d5-019": [
    { q: "A SaaS company hires an independent CPA firm to produce a SOC 2 report its customers can trust. What kind of audit is this?" },
    { q: "Which audit gives customers and regulators objective assurance because it's done by an outside party?" }
  ],
  "d5-020": [
    { q: "A tester receives architecture diagrams, credentials and the application's source before starting. What kind of test is this?" },
    { q: "A white-box penetration test is also called a test of which environment?" }
  ],
  "d5-021": [
    { q: "Attackers and defenders work side by side during an exercise, and each technique is used to tune detections right away. What approach is this?" },
    { q: "Which testing approach combines offensive and defensive teams to improve detection in real time?" }
  ],
  "d5-022": [
    { q: "A tester gathers employee names from LinkedIn and subdomains from public DNS without sending a single packet to the target. What is this?" },
    { q: "Which reconnaissance can't be detected by the target because it never touches the target's systems?" }
  ],
  "d5-023": [
    { q: "Why does a company send fake phishing emails to its own staff each quarter?" },
    { q: "What is the main goal of running phishing simulations?" }
  ],
  "d5-024": [
    { q: "A worker routinely lets unfamiliar people follow him through secured doors. Which awareness topic covers spotting this?" },
    { q: "Holding secure doors for strangers is an example of which category of user behavior that training should teach people to recognize?" }
  ],
  "d5-025": [
    { q: "One corporate security office sets policy and approves exceptions for every region and business unit. Which governance structure?" },
    { q: "Which governance structure gives the most consistency by keeping decisions with one team?" }
  ],
  "d5-026": [
    { q: "After a policy update, every employee clicks \"I have read and understand\" in the HR portal. What does this record?" },
    { q: "Which compliance activity records that users received and understood a policy?" }
  ],
  "d5-027": [
    { q: "Automated tools reassess the company's risk all the time as new vulnerabilities and assets appear. Which assessment frequency is this?" },
    { q: "Which kind of risk assessment runs constantly, driven by automation and monitoring?" }
  ],
  "d5-028": [
    { q: "During a regional flood, which plan explains how the company keeps taking orders and paying staff?" },
    { q: "Which plan covers keeping critical business operations going through a disaster, beyond just restoring IT?" }
  ],
  "d5-029": [
    { q: "A master agreement is already signed with a consulting firm. Which document defines the next engagement's tasks and dates?" },
    { q: "Which document under an MSA describes one particular project's scope and deliverables?" }
  ],
  "d5-030": [
    { q: "The number of critical servers missing patches is tracked monthly, with an alert above 10. What is that metric?" },
    { q: "Which term describes a measurement that warns when exposure to a risk is growing?" }
  ],
  "d5-031": [
    { q: "A legacy app may keep using TLS 1.0 for six months under a signed, approved deviation with extra monitoring. What is this?" },
    { q: "What do you call an approved, time-limited departure from a security standard?" }
  ],
  "d5-032": [
    { q: "Which TWO practices belong in a secure software development policy? (Choose two.)" },
    { q: "Which TWO items help build security into the development lifecycle? (Choose two.)" }
  ],
  "h5-001": [
    { q: "A control costs $50,000 a year and cuts a risk's ALE from $200,000 to $40,000. What is the control's net annual value?" },
    { q: "Inherent ALE $200,000, residual ALE $40,000, annual control cost $50,000. What value does the control provide each year?" }
  ],
  "h5-002": [
    { q: "A $50,000 server would be totally destroyed by a flood expected once every four years. What is the annualized loss expectancy?" },
    { q: "Asset value $50,000, exposure factor 100%, one occurrence every 4 years. What is the ALE?" }
  ],
  "h5-003": [
    { q: "How does due diligence differ from due care?" },
    { q: "Which statement correctly separates due diligence from due care?" }
  ],
  "h5-004": [
    { q: "Two agencies need a binding document spelling out each one's responsibilities, more formal than a statement of intent. Which document?" },
    { q: "Which agreement is more formal and binding than an MOU, with specific duties for each party?" }
  ],
  "h5-005": [
    { q: "A customer receives a vendor's SOC 2 Type II report. What does it represent?" },
    { q: "What does a SOC 2 Type II report tell you about a service provider?" }
  ],
  "h5-006": [
    { q: "How long can order processing be down before the company suffers serious harm? Which analysis and metric answer this?" },
    { q: "Which activity establishes a process's maximum tolerable downtime?" }
  ],
  "h5-007": [
    { q: "Management decides a medium risk costs more to fix than it could ever lose, and records that decision. Which treatment is this?" },
    { q: "Formally documenting a decision to live with a risk is which strategy?" }
  ],
  "h5-008": [
    { q: "A company outsources payroll processing but still decides why employee data is used. Who stays accountable under privacy law?" },
    { q: "Which privacy role remains accountable for why personal data is processed, even when processing is outsourced?" }
  ],
  "h5-009": [
    { q: "A pen tester attacks a server that wasn't on the agreed target list. What did the tester MOST likely break?" },
    { q: "Testing systems outside the agreed scope violates which document?" }
  ],
  "h5-010": [
    { q: "Which type of assessment gives outside stakeholders the most independent assurance?" },
    { q: "Regulators and customers want the most objective view of a company's controls. Which assessment provides it?" }
  ],
  "h5-011": [
    { q: "In a risk register, who is the risk owner?" },
    { q: "Which description fits a risk owner?" }
  ],
  "h5-012": [
    { q: "Phishing tests show fewer clicks, but very few users report the emails. What should the awareness program emphasize next?" },
    { q: "Click rates are falling but reporting stays flat. What should training focus on?" }
  ],
  "h5-013": [
    { q: "A rule says data owners must label every new document within 30 days. Which policy would contain this?" },
    { q: "Where would a requirement for owners to classify data on a set timeline MOST likely appear?" }
  ],
  "h5-014": [
    { q: "Which penalty for failing PCI DSS would MOST directly stop a store from taking card payments?" },
    { q: "What consequence of PCI non-compliance can end a merchant's ability to process cards?" }
  ],
  "h5-015": [
    { q: "A vendor supplies a SOC 2 report every year. Why does the contract still include a right-to-audit clause?" },
    { q: "What does a right-to-audit clause add when a vendor already provides SOC 2 reports?" }
  ],
  "h5-016": [
    { q: "The board wants one number, tracked monthly, that rises as phishing exposure grows. Which is the BEST key risk indicator?" },
    { q: "Which metric BEST serves as an early-warning indicator for phishing risk?" }
  ],
  "o55-001": [
    { q: "Testers start with nothing but the client's company name, like a real outside attacker. What kind of test is this?" },
    { q: "A black-box penetration test is also called a test of which environment?" }
  ],
  "o55-002": [
    { q: "Testers get the in-scope IP ranges and one regular user login, but no diagrams or code. What kind of test is this?" },
    { q: "A gray-box penetration test is also called a test of which environment?" }
  ],
  "o55-003": [
    { q: "A tester runs nmap against the client's internet-facing addresses. What kind of reconnaissance is this?" },
    { q: "Reconnaissance that sends traffic to the target's systems, and can be detected, is:" }
  ],
  "o55-004": [
    { q: "A tester follows employees through a secure door and plugs a laptop into a conference room jack. What type of penetration test is this?" },
    { q: "Which kind of test evaluates doors, badges, guards and how staff react to intruders?" }
  ],
  "o55-005": [
    { q: "Management asserts its controls work, and an independent auditor issues an opinion on that assertion. What is this called?" },
    { q: "SOC reports are the classic example of which assurance concept?" }
  ],
  "o55-006": [
    { q: "Internal audit reports its findings to which group, which also protects its independence?" },
    { q: "Which board-level group oversees internal audit?" }
  ],
  "o55-007": [
    { q: "In a red team exercise, which team is responsible for spotting and responding to the attack?" },
    { q: "Which role detects and responds to the simulated attackers during a test?" }
  ],
  "o55-008": [
    { q: "Examiners from a financial regulator arrive to evaluate a bank's controls. What kind of assessment is this?" },
    { q: "A review of a company's security by a government authority is which type of assessment?" }
  ],
  "o56-001": [
    { q: "A worker sees a colleague downloading huge amounts of data to a USB stick late at night, unrelated to his job. What should she do?" },
    { q: "What is the right response when an employee notices a coworker behaving suspiciously with data?" }
  ],
  "o56-002": [
    { q: "Which of these is unintentional risky behavior?" },
    { q: "Which example shows an innocent mistake rather than malicious activity?" }
  ],
  "o56-003": [
    { q: "An employee regularly works from cafés. Which advice BEST covers operational security there?" },
    { q: "What guidance BEST protects a remote worker in a public place?" }
  ],
  "o56-004": [
    { q: "A user reports a suspicious email with the report button. What should a mature security program do next?" },
    { q: "After someone reports a phishing email, what is the best follow-up?" }
  ],
  "o56-005": [
    { q: "How do initial and recurring awareness training differ?" },
    { q: "Which statement BEST describes initial versus recurring security awareness training?" }
  ],
  "o56-006": [
    { q: "A manager posts the names of everyone who clicked a phishing simulation. What is the MOST likely bad result?" },
    { q: "What is the main risk of shaming employees who fail phishing tests?" }
  ],
  "o56-007": [
    { q: "Which TWO warning signs of phishing should users learn to spot? (Choose two.)" },
    { q: "Which TWO characteristics suggest an email is phishing? (Choose two.)" }
  ],
  "o56-008": [
    { q: "Staff are told never to connect a flash drive or cable they find lying around. Which awareness topic is this?" },
    { q: "Teaching users about malicious USB drives and cables falls under which awareness topic?" }
  ],
  "o56-009": [
    { q: "How can a company tell whether its awareness training is really changing behavior?" },
    { q: "Which measurement BEST shows that security awareness training is effective?" }
  ],
  "o56-010": [
    { q: "A person carrying boxes slips in behind an employee through a badge-controlled door. Which awareness topic covers this?" },
    { q: "Teaching staff to notice and challenge people who follow them through secure doors is part of:" }
  ],
  "d5-101": [
    { q: "A hospital and its billing contractor must protect patient health information. Which U.S. law applies?" },
    { q: "Which U.S. law covers PHI held by healthcare providers and their business associates?" }
  ],
  "d5-102": [
    { q: "A federally funded university must protect students' grades and transcripts. Which law applies?" },
    { q: "Which U.S. law protects student education records?" }
  ],
  "d5-103": [
    { q: "A small coffee shop takes credit cards through its own point-of-sale system. Which standard must it follow?" },
    { q: "Which industry standard applies to every organization that handles cardholder data?" }
  ],
  "d5-104": [
    { q: "Which framework uses Govern, Identify, Protect, Detect, Respond and Recover as its core functions?" },
    { q: "Which framework's latest version has six core functions, including Govern?" }
  ],
  "d5-105": [
    { q: "A company wants internationally recognized certification of its information security management system. Which standard?" },
    { q: "Which standard defines requirements for an ISMS that can be certified?" }
  ],
  "d5-106": [
    { q: "A risk committee places each risk on a grid of likelihood versus impact, colored green to red. What tool is this?" },
    { q: "Which qualitative tool helps prioritize risks visually?" }
  ],
  "d5-107": [
    { q: "Leadership says no more than four hours of downtime a year is acceptable for the payment system. What does that threshold express?" },
    { q: "The acceptable level or variation for one specific risk, after controls, is called:" }
  ],
  "d5-108": [
    { q: "After adding MFA and monitoring, some chance of account takeover still remains. What is that leftover risk called?" },
    { q: "What is the risk that remains once controls are in place?" }
  ],
  "d5-109": [
    { q: "A BIA team lists which systems the payroll process relies on and how fast each must come back. Which part of the BIA is this?" },
    { q: "Which BIA activity maps critical functions to the systems they depend on?" }
  ],
  "d5-110": [
    { q: "An employee posts a selfie that clearly shows her access badge and a whiteboard of project names. Which awareness topic covers this?" },
    { q: "Training staff not to reveal details attackers could use, such as badges and schedules, is part of:" }
  ],
  "d5-111": [
    { q: "Which document should tell home-based staff how to secure their Wi-Fi, use the VPN and keep screens private?" },
    { q: "Where should a company put guidance on secure practices for staff who work from home?" }
  ],
  "d5-112": [
    { q: "Which TWO outside factors influence an organization's security policies? (Choose two.)" },
    { q: "When writing security policy, which TWO external considerations must be taken into account? (Choose two.)" }
  ]
});
