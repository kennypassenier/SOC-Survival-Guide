# Logs & Detection

Logs lezen, doorzoeken en omzetten in detecties: van een tekstlog op de commandline tot zoekopdrachten en alerts in een SIEM.

## Logs

| Pagina | Inhoud |
| :--- | :--- |
| [Log Analysis](/detection/log-analysis-basics) | Opbouw van logs, tijdzones, een log profileren en doorzoeken met `egrep` |
| [Windows Event Logs](/detection/windows-event-logs) | EVTX, Event Viewer, de vijf Windows Logs, attributen en veelgebruikte Event ID's |

## SIEM

| Pagina | Inhoud |
| :--- | :--- |
| [SIEM Basics](/detection/siem-basics) | Wat een SIEM doet, Wazuh, alertniveaus, filters en een bruteforce terugvinden |
| [SIEM Search Expressions](/detection/siem-search-expressions) | Querytalen (KQL, DQL, SPL, AQL), DQL-syntax, Windows-velden in Wazuh en tabelweergave |
| [SIEM Detection & Alerting](/detection/siem-detection-and-alerting) | Eigen detectieregels in Wazuh, logon types en een alert voor RDP met Administrator |
| [SIEM Dashboards](/detection/siem-dashboards) | Onderdelen en visualisatietypes, het Security Events-dashboard en een eigen dashboard en rapport maken |

## Netwerk

| Pagina | Inhoud |
| :--- | :--- |
| [Network Detection Basics](/detection/network-detection-basics) | Detectie per laag, visibility, sensorpositie en encryptie |
| [Network Observables](/detection/network-observables) | IOC's, IP's en domeinen beoordelen, VirusTotal, TLP, PAP en de Pyramid of Pain |
| [Web Activity Logs](/detection/web-activity-logs) | Proxy-, DNS-, firewall-, IDS- en EDR-logs, het Squid-logformat en een dreigingsgroep opsporen in Wazuh |

## Host

| Pagina | Inhoud |
| :--- | :--- |
| [Host Detection Basics](/detection/host-detection-basics) | Agent-based en agent-less, processen, bestanden en configuratie, visibility, detectieregels en YARA |
| [EDR Basics](/detection/edr-basics) | EDR, XDR en MDR, de Wazuh-componenten, een agent koppelen en een aanval simuleren met Atomic Red Team |
| [Execution in Windows](/detection/execution-in-windows) | Executable, proces en DLL, de procesboom, Event ID 4688, Process Explorer en een proces zoeken in Wazuh |
| [Persistence in Windows](/detection/persistence-in-windows) | Run-sleutels, services en geplande taken, met Sysmon 13, 7045 en 4698 in Wazuh |

## Phishing

| Pagina | Inhoud |
| :--- | :--- |
| [Spearphishing with a Link](/detection/spearphishing-with-a-link) | Rode vlaggen, mailheaders, link en domein onderzoeken, en vaststellen of er is geklikt |
| [Spearphishing with an Attachment](/detection/spearphishing-with-an-attachment) | Bijlage triageren met hash, CTI en sandbox, en vaststellen of die is geopend |

## Snel naar

| Vraag | Ga naar |
| :--- | :--- |
| Ik krijg een onbekend log: waar begin ik? | [Een nieuw log profileren](/detection/log-analysis-basics#een-nieuw-log-profileren) |
| Signature, anomaly of correlation alert? | [Drie soorten alerts](/soc/soc-roles-and-operations#drie-soorten-alerts) |
| Wat betekent Event ID 4624, 4625 of 4720? | [Veelgebruikte Event ID's](/detection/windows-event-logs#veelgebruikte-event-id-s-security-log) |
| Hoe schrijf ik een DQL-query met `and`, `not` of een wildcard? | [DQL-syntax](/detection/siem-search-expressions#dql-syntax) |
| Wat betekent logon type 3 of 10? | [Logon types](/detection/siem-detection-and-alerting#logon-types-event-4624) |
| Hoe maak ik een eigen Wazuh-regel? | [Eigen regel in Wazuh](/detection/siem-detection-and-alerting#eigen-regel-in-wazuh) |
| Wat betekent `TCP_DENIED` in een proxylog? | [Squid access log](/detection/web-activity-logs#squid-access-log-zo-lees-je-het) |
| Hoe test ik of mijn EDR een aanval ziet? | [Atomic Red Team](/detection/edr-basics#atomic-red-team-invoke-atomictest) |
| Hoe herken ik een phishingmail in de headers? | [Headers die je leest](/detection/spearphishing-with-a-link#headers-die-je-leest) |
| Welk Event ID toont een nieuwe service of geplande taak? | [Event IDs](/detection/persistence-in-windows#event-ids) |
| Is dit IP of domein kwaadaardig? | [Observables onderzoeken](/guides/observable-research) |
| Wat mag ik met TLP AMBER of PAP RED? | [TLP en PAP](/detection/network-observables#tlp-en-pap) |
| Welke commando's om een log te filteren en te tellen? | [grep, cut, sort & uniq](/scripting/bash#sh-log-analysis) |

## Related

- [SOC Operations](/soc/): het werk rond alerts en tickets
- [IDS & IPS](/security/ids-basics) en [Snort](/tools/snort-basics)
- [Verdacht netwerkverkeer](/guides/pcap-analysis)

*[SIEM]: Security Information and Event Management
