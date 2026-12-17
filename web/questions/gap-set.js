// PBQ — Gap set: objectives that had few or no PBQs (2.1, 3.3, 4.2, 4.3, 4.4, 4.7, 4.9, 5.6).
// All hosts, IPs (RFC 5737 documentation ranges and private ranges), domains (.example) and people are fictional.
PBQ.add([
// ======================= 4.2 ASSET MANAGEMENT =======================
{
  id: "asset-disposal", domain: 4, time: 4, type: "grid", level: "medium",
  title: "Dispose of retired media correctly",
  scenario: `<p>IT is clearing out a storage room. Each item below is leaving service. Pick the disposal method that fits the media and where it's going, and the evidence you should keep.</p>`,
  task: "Choose the method and the evidence for each item.",
  cols: ["Method", "Evidence to keep"],
  opts: [
    ["Overwrite (sanitize) and reuse", "Cryptographic erase / secure-erase command", "Degauss", "Shred or pulverize", "MDM remote wipe / factory reset", "Delete the files"],
    ["Sanitization record (what, when, how, who)", "Certificate of destruction", "Nothing needed"]
  ],
  rows: [
    { l: "Magnetic hard drives from Finance PCs, being reinstalled in new Marketing PCs", a: ["Overwrite (sanitize) and reuse", "Sanitization record (what, when, how, who)"], w: "The drives stay in use, so sanitize instead of destroying them, and record it. Deleting files leaves the data recoverable." },
    { l: "SSDs that held customer data, going to an electronics recycler", a: ["Cryptographic erase / secure-erase command", "Sanitization record (what, when, how, who)"], w: "Degaussing does nothing to flash memory, and wear leveling defeats simple overwrites. Use the drive's secure erase or crypto-erase." },
    { l: "Drives from a system that processed top secret data", a: ["Shred or pulverize", "Certificate of destruction"], w: "For the most sensitive data, destroy the media so there is no chance of recovery, and get proof from whoever destroyed it." },
    { l: "Expired magnetic backup tapes that will be thrown away", a: ["Degauss", "Sanitization record (what, when, how, who)"], w: "A strong magnetic field erases magnetic tape. It's the classic method for tapes (it also makes them unusable)." },
    { l: "A company phone being handed to a new employee", a: ["MDM remote wipe / factory reset", "Sanitization record (what, when, how, who)"], w: "Phones are encrypted, so a factory reset destroys the key (a crypto-erase). MDM keeps a record of the wipe." },
    { l: "A vendor shreds 200 retired laptop drives off-site for you", a: ["Shred or pulverize", "Certificate of destruction"], w: "When a third party destroys media, the certificate of destruction is your audit evidence." }
  ],
  explain: "Match the method to the media (flash: crypto-erase; magnetic: overwrite or degauss; most sensitive: destroy) and to what happens next (reuse means sanitize; leaving the company or top secret means destroy). Always keep evidence: a sanitization record, or a certificate of destruction when something is destroyed."
},
{
  id: "asset-reconcile", domain: 4, time: 6, type: "grid", level: "hard",
  title: "Reconcile the asset inventory with the network",
  scenario: `<p>You're reconciling the asset inventory (CMDB) with what is actually on the network today. Kevin in Marketing confirmed he brought in a storage box from home so his team can share large video files. Nobody has claimed the device in conference room B.</p>`,
  log: `CMDB (asset inventory)
tag     hostname     MAC                owner     status
A-1001  FIN-PC-01    00:1A:2B:00:00:01  jsmith    in use
A-1002  FIN-PC-02    00:1A:2B:00:00:02  mlopez    in use
A-1007  OLD-FS02     00:1A:2B:00:00:07  IT        decommissioned 2026-10-01
A-1010  HR-PRN-01    00:1A:2B:00:00:10  HR        in use

DHCP LEASES + SWITCH MAC TABLE (today)
10.0.4.21  FIN-PC-01     00:1A:2B:00:00:01  SW1 Gi0/5
10.0.4.22  FIN-PC-02     00:1A:2B:00:00:02  SW1 Gi0/6
10.0.4.30  OLD-FS02      00:1A:2B:00:00:07  SW2 Gi0/14
           (its DNS record and firewall rule are still present)
10.0.4.41  raspberrypi   B8:27:EB:4C:11:9A  SW1 Gi0/22   (conference room B wall jack)
10.0.4.55  KEVIN-NAS     00:11:32:7F:20:05  SW2 Gi0/3    (marketing area)
HR-PRN-01: no lease and no MAC seen in the last 30 days`,
  task: "Classify each device, then pick the right action.",
  cols: ["Answer"],
  opts: [["In inventory and where it should be", "Decommissioned but still online", "Rogue device (unknown, unclaimed)", "Shadow IT (known owner, never approved)", "In inventory but missing"]],
  rowOpts: {
    5: ["Shut it down, then finish decommissioning: sanitize, remove its DNS record and firewall rule, update the CMDB", "Leave it running since it's already in the CMDB", "Assign it a new IP address", "Delete it from the CMDB only"],
    6: ["Disable switch port Gi0/22, keep the device as evidence and investigate", "Unplug it and throw it away", "Give it a DHCP reservation", "Add it to the CMDB as a new asset"],
    7: ["Move the data to an approved service or bring the box under IT management, then remove it", "Disable Kevin's account", "Ignore it because the owner is known", "Wipe it remotely without telling anyone"],
    8: ["Locate it; if it's lost, find out what data it stored and update its status", "Mark it disposed of", "Buy a replacement and close the ticket", "Nothing; printers don't hold data"],
    9: ["802.1X / NAC on access ports", "A longer DHCP lease time", "A bigger CMDB", "Disabling DNS"]
  },
  rows: [
    { l: "FIN-PC-02", a: ["In inventory and where it should be"], w: "Its MAC and hostname match the CMDB, and its status is 'in use'." },
    { l: "OLD-FS02", a: ["Decommissioned but still online"], w: "The CMDB says it was retired on Oct 1, but it still has a lease, a DNS record and a firewall rule." },
    { l: "raspberrypi", a: ["Rogue device (unknown, unclaimed)"], w: "It isn't in the inventory, nobody claims it, and it's plugged into a conference room jack, which is a classic drop-box placement." },
    { l: "KEVIN-NAS", a: ["Shadow IT (known owner, never approved)"], w: "An employee brought it in for a business reason without IT's approval. It isn't malicious, but nobody manages it." },
    { l: "HR-PRN-01", a: ["In inventory but missing"], w: "The CMDB says it's in use, but it hasn't been on the network for 30 days." },
    { l: "Action for OLD-FS02", a: ["Shut it down, then finish decommissioning: sanitize, remove its DNS record and firewall rule, update the CMDB"], w: "Leftover DNS records and firewall rules are the gaps attackers reuse." },
    { l: "Action for raspberrypi", a: ["Disable switch port Gi0/22, keep the device as evidence and investigate"], w: "Contain it without destroying evidence. It may be an attacker's implant." },
    { l: "Action for KEVIN-NAS", a: ["Move the data to an approved service or bring the box under IT management, then remove it"], w: "Solve the business need on something IT can protect, patch and back up." },
    { l: "Action for HR-PRN-01", a: ["Locate it; if it's lost, find out what data it stored and update its status"], w: "Printers often have drives holding print jobs, so a missing one may be a data exposure." },
    { l: "Control that stops unknown devices from getting on the network", a: ["802.1X / NAC on access ports"], w: "Port-based authentication keeps unapproved devices off the LAN in the first place." }
  ],
  explain: "Compare the inventory with what is really there (enumeration). Online but not in the inventory: rogue or shadow IT. In the inventory but not online: missing. Retired but online: unfinished decommissioning. NAC prevents the next unknown device."
},

// ======================= 4.3 VULNERABILITY MANAGEMENT =======================
{
  id: "vuln-lifecycle", domain: 4, time: 2, type: "order", level: "medium",
  title: "Order the vulnerability management process",
  scenario: `<p>A new vulnerability management program is being written down. Put its activities in the right order.</p>`,
  task: "Use the arrows to put the steps in order (first at the top).",
  items: [
    "Scan systems (credentialed and non-credentialed) and collect threat feeds",
    "Confirm each finding and rule out false positives",
    "Prioritize using CVSS, exposure, exploitation in the wild and asset value",
    "Patch, or apply compensating controls and document any exception",
    "Rescan to validate that the fix worked",
    "Report status and trends to system owners and leadership"
  ],
  labels: ["(Identify)", "(Analyze: confirm)", "(Analyze: prioritize)", "(Respond)", "(Validate)", "(Report)"],
  explain: "Identify → analyze (confirm, then prioritize) → respond → validate → report. You can't prioritize findings you haven't confirmed, and a ticket isn't closed until a rescan proves the fix."
},
{
  id: "vuln-identify", domain: 4, time: 4, type: "grid", level: "medium",
  title: "Pick the vulnerability identification method",
  scenario: `<p>The security team wants to find weaknesses earlier and from more sources. For each goal, choose the method that fits BEST.</p>`,
  task: "Choose the method for each goal.",
  cols: ["Method"],
  opts: [["Static analysis (SAST)", "Dynamic analysis (DAST)", "Package monitoring (software composition analysis)", "Penetration test", "Bug bounty program", "Threat feed: ISAC", "Threat feed: OSINT", "Dark web monitoring", "System/process audit"]],
  rows: [
    { l: "Find injection flaws in source code before it's compiled", a: ["Static analysis (SAST)"], w: "SAST examines code at rest, without running it." },
    { l: "Send crafted requests to the running staging app to see how it responds", a: ["Dynamic analysis (DAST)"], w: "DAST tests the running application from the outside." },
    { l: "Get alerted when an open-source library in your build gets a new CVE", a: ["Package monitoring (software composition analysis)"], w: "This tracks third-party dependencies against vulnerability databases." },
    { l: "Authorized testers try to chain weaknesses to reach the database, within rules of engagement", a: ["Penetration test"], w: "A pen test exploits and chains issues to show real impact." },
    { l: "Outside researchers are paid for each valid vulnerability they report", a: ["Bug bounty program"], w: "Crowdsourced testing, paid per accepted finding." },
    { l: "Hospitals in the region share indicators through a sector organization", a: ["Threat feed: ISAC"], w: "Information Sharing and Analysis Centers share intelligence within one industry." },
    { l: "Read public vendor advisories and the government's list of known exploited vulnerabilities", a: ["Threat feed: OSINT"], w: "Publicly available sources are open-source intelligence." },
    { l: "Check whether company credentials are being sold on criminal marketplaces", a: ["Dark web monitoring"], w: "Watching criminal forums and markets for your organization's data." },
    { l: "Check that the patch process is actually followed and that exceptions are approved", a: ["System/process audit"], w: "An audit tests the process, not one system's code." }
  ],
  explain: "Code at rest: SAST. Running app: DAST. Dependencies: package monitoring. Proving impact: pen test. Outside researchers: bug bounty. Intelligence: ISAC (sector), OSINT (public), dark web (criminal markets). Process: audit."
},
{
  id: "vuln-validate", domain: 4, time: 5, type: "grid", level: "hard",
  title: "Validate remediation with a rescan",
  scenario: `<p>Last week's scan raised five findings. Owners have closed their tickets, and tonight's credentialed rescan has finished. Decide the real status of each finding.</p>`,
  log: `SCAN 1 — non-credentialed (Dec 02)
host         finding                               CVSS  detected by
10.20.1.15   OpenSSH 8.2 multiple CVEs             7.5   version banner
10.20.1.22   SMBv1 enabled                         8.1   protocol probe
10.20.1.30   Apache httpd 2.4.49 path traversal    7.5   version banner
10.20.1.41   (no findings)                         --    couldn't log in to check patches
10.20.1.50   Self-signed certificate on :8443      5.3   certificate check

TICKETS
10.20.1.22   closed  "Disabled SMBv1 by GPO"
10.20.1.30   closed  "Upgraded Apache to 2.4.62"
10.20.1.50   exception approved by the risk owner until 2027-06-30
             (internal admin page; compensating control: IP allow list)

SCAN 2 — credentialed (Dec 09)
10.20.1.15   openssh-server 1:8.2p1-4ubuntu0.11 (distro package includes
             the fixes); 0 vulnerable checks
10.20.1.22   SMBv1 enabled (registry value still 1; host is not in
             the OU the GPO is linked to)
10.20.1.30   Apache httpd 2.4.62 installed — not vulnerable
10.20.1.41   Missing critical OS update KB5048685 (CVSS 8.8)
10.20.1.50   Self-signed certificate on :8443`,
  task: "Choose the status of each host, then answer the follow-up questions.",
  cols: ["Status"],
  opts: [["Remediated and validated", "Still vulnerable: reopen the ticket", "False positive", "False negative found by the credentialed scan", "Covered by an approved exception"]],
  rowOpts: {
    5: ["It logged in and checked installed packages, versions and registry settings", "It ran at night", "It used a newer CVSS version", "It scanned more ports"],
    6: ["Link the GPO to the host's OU (or fix the host's OU), then rescan", "Close the ticket because a GPO exists", "Raise the CVSS threshold", "Mark it a false positive"]
  },
  rows: [
    { l: "10.20.1.15", a: ["False positive"], w: "The banner says 8.2, but the distro backported the fixes into its package. The credentialed scan proves it isn't vulnerable." },
    { l: "10.20.1.22", a: ["Still vulnerable: reopen the ticket"], w: "The ticket was closed, but the setting never changed. Validation catches exactly this." },
    { l: "10.20.1.30", a: ["Remediated and validated"], w: "The upgrade is confirmed by the rescan." },
    { l: "10.20.1.41", a: ["False negative found by the credentialed scan"], w: "The first scan couldn't check patches and reported nothing. The missing update was there all along." },
    { l: "10.20.1.50", a: ["Covered by an approved exception"], w: "It's still flagged, but it's a documented, time-limited exception with a compensating control, so no change is expected." },
    { l: "Why did scan 2 find more than scan 1?", a: ["It logged in and checked installed packages, versions and registry settings"], w: "Credentialed scans see the system from the inside. Non-credentialed scans guess from banners and probes." },
    { l: "Next step for 10.20.1.22", a: ["Link the GPO to the host's OU (or fix the host's OU), then rescan"], w: "Fix the root cause, then validate again." }
  ],
  explain: "A closed ticket isn't proof. Rescan (ideally credentialed) to validate. Banners cause false positives, missing credentials cause false negatives, and approved exceptions stay flagged but documented."
},

// ======================= 4.4 ALERTING AND MONITORING =======================
{
  id: "monitoring-toolkit", domain: 4, time: 5, type: "grid", level: "medium",
  title: "Monitoring tools and activities",
  scenario: `<p>You're writing the SOC's monitoring runbook. For each need, pick the tool or activity that fits BEST.</p>`,
  task: "Choose one answer per row.",
  cols: ["Tool or activity"],
  opts: [["SIEM", "SCAP scanner with a benchmark", "SNMP trap", "NetFlow", "DLP", "Antivirus", "Agent-based monitoring", "Agentless monitoring", "Log aggregation", "Log archiving", "Quarantine", "Alert tuning", "Validation"]],
  rows: [
    { l: "Automatically compare every server's settings with the CIS Benchmark", a: ["SCAP scanner with a benchmark"], w: "SCAP content (XCCDF/OVAL) lets scanners check configurations against a benchmark." },
    { l: "A switch tells the management station right away that a power supply failed", a: ["SNMP trap"], w: "Traps are sent by the device without being polled." },
    { l: "See which hosts talked to which, and how much, without storing payloads", a: ["NetFlow"], w: "Flow records are metadata only, so they're cheap to keep." },
    { l: "Correlate VPN, firewall and domain controller events into one alert", a: ["SIEM"], w: "Correlation across sources is the SIEM's job." },
    { l: "Stop a spreadsheet of card numbers from being uploaded to personal cloud storage", a: ["DLP"], w: "DLP inspects content against policies before it leaves." },
    { l: "Laptops must send detailed telemetry continuously, even off the corporate network", a: ["Agent-based monitoring"], w: "An installed agent reports from anywhere." },
    { l: "Check printers and appliances where you can't install software", a: ["Agentless monitoring"], w: "Agentless checks use network protocols or credentials instead of installed software." },
    { l: "Send logs from every server and app to one central, searchable place", a: ["Log aggregation"], w: "Aggregation centralizes the logs. Correlating them is a separate SIEM job." },
    { l: "Keep a year of logs for compliance on cheap storage", a: ["Log archiving"], w: "Archiving keeps old logs available without paying for fast storage." },
    { l: "Isolate a malicious attachment so it can't run, but keep it for analysis", a: ["Quarantine"], w: "Quarantine contains the file without destroying evidence." },
    { l: "A rule fires 300 times a day on a signed patch-deployment script", a: ["Alert tuning"], w: "Add a narrow, documented exclusion instead of disabling the rule." },
    { l: "Confirm the indicator is gone before closing the alert", a: ["Validation"], w: "Prove the fix worked before closing." }
  ],
  explain: "Know what each tool is for (SIEM correlates, SCAP checks settings, NetFlow summarizes traffic, SNMP traps push device events, DLP stops data leaving) and the monitoring activities: aggregation, archiving, quarantine, tuning and validation."
},

// ======================= 4.9 DATA SOURCES =======================
{
  id: "log-correlation", domain: 4, time: 7, type: "grid", level: "hard",
  title: "Correlate logs to rebuild an intrusion",
  scenario: `<p>Finance reports that files on <b>FS01</b> were modified overnight. You've pulled entries from four data sources. Build the timeline, then answer the questions.</p>`,
  log: `VPN GATEWAY (Dec 8)
22:41:07  rpatel  src=203.0.113.88  FAIL (bad password)  [x14 in 3 min]
22:44:19  rpatel  src=203.0.113.88  SUCCESS  MFA push approved
                                   assigned VPN IP 10.8.0.44

WINDOWS SECURITY LOG (DC01 and FS01)
22:47:02  DC01  4624  successful logon: rpatel from 10.8.0.44 (type 3)
22:52:30  DC01  4720  user account created: svc-sync2, by rpatel
22:52:41  FS01  4732  member added to local group Administrators:
                      svc-sync2, by rpatel
23:05:10  FS01  1102  audit log cleared, by svc-sync2

ENDPOINT (EDR) — FS01
23:01:13  process 7z.exe  a -p finance.7z D:\\Finance\\*   user=svc-sync2

WEB PROXY
23:10:55  10.8.0.44  PUT https://files.share-drop.example/upload   bytes=1.8 GB`,
  task: "Answer each question from the logs.",
  cols: ["Answer"],
  opts: [[""]],
  rowOpts: {
    0: ["Guessed the VPN password, then the user approved an MFA push (MFA fatigue)", "Phishing attachment", "SQL injection on the VPN portal", "A malicious USB drive"],
    1: ["203.0.113.88", "10.8.0.44", "198.51.100.88", "10.20.1.15"],
    2: ["svc-sync2", "rpatel", "Administrators", "DC01"],
    3: ["4732", "4720", "4624", "1102"],
    4: ["Cleared the FS01 security log (event 1102)", "Created an account (event 4720)", "Logged on over the network (event 4624)", "Compressed the files"],
    5: ["Compressed the Finance folder into a password-protected 7z archive", "Encrypted the files with ransomware", "Emailed the files one by one", "Copied them to a USB drive"],
    6: ["files.share-drop.example", "203.0.113.88", "DC01", "10.8.0.44"],
    7: ["Endpoint (EDR) logs", "VPN logs", "Web proxy logs", "DC01 security log"],
    8: ["Disable rpatel and svc-sync2, end the VPN session and block files.share-drop.example", "Restore the cleared log", "Email rpatel to ask about it", "Reboot DC01"]
  },
  rows: [
    { l: "How did the attacker get in?", a: ["Guessed the VPN password, then the user approved an MFA push (MFA fatigue)"], w: "Fourteen failures and then a success, with an approved push the user didn't start." },
    { l: "Attacker's external source IP", a: ["203.0.113.88"], w: "10.8.0.44 is the internal VPN pool address the attacker was given." },
    { l: "Account created for persistence", a: ["svc-sync2"], w: "Event 4720 on DC01, created by the compromised rpatel account." },
    { l: "Event ID showing the new account got admin rights", a: ["4732"], w: "4732 = a member was added to a security-enabled local group (Administrators on FS01)." },
    { l: "Anti-forensics step", a: ["Cleared the FS01 security log (event 1102)"], w: "Clearing logs hides activity, but the clear itself is logged and was already forwarded." },
    { l: "How the data was staged", a: ["Compressed the Finance folder into a password-protected 7z archive"], w: "Archiving with a password before exfiltration hides the contents from inspection." },
    { l: "Exfiltration destination", a: ["files.share-drop.example"], w: "The proxy shows a 1.8 GB PUT from the attacker's VPN address." },
    { l: "Which source showed the exact command used to stage the data?", a: ["Endpoint (EDR) logs"], w: "Process and command-line details come from the endpoint." },
    { l: "First containment step", a: ["Disable rpatel and svc-sync2, end the VPN session and block files.share-drop.example"], w: "Cut off both accounts, the live session and the exfiltration path." }
  ],
  explain: "No single source tells the whole story: the VPN logs show initial access, the Windows security logs show accounts and privileges (4624, 4720, 4732, 1102), EDR shows the staging command, and the proxy shows the exfiltration. Correlate them by user, IP and time."
},

// ======================= 2.1 THREAT ACTORS =======================
{
  id: "actor-motives", domain: 2, time: 4, type: "grid", level: "medium",
  title: "Identify the threat actor and motivation",
  scenario: `<p>Your threat intelligence team summarized eight recent incidents across your industry. Identify who was MOST likely behind each one and why.</p>`,
  task: "Choose the actor and the motivation for each incident.",
  cols: ["Threat actor", "Motivation"],
  opts: [
    ["Nation-state", "Organized crime", "Hacktivist", "Insider threat", "Unskilled attacker", "Shadow IT"],
    ["Espionage", "Financial gain", "Philosophical/political beliefs", "Revenge", "Disruption/chaos", "War", "Blackmail", "No malicious intent"]
  ],
  rows: [
    { l: "A group leaks a drug maker's internal emails to protest animal testing", a: ["Hacktivist", "Philosophical/political beliefs"], w: "A cause-driven group seeking publicity." },
    { l: "A gang steals card numbers from an online store and sells them on a forum", a: ["Organized crime", "Financial gain"], w: "Profit-driven crime." },
    { l: "A government-backed team quietly copies jet engine designs for two years", a: ["Nation-state", "Espionage"], w: "Patient, well funded, after intellectual property." },
    { l: "A sysadmin fired last week deletes backup jobs using an account that was never disabled", a: ["Insider threat", "Revenge"], w: "Existing access plus a grudge. Prompt deprovisioning prevents it." },
    { l: "A teenager uses a downloaded booter tool to knock a game server offline for fun", a: ["Unskilled attacker", "Disruption/chaos"], w: "Low skill, someone else's tool, no real goal beyond disruption." },
    { l: "Sales staff share a customer list through an unapproved app, and a public link exposes it", a: ["Shadow IT", "No malicious intent"], w: "Unapproved technology creates risk without anyone meaning harm." },
    { l: "Just before an invasion, state-linked attackers wipe a neighboring country's power grid controls", a: ["Nation-state", "War"], w: "Cyber operations in support of military action." },
    { l: "An employee threatens to publish everyone's salaries unless he gets a raise", a: ["Insider threat", "Blackmail"], w: "Threatening to release data unless demands are met." }
  ],
  explain: "Actors differ by where they are (internal or external), their resources and their sophistication. Motivations from the objectives include espionage, financial gain, beliefs, revenge, disruption, war and blackmail. Shadow IT is a risk source even without intent."
},

// ======================= 4.7 AUTOMATION =======================
{
  id: "automation-cases", domain: 4, time: 5, type: "grid", level: "medium",
  title: "Security automation use cases",
  scenario: `<p>The SOC is automating more of its work. For each automated task, name the use case, then answer the questions about benefits and risks.</p>`,
  task: "Choose one answer per row.",
  cols: ["Answer"],
  opts: [["User provisioning", "Resource provisioning", "Guard rails", "Security groups", "Ticket creation", "Escalation", "Enabling/disabling services and access", "Continuous integration and testing", "Integrations and APIs"]],
  rowOpts: {
    9: ["Workforce multiplier", "Technical debt", "Single point of failure", "Employee retention"],
    10: ["Single point of failure", "Workforce multiplier", "Enforcing baselines", "Reaction time"],
    11: ["Technical debt and ongoing supportability", "Reaction time", "Scaling securely", "Standard configurations"]
  },
  rows: [
    { l: "A new hire's accounts and group memberships are created from the HR system", a: ["User provisioning"], w: "Accounts created automatically and consistently from the source of truth." },
    { l: "A requested VM is built automatically from a hardened template", a: ["Resource provisioning"], w: "Infrastructure is created automatically, already configured." },
    { l: "A deployment is blocked because it would make a storage bucket public", a: ["Guard rails"], w: "Guard rails automatically stop insecure configurations." },
    { l: "A laptop that fails a compliance check is moved into a restricted access group", a: ["Security groups"], w: "Group membership changes automatically based on conditions." },
    { l: "Each EDR alert automatically opens a help desk record with the details", a: ["Ticket creation"], w: "Tickets are created without anyone typing them up." },
    { l: "If a critical alert isn't acknowledged in 15 minutes, the on-call manager is paged", a: ["Escalation"], w: "Unhandled issues move up automatically." },
    { l: "When HR marks someone terminated, their VPN and SaaS access are turned off", a: ["Enabling/disabling services and access"], w: "Access changes follow events automatically." },
    { l: "Every commit runs SAST and unit tests before it can merge", a: ["Continuous integration and testing"], w: "Each change is built and tested automatically." },
    { l: "The SIEM pushes a block rule to the firewall through its REST interface", a: ["Integrations and APIs"], w: "Tools connected through APIs." },
    { l: "Benefit: one analyst now handles three times as many alerts", a: ["Workforce multiplier"], w: "Automation lets a small team do more." },
    { l: "Risk: a playbook bug disabled 400 accounts at once", a: ["Single point of failure"], w: "Automation scales mistakes too. Test playbooks and require approval for high-impact actions." },
    { l: "Risk: dozens of scripts that only a departed engineer understood", a: ["Technical debt and ongoing supportability"], w: "Automation must be documented and maintained." }
  ],
  explain: "Use cases include user and resource provisioning, guard rails, security groups, tickets, escalation, enabling and disabling access, CI/testing and API integrations. Benefits include speed, consistency, enforced baselines and a workforce multiplier. Weigh complexity, cost, single points of failure, technical debt and supportability."
},

// ======================= 5.6 SECURITY AWARENESS =======================
{
  id: "awareness-behavior", domain: 5, time: 4, type: "grid", level: "medium",
  title: "Recognize anomalous behavior",
  scenario: `<p>The awareness program teaches staff to recognize three kinds of anomalous behavior. Classify each situation, then answer the program questions.</p>`,
  task: "Choose one answer per row.",
  cols: ["Answer"],
  opts: [["Risky", "Unexpected", "Unintentional"]],
  rowOpts: {
    6: ["Analyze it, remove matching emails from every mailbox if it's malicious, and thank the reporter", "Nothing; reporting it is enough", "Have the reporter forward it to colleagues as a warning", "Leave it until the monthly review"],
    7: ["Teach and reward reporting (a report button, quick feedback)", "Punish people who click", "Stop running simulations", "Require longer passwords"],
    8: ["At onboarding, then recurring and updated as threats change", "Once, at onboarding only", "Only after an incident", "Only for IT staff"]
  },
  rows: [
    { l: "An accountant signs in at 3 a.m. from a new country and downloads the whole payroll folder", a: ["Unexpected"], w: "Out of character for that user's normal pattern. Report it." },
    { l: "A user turns off the laptop firewall to get a game working", a: ["Risky"], w: "A deliberate choice that weakens security." },
    { l: "A user emails a customer list to the wrong 'Jon' because of autocomplete", a: ["Unintentional"], w: "An honest mistake. Training and DLP reduce it." },
    { l: "Someone props open a badge-controlled door to carry in boxes", a: ["Risky"], w: "A deliberate shortcut around a control." },
    { l: "A receptionist's account suddenly starts running PowerShell scripts", a: ["Unexpected"], w: "Nothing in that role needs scripting, so it may be a compromised account." },
    { l: "A printout of employee SSNs is left on a shared printer by mistake", a: ["Unintentional"], w: "An accident that still exposes data." },
    { l: "A user clicks 'Report phish.' What should happen next?", a: ["Analyze it, remove matching emails from every mailbox if it's malicious, and thank the reporter"], w: "One report protects everyone, and feedback encourages more reports." },
    { l: "Fewer people click in simulations, but few report. Focus on:", a: ["Teach and reward reporting (a report button, quick feedback)"], w: "Reporters act as early-warning sensors." },
    { l: "When should awareness training happen?", a: ["At onboarding, then recurring and updated as threats change"], w: "Initial plus recurring training." }
  ],
  explain: "Risky = a deliberate unsafe choice. Unexpected = out of character for the person or role (possible compromise). Unintentional = an honest mistake. A good program measures reporting as well as clicks, and responds to every report."
},

// ======================= 3.3 PROTECTING DATA =======================
{
  id: "data-types", domain: 3, time: 4, type: "grid", level: "medium",
  title: "Classify data types and states",
  scenario: `<p>A data inventory found the items below. Identify the type of each data item, then the state of the data in the last three rows.</p>`,
  task: "Choose one answer per row.",
  cols: ["Answer"],
  opts: [["Regulated", "Trade secret", "Intellectual property", "Legal information", "Financial information", "Non-human-readable"]],
  rowOpts: {
    6: ["Data in transit", "Data at rest", "Data in use"],
    7: ["Data in use", "Data at rest", "Data in transit"],
    8: ["Data at rest", "Data in transit", "Data in use"]
  },
  rows: [
    { l: "Patient lab results held by a clinic", a: ["Regulated"], w: "Health data is governed by law (e.g., HIPAA)." },
    { l: "The secret blend of spices behind the company's best-selling sauce", a: ["Trade secret"], w: "Valuable because it's kept secret, not registered." },
    { l: "Draft patent filings and the source code they describe", a: ["Intellectual property"], w: "Creations the company owns and protects, including through patents and copyright." },
    { l: "Correspondence with outside counsel about a pending lawsuit", a: ["Legal information"], w: "Legal matters, often privileged and subject to legal holds." },
    { l: "Quarterly earnings figures before they're publicly announced", a: ["Financial information"], w: "Sensitive financial data. Early disclosure can break securities rules." },
    { l: "Barcodes and QR codes on shipping labels that encode customer IDs", a: ["Non-human-readable"], w: "Machines read it, but it can still carry sensitive values." },
    { l: "API traffic between the web tier and the app tier, protected with TLS", a: ["Data in transit"], w: "It's moving across the network." },
    { l: "Analytics running on decrypted records inside a secure enclave", a: ["Data in use"], w: "It's being processed in memory." },
    { l: "Nightly backup tapes in the off-site vault", a: ["Data at rest"], w: "It's stored." }
  ],
  explain: "Know the data types (regulated, trade secret, IP, legal, financial, human- vs non-human-readable) and the three states (at rest, in transit, in use), because the protection method depends on both."
}
]);
