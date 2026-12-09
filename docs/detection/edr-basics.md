---
outline: [2, 3]
---

# EDR Basics

Een EDR bewaakt endpoints met een agent en geeft security-teams doorlopend zicht op wat daar gebeurt, met alerts bij verdachte activiteit. Deze pagina toont de onderdelen van Wazuh als voorbeeld-EDR, hoe je een agent koppelt en hoe je met Atomic Red Team een aanval simuleert die je in Wazuh terugvindt.

## Quick reference

### Termen

| Term | Betekenis |
| :--- | :--- |
| **Endpoint** | Elk toestel op het netwerk: laptop, desktop, mobiel, virtuele machine, server, IoT |
| **EPP** | Endpoint Protection Platform: het geheel van technologieën voor endpointbeveiliging |
| **EDR** | Endpoint Detection and Response: bewaakt endpointactiviteit en geeft realtime alerts |
| **XDR** | Extended Detection and Response: verzamelt ook data uit lokale infrastructuur, cloud en SaaS (bv. e-mail) |
| **MDR** | Managed Detection and Response: uitbestede EDR of XDR |

De cursus noemt al deze oplossingen verder EDR. Voorbeelden van commerciële EDR's: CrowdStrike Falcon, VMware Carbon Black, Microsoft Defender for Endpoint.

### Wazuh-componenten

| Onderdeel | Taak |
| :--- | :--- |
| **Agent** | Staat op elk endpoint en stuurt logs, processen en configuratiedata naar de server |
| **Server** | Analyseert de data van de agents |
| **Indexer** | Slaat de alertdata op (Filebeat stuurt de data door) |
| **Dashboard** | Zoeken en visualiseren |

```mermaid
flowchart LR
    A1["Agent<br/>Windows"] --> S["Wazuh server"]
    A2["Agent<br/>Linux"] --> S
    S -->|"Filebeat"| I["Indexer"]
    I --> D["Dashboard"]
```

### Wat een EDR met een detectie doet

| Instelling | Resultaat |
| :--- | :--- |
| Alleen alerten | Een mens kiest de reactie |
| Automatische remediation | Proces stoppen, bestanden in quarantaine, Registry-wijzigingen terugdraaien, endpoint van het netwerk isoleren |

### Atomic Red Team (Invoke-AtomicTest)

| Opdracht | Doet |
| :--- | :--- |
| `Invoke-AtomicTest T1548.002 -ShowDetailsBrief` | Overzicht van alle atomics bij die (sub)techniek (hier 23 voor UAC-bypass) |
| `Invoke-AtomicTest T1548.002-3 -ShowDetails` | Alle commando's van de derde atomic, inclusief opruimcommando's |
| `Invoke-AtomicTest T1548.002-3 -CheckPrereqs` | Controleert of aan de vereisten voldaan is |
| `Invoke-AtomicTest T1548.002-3 -GetPrereqs` | Downloadt ontbrekende vereisten |
| `Invoke-AtomicTest T1548.002-3` | Voert de atomic uit |

Een atomic heet `<techniek>-<nummer>`: `T1548.002-3` is de derde test bij sub-techniek T1548.002.

### Een alert in Wazuh lezen

| Kolom | Betekenis |
| :--- | :--- |
| **Technique(s)** | ATT&CK-technieken bij de alert (de UAC-bypass levert er twee) |
| **Tactic(s)** | De bijbehorende tactieken |
| **Description** | Wat Wazuh detecteerde |
| **Level** | Ernst van de alert |
| **Rule ID** | De regel die afging, hier `115005` |

Filter in Security Events: veld `rule.mitre.id`, operator **exists**: alleen alerts met een ATT&CK-id.

### Sysmon-logs naar Wazuh sturen

In `ossec.conf` van de agent, onder `<!-- Log analysis -->`:

```xml
<localfile>
  <location>Microsoft-Windows-Sysmon/Operational</location>
  <log_format>eventchannel</log_format>
</localfile>
```

Bestaande `<localfile>`-blokken blijven staan. Daarna de agent herstarten.

### Labcommando's

::: code-group

<<< @/snippets/bash/soc-lab.sh#edr-wazuh-ip{bash} [Wazuh: IP]

<<< @/snippets/ps/event-logs.ps1#wazuh-hosts-file{powershell} [Windows: hosts]

<<< @/snippets/ps/edr-lab.ps1#edr-agent-config{powershell} [Windows: ossec.conf]

<<< @/snippets/ps/edr-lab.ps1#edr-agent-restart{powershell} [Windows: agent]

<<< @/snippets/ps/edr-lab.ps1#edr-atomic{powershell} [Atomic Red Team]

:::

Parameters: [Invoke-AtomicTest](/scripting/powershell#ps-invoke-atomictest), [EDR Basics (PowerShell)](/scripting/powershell#ps-edr-lab) en [EDR Basics (BASH)](/scripting/bash#sh-edr-lab).

## SOC use

- Een agent is de basis van een EDR. Controleer dat hij draait (`Get-Service wazuh`) en data aanlevert voor je op de dashboards vertrouwt.
- Filter op `rule.mitre.id` exists om alleen alerts met een technique-id te zien. Zo volg je een aanvaller langs de ATT&CK-fases.
- Een alert met twee technieken en twee tactieken, zoals een UAC-bypass, hoort bij privilege escalation ([T1548.002](https://attack.mitre.org/techniques/T1548/002/)). Welke tactieken ATT&CK bij een techniek noemt, staat op de pagina van die techniek.
- Met Sysmon erbij ziet de EDR processen, netwerkverbindingen en bestandswijzigingen. In het lab zorgt een aangepaste `sysmonconfig.xml` voor de koppeling met ATT&CK.
- Test je detecties: een atomic die geen alert geeft, is een gat in je dekking. Draai atomics alleen op een testsysteem.
- Komt een alert niet op, voer de simulatie dan opnieuw uit en ververs het dashboard.
- Bij automatische remediation: weet vooraf wat de EDR mag doen (isoleren, quarantaine), zodat een valse positieve geen productiesysteem uitschakelt.

## Concepts

### Wat een EDR doet

Een EDR-agent haalt data uit logbestanden, actieve processen en configuratie, en stuurt die naar de EDR-server. Op basis van de detecties kan de EDR alleen alerten of zelf ingrijpen. De cursus gebruikt Wazuh als representatieve EDR: een gratis, open-source platform dat XDR en SIEM combineert en onder meer intrusion detection, loganalyse, file integrity monitoring, vulnerability detection en compliance-controles biedt.

### Wazuh-architectuur

De agents staan op alle endpoints en sturen data naar de server. Filebeat zet die data door naar de indexer voor opslag en sortering, en het dashboard zoekt en visualiseert. De cursus noemt de indexer Elastic en het dashboard Kibana; de Wazuh-documentatie spreekt van de Wazuh indexer en het Wazuh dashboard. De zoektaal van het dashboard staat op [SIEM Search Expressions](/detection/siem-search-expressions).

### Sysmon en de ATT&CK-mapping

[Sysmon](/detection/host-detection-basics#sysmon) logt gedetailleerd processen, netwerkverbindingen en wijzigingen aan bestandsaanmaaktijden. In het lab staat een aangepaste `sysmonconfig.xml` van Wazuh die Sysmon-events koppelt aan ATT&CK-patronen, waardoor alerts een technique-id krijgen.

### Atomic Red Team

Een bibliotheek van scripts (atomics) die specifieke TTP's uit ATT&CK nabootsen, zodat je kunt testen of je beveiligingsmaatregelen ze zien. Een atomic bevat de aanvalscommando's en de commando's om op te ruimen.

## Scenarios

### Lab: agent koppelen en UAC-bypass detecteren

1. Op de Wazuh-server: IP opzoeken met `ip a | grep 10.`.
2. Op de Windows-server (PowerShell als administrator): in het hosts-bestand het placeholder-IP vervangen door het IP van de Wazuh-server en testen met `ping wazuh`.
3. In het Wazuh-dashboard: **Modules** toont nul agents. Kies **Add agent**, selecteer **Windows** en kopieer het installatiecommando.
4. Plak het commando in PowerShell. De installatie duurt ongeveer 30 seconden; daarna staat er één agent in het dashboard.
5. Open `ossec.conf` en voeg het Sysmon-`<localfile>`-blok toe onder `<!-- Log analysis -->`.
6. `Restart-Service wazuh` en met `Get-Service wazuh` controleren dat de service draait. De servicenaam is `wazuh`.
7. In het dashboard: open de agent, **Security events** en voeg het filter `rule.mitre.id` **exists** toe.
8. Laad Atomic Red Team met `Import-Module`, bekijk `T1548.002` met `-ShowDetailsBrief` en `T1548.002-3` met `-ShowDetails`, controleer met `-CheckPrereqs` en voer daarna `Invoke-AtomicTest T1548.002-3` uit.
9. Ververs in Wazuh en kijk bij **Security Alerts**: regel `115005`, *Privilege Escalation Through Bypass of UAC has been Detected*, met twee technieken en twee tactieken.

## Related

- [Host Detection Basics](/detection/host-detection-basics): agents, visibility en Sysmon
- [SIEM Basics](/detection/siem-basics): Wazuh als SIEM
- [Windows Event Logs](/detection/windows-event-logs): de agent koppelen aan de server
- [Kill Chain & ATT&CK](/security/attack-frameworks): tactieken en technieken
- [Antivirus](/security/antivirus-basics): een andere endpoint-agent

## References

- **Interne referenties:** [Host Detection Basics](/detection/host-detection-basics) (voorkennis), [SIEM Basics](/detection/siem-basics)
- **Officiële documentatie:** [Wazuh: componenten](https://documentation.wazuh.com/current/getting-started/components/index.html), [Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon), [Atomic Red Team](https://github.com/redcanaryco/atomic-red-team)
- **ATT&CK:** [T1548.002: Bypass User Account Control](https://attack.mitre.org/techniques/T1548/002/)

*[EDR]: Endpoint Detection and Response
*[EPP]: Endpoint Protection Platform
*[XDR]: Extended Detection and Response
*[MDR]: Managed Detection and Response
*[UAC]: User Account Control
*[TTP]: Tactics, Techniques and Procedures
*[SIEM]: Security Information and Event Management
*[IoT]: Internet of Things
