---
layout: home

hero:
  name: "SOC Survival Guide"
  text: "Naslagwerk voor de SOC-analist"
  tagline: "Commando's, netwerkmodellen en Windows- en Linux-kennis om tijdens een onderzoek snel op terug te vallen."
  actions:
    - theme: brand
      text: CLI Referentie
      link: /scripting/
    - theme: alt
      text: OSI-model
      link: /networking/osi-model
    - theme: alt
      text: Poorten & Protocollen
      link: /networking/ports-and-protocols

features:
  - title: CLI Referentie
    details: PowerShell, BASH en CMD per taak, met een tabel met equivalenten tussen de drie.
    link: /scripting/
    linkText: Naar de referentie
  - title: Networking
    details: OSI en TCP/IP, adressering, VPN, poorten en een troubleshooting-aanpak per laag.
    link: /networking/
    linkText: Naar networking
  - title: Windows
    details: CLI, bestandssysteem, services, Active Directory en Group Policy.
    link: /windows/
    linkText: Naar Windows
  - title: Linux
    details: Shell, bestandssysteem en de plekken waar logs en configuratie staan.
    link: /linux/
    linkText: Naar Linux
  - title: Security
    details: Access control, firewalls, antivirus, back-ups en cryptografie.
    link: /security/
    linkText: Naar security
  - title: Tools
    details: Wireshark voor pakketanalyse en Nmap voor discovery en poortscans.
    link: /tools/
    linkText: Naar tools
  - title: SOC Operations
    details: Risico, rollen en technologie in een SOC, alerts beoordelen en tickets afhandelen.
    link: /soc/
    linkText: Naar SOC
  - title: Logs & Detection
    details: Logs lezen en profileren, zoeken en detecteren.
    link: /detection/
    linkText: Naar detection
  - title: Guides
    details: Stappenplannen in vaste volgorde, van een netwerkstoring tot een verdacht Windows-systeem.
    link: /guides/
    linkText: Naar de gidsen
---

## Snel naar

| Situatie | Ga naar |
| :--- | :--- |
| Een storing of een verdacht systeem: welke stappen, in welke volgorde? | [Guides](/guides/) |
| Welk commando heeft de tegenhanger op het andere platform? | [Equivalenten per taak](/scripting/#equivalenten-per-taak) |
| Wat betekent poort 445 of 3389 in deze log? | [Poorten & Protocollen](/networking/ports-and-protocols) |
| Op welke laag zit het probleem? | [Network Troubleshooting](/networking/network-troubleshooting-basics) |
| Wat doet dit pakket op de lijn? | [OSI-model](/networking/osi-model) en [TCP/IP-model](/networking/tcp-ip-model) |
| Is een service of bestand verdacht? | [Windows Services](/windows/windows-services), [File System](/windows/windows-file-system-basics) |
| Hoe verifieer ik een bestandshash? | [Hash Functions](/security/cryptographic-hash-functions) |
| Welke closure code geef ik dit ticket? | [Security Ticketing](/soc/security-ticketing) |
| Ik krijg een onbekend log: waar begin ik? | [Log Analysis](/detection/log-analysis-basics) |

*[VPN]: Virtual Private Network: een versleutelde tunnel over een onvertrouwd netwerk
