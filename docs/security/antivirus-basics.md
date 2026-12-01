---
outline: [2, 3]
---

# Antivirus & Endpoint Security

Antivirus detecteert en blokkeert malware op een endpoint. Moderne producten combineren meerdere detectiemethoden en sturen telemetrie naar een centrale console.

## Quick reference

| Techniek | Kern in één zin |
| :--- | :--- |
| **Signature-based** | Herkent patronen van bekende malware; regelmatig updaten |
| **Heuristisch** | Statische en dynamische analyse, verdachte code in een sandbox; vindt nieuwe malware, meer false positives |
| **Behavior-based** | Kijkt naar wat code **doet** en vergelijkt met een baseline van normaal gedrag |
| **Adaptive** (machine learning) | Heuristisch en behavioral, leert bij, maakt zelf signatures en deelt die met andere systemen |

### Windows Security: waar vind je wat

| Wat | Pad |
| :--- | :--- |
| Laatste scan, gevonden threats | **Virus & threat protection > Current threats** |
| Real-time protection aan/uit | **Virus & threat protection settings > Manage settings** |
| Uitsluitingen | **Manage settings > Exclusions > Add or remove exclusions** |
| Gequarantaineerde bestanden, alert level, type | **Current threats > Threat history > Quarantined threats > See details** |
| Meer info over een detectie | **See details > Learn more** (Microsoft Security Intelligence) |

### Labcommando

<<< @/snippets/ps/defender.ps1#defender-lab{powershell}

## Concepts

### Malware

Malware (*malicious software*) verstoort de normale werking van een systeem of netwerk of tast een element van de [CIA-triade](/security/security-fundamentals) aan. Ze hoeft niet destructief te zijn: alle software die handelt in het belang van iemand anders dan de gebruiker telt als malware.

Varianten: worms, virussen, trojans, spyware, adware, keyloggers, ransomware en cryptojacking.

Antivirus (of anti-malware) kan bestanden scannen, een systeem in real time bewaken, bestanden in quarantaine plaatsen en samenwerken met EDR en automatische respons.

### Detectietechnieken

| Techniek | Werking | Voor- en nadelen |
| :--- | :--- | :--- |
| **Signature-based** | Zoekt naar bekende hashes en patronen | Snel en weinig false positives, maar mist onbekende malware |
| **Heuristisch** | Beoordeelt code en gedrag, vaak in een sandbox | Vindt onbekende varianten, maar vraagt meer resources |
| **Behavior-based** | Bewaakt acties in real time | Sterk tegen polymorfe malware, vereist een goede baseline |
| **Machine learning** | Modellen getraind op grote datasets, vaak in de cloud | Proactief, afhankelijk van telemetrie |

- **Signature-based** is de meest gebruikte techniek en is maar zo goed als de laatste update.
- **Heuristisch** wordt vaak gecombineerd met signatures om de impact op prestaties te beperken. Een puur heuristisch systeem let vooral op indicators of compromise (gekende kwaadaardige IP's, bibliotheken, ...).
- **Behavior-based** is een vorm van heuristiek die naar gedrag kijkt in plaats van naar de code: zegt de code "koe" maar kwaakt ze, dan is het een eend.
- **Adaptive** is de cursusnaam voor wat leveranciers als machine learning of kunstmatige intelligentie verkopen: heuristisch plus behavioral, met signatures die automatisch worden aangemaakt en gedeeld.

### Microsoft Defender

| Product | Wat |
| :--- | :--- |
| **Microsoft Defender Antivirus** | Standaard antivirus in Windows. Licht en voor de meeste gebruikers effectief als losstaande AV |
| **Microsoft Defender for Endpoint** | Voegt adaptive analyse, EDR en centraal beheer toe. Inbegrepen bij Microsoft 365 E3 (Plan 1) en E5 (Plan 2) |

::: info Cursus versus huidige situatie
De cursus noemt Defender Antivirus "vooral signature-based". Vandaag gebruikt Defender Antivirus ook gedragsmonitoring en cloudgebaseerde machine learning. Het verschil met Defender for Endpoint zit vooral in EDR, onderzoek en centraal beheer.
:::

### Quarantaine en uitsluitingen

- Verdachte bestanden gaan naar **quarantaine**: ze worden geïsoleerd en kunnen niet meer worden uitgevoerd.
- **Exclusions** sluiten mappen of processen uit van scans. Aanvallers voegen soms een exclusion toe om hun tools te beschermen.
- In het lab werd dezelfde malware in `C:\Evil` **niet** gedetecteerd omdat die map uitgesloten was. Na kopiëren naar `C:\` verdween het bestand binnen enkele seconden door real-time protection.
- Om een uitsluiting te verwijderen zonder dat Defender meteen alles weghaalt, zet je real-time protection tijdelijk uit, verwijder je de exclusion en start je daarna een gerichte scan.

::: warning Controleer exclusions
Een uitsluiting voor een map als `C:\Temp` of `C:\Users\Public` is een rode vlag. Bekijk de lijst met `(Get-MpPreference).ExclusionPath`.
:::

::: tip Niet elke detectie is malware
Defender kan ook offensieve securitytools markeren (categorie zoals *adversary simulation* of *hacktool*). Dat zijn tools die zowel voor goede als kwaadaardige doelen gebruikt worden. Zoek de detectienaam op om te begrijpen wat je voor je hebt.
:::

## Commands

Parameters staan in de [Defender-cmdlets](/scripting/powershell#ps-defender).

<<< @/snippets/ps/defender.ps1#defender{powershell}

## SOC use

- Detecties zijn een startpunt, geen eindpunt: zoek naar de aanleiding en andere getroffen hosts.
- Uitgeschakelde real-time protection of verouderde signatures is zelf een bevinding.
- Gebruik de detectienaam uit **Threat history** om op te zoeken wat de malware doet (Microsoft Security Intelligence, daarna andere bronnen).
- Combineer met [Windows Services](/windows/windows-services) en het register voor persistence-checks.
- Defender-status, uitsluitingen en detecties in een triage: [Verdacht Windows-systeem, stap 8](/guides/windows-triage#stap-defender).

## Related

- [IDS](/security/ids-basics)
- [Patching](/security/patching-basics)
- [Security Fundamentals](/security/security-fundamentals)

## References

- [Start-MpScan (Microsoft Learn)](https://learn.microsoft.com/en-us/powershell/module/defender/start-mpscan)
- [Microsoft Defender Antivirus in Windows (Microsoft Learn)](https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-antivirus-windows)

*[EDR]: Endpoint Detection and Response
*[AV]: Antivirus
