# Roadmap

Onderwerpen die in de kennisbank nog ontbreken en die je als SOC-analist in de praktijk nodig hebt. De pagina's worden geschreven aan de hand van de wekelijkse cursusvoortgang. De lopende aantekeningen staan op [Work in progress](/Work_In_Progress).

## Status

| Onderwerp | Status | Doel |
| :--- | :--- | :--- |
| Incident response | <Badge type="info" text="In uitwerking" /> | Fases, triage-checklist, containment en communicatie. Het IR-plan staat op [IR, BC & DR](/security/continuity-planning) |
| Logging & detectie | <Badge type="info" text="In uitwerking" /> | Windows Event ID's, Sysmon, syslog en wat je daarin zoekt. Loganalyse staat op [Log Analysis](/detection/log-analysis-basics) |
| MITRE ATT&CK | <Badge type="info" text="In uitwerking" /> | Tactieken en technieken als vocabulaire voor detecties. De tactieken staan op [Kill Chain & ATT&CK](/security/attack-frameworks) |
| Firewall Basics (herziening) | <Badge type="info" text="In uitwerking" /> | Uitbreiden met regelbeheer en logging |

## Wat per onderwerp erin komt

### Incident response

- De fases: voorbereiding, detectie, containment, eradication, recovery en lessons learned.
- Een triage-checklist voor een verdacht systeem, met verwijzingen naar de CLI-referentie.
- Wat je bewaart als bewijs en in welke volgorde je data verzamelt.

### Logging & detectie

- Belangrijke Windows Event ID's, zoals 4624 en 4625 (aanmelden), 4688 (procescreatie) en 7045 (service-installatie).
- Linux-logs: `auth.log`, `syslog` en het systemd-journal.
- Sysmon en wat het toevoegt aan standaardlogging.

### MITRE ATT&CK

- De tactieken van Initial Access tot Impact.
- Hoe bestaande pagina's aansluiten, bijvoorbeeld [Windows Services](/windows/windows-services) bij persistence en privilege escalation.

## Verbeteringen aan bestaande pagina's

- [Access Control](/security/access-control-basics), [Firewall](/security/firewall-basics) en de cryptografiepagina's verder uitbreiden.
- Diagrammen toevoegen aan [Packet Lifecycle](/networking/packet-lifecycle).
- Een glossarium met afkortingen (AGDLP, LSDOU, PDU, SAM, ACE).

::: tip
Een onderwerp dat gereed is, verhuist van deze lijst naar de zijbalk van de juiste sectie.
:::

*[ACE]: Access Control Entry: één regel in een ACL die zegt wie welke rechten heeft
*[AGDLP]: Accounts, Global groups, Domain Local groups, Permissions: de aanbevolen volgorde om rechten via groepen toe te kennen
*[LSDOU]: Local, Site, Domain, OU: de volgorde waarin GPO's worden toegepast
*[PDU]: Protocol Data Unit: de naam van de data per laag: segment, packet, frame, bits
*[SAM]: Security Account Manager: de lokale database met Windows-accounts en wachtwoordhashes

*[ACL]: Access Control List: de lijst van ACE's op een bestand, map of ander object
*[GPO]: Group Policy Object: een verzameling instellingen die centraal wordt afgedwongen
*[OU]: Organizational Unit: een container in Active Directory waaraan beleid kan worden gekoppeld
