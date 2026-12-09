---
outline: [2, 3]
---

# Execution in Windows

Kwaadaardige code moet ergens draaien om iets te doen. Deze pagina legt uit hoe een uitvoerbaar bestand een proces wordt, welke telemetrie dat oplevert en hoe je een specifiek proces terugvindt in Process Explorer en in Wazuh.

## Quick reference

### Executable, applicatie, proces, bibliotheek

| Begrip | Betekenis |
| :--- | :--- |
| **Executable** | Bestand met machinecode dat klaar is om te draaien (`.exe`) |
| **Applicatie** | Compleet programma voor een taak; kan uit meerdere executables, bibliotheken, afbeeldingen en configuratie bestaan |
| **Proces** | Een draaiende instantie van een applicatie; één applicatie kan meerdere processen hebben |
| **Bibliotheek (DLL)** | Gedeelde code die andere programma's aanroepen, bv. `ReadFile()` in `kernel32.dll` |

`.exe` en `.dll` hebben dezelfde interne structuur (Portable Executable, PE). Een DLL start je niet zelf: een ander proces laadt hem en roept er functies uit aan.

### Levenscyclus van een uitvoering

| Stap | Wat er gebeurt |
| :--- | :--- |
| 1. Loader | Leest het bestand van schijf naar RAM |
| 2. Geheugen | Reserveert geheugen voor instructies en data |
| 3. Bibliotheken | Koppelt de benodigde DLL's |
| 4. Procescreatie | Het besturingssysteem maakt het proces aan |
| 5. Uitvoering | De CPU voert de instructies uit |
| 6. OS-diensten | Het programma gebruikt invoer/uitvoer, bestanden, netwerk |
| 7. Beëindiging | Het proces stopt, geheugen en resources komen vrij |

### Elementen van procescreatie-telemetrie

| Element | Betekenis |
| :--- | :--- |
| Name | Naam van de executable |
| Path | Pad naar die executable |
| User | Account waarmee het proces start |
| PID | Id van dit proces, uniek per instantie op één systeem |
| Parent (naam, pad, id) | Dezelfde gegevens van het bovenliggende proces; de id heet PPID |
| Process Command Line | Argumenten waarmee het proces startte (kan leeg zijn) |

Een PID is niet steeds hetzelfde voor dezelfde executable: elk nieuw proces krijgt een nieuwe PID (uitzonderingen: System en Idle).

### Bronnen van executietelemetrie

| Bron | Wat je krijgt |
| :--- | :--- |
| **Security-log, Event ID 4688** | Een proces is aangemaakt |
| **Windows PowerShell-log** | Uitgevoerde scriptblokken, zodat je de volgorde van commando's kunt reconstrueren |
| **Sysinternals** | Process Explorer (live processen), Sysmon (logging), Autoruns (opstartitems) |
| **EDR** | Procesacties, soms een grafische procesboom (bv. CrowdStrike) |
| **SIEM** | Meestal zie je EDR- en eventlogtelemetrie hier, niet in het oorspronkelijke formaat |
| **Geheugen en bestanden op schijf** | Forensisch onderzoek achteraf |

### Process Explorer

Twee vensters: boven de lijst van actieve processen met eigenaar, onder (afhankelijk van de modus) de geopende **handles** of de geladen **DLL's** en memory-mapped bestanden. Je kunt zoeken welk proces een bepaalde handle of DLL gebruikt.

| Actie | Hoe |
| :--- | :--- |
| Proces vinden | Procesboom of filterveld rechtsboven (bv. `paint`) |
| Details bekijken | Dubbelklik, tabblad **Image**: pad, huidige map, autostart, PID, gebruiker, starttijd |
| Bovenliggend proces | Zichtbaar in de boom en op het tabblad **Image** |
| Proces stoppen | Rechtsklik, **Kill Process** |

### Wazuh-zoekopdrachten

```text
data.win.system.eventID:4688 and data.win.eventdata.newProcessName: *mspaint*
```

```text
data.win.system.eventID:4688 and data.win.eventdata.newProcessName: *net*
```

| Wazuh-veld | Bron in 4688 |
| :--- | :--- |
| `data.win.system.eventID` | Event ID |
| `data.win.eventdata.newProcessName` | New Process Name (let op: dubbele backslashes in het pad) |
| `data.win.eventdata.parentProcessName` | Parent process |
| `data.win.eventdata.processID` | Process ID |
| `data.win.system.message` | Oorspronkelijke tekst, met de Process Command Line |
| `agent.ip` | IP van de agent (de machine) |

::: warning Veldnamen verschillen
Een SIEM geeft velden vaak een andere naam dan de bron, en past de notatie aan (bv. `\\` in paden). De betekenis blijft gelijk; controleer het zelf.
:::

### Labvoorbereiding: Wazuh-server en Windows verbinden

::: code-group

<<< @/snippets/bash/soc-lab.sh#edr-wazuh-ip{bash} [Wazuh: IP]

<<< @/snippets/ps/event-logs.ps1#wazuh-hosts-file{powershell} [Windows: hosts]

<<< @/snippets/ps/event-logs.ps1#wazuh-agent-restart{powershell} [Windows: agent]

:::

## SOC use

- Zoek een proces op naam in de SIEM met eventID `4688` en een wildcard op de procesnaam. Lees daarna ouder, gebruiker, tijd en agent uit het detail.
- Controleer altijd de ouder. Aanvallers geven malware de naam van een gewoon Windows-proces. Twee processen `services.exe`: het echte heeft `wininit.exe` als ouder. Elke andere ouder is verdacht.
- Een ongewone ouder-kindcombinatie is een goed detectiepunt. MITRE CAR-2020-11-004 beschrijft een regel voor onverwachte ouder-kindparen bij standaardprocessen.
- `powershell.exe` met als kind `net.exe` betekent dat `net` vanuit PowerShell werd gebruikt. Zowel beheerders als aanvallers doen dat; zonder command line kun je niet zien of het om verkennen of om wijzigen ging.
- Zet command-linelogging aan als je kunt. Een lege `Process Command Line` beperkt je conclusies sterk.
- Een dubbele naam of een pad buiten de verwachte map (bv. een systeemproces dat niet in `System32` staat) is een reden om verder te kijken.
- Plaats een tijdvenster rond het alert (absoluut, begin en einde) zodat je alleen de relevante `4688`-events ziet.

## Concepts

### Procesboom

Een nieuw proces is het kind van het proces dat het startte. Kinderen erven bepaalde eigenschappen van hun ouder. Een procesboom (grafisch met Process Explorer of in een EDR) laat zien wie wie startte. Een `+` naast een proces betekent dat het kindprocessen heeft.

```mermaid
flowchart TD
    wininit[wininit.exe] --> services[services.exe]
    ps[powershell.exe] --> net[net.exe]
```

Twee relaties uit het lab en de FAQ: `services.exe` hoort onder `wininit.exe`, en `net.exe` stond onder `powershell.exe`.

### Standaard Windows-processen

Leer de gebruikelijke systeemprocessen kennen (ouder, pad, aantal instanties). De cursus noemt als startpunten een ouder overzicht van Andrea Fortuna (2017) en het artikel "Standard processes in Windows 10" van Forensic Focus. Verdere details komen in latere onderdelen.

### Scenario: Paint en net

1. In Process Explorer vind je `mspaint.exe` met pad en ouder.
2. In Wazuh geeft de zoekopdracht op `*mspaint*` één `4688`-event met de agent.
3. De zoekopdracht op `*net*` geeft twee events. In het eerste is de ouder `powershell.exe` en het kind `net.exe`.
4. De command line is leeg, dus de bedoeling van het `net`-commando blijft onbekend.

## Related

- [Windows event logs](./windows-event-logs)
- [Host detection basics](./host-detection-basics)
- [EDR basics](./edr-basics)
- [SIEM search expressions](./siem-search-expressions)

## References

**Interne referenties**

- [Windows event logs](./windows-event-logs)
- [Host detection basics](./host-detection-basics)
- [EDR basics](./edr-basics)
- [PowerShell: processen en verbindingen](../scripting/powershell#ps-process-extended)

**Officiële documentatie**

- [Sysinternals Suite](https://learn.microsoft.com/en-us/sysinternals/downloads/sysinternals-suite)
- [Process Explorer](https://learn.microsoft.com/en-us/sysinternals/downloads/process-explorer)
- [Event 4688: A new process has been created](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688)
- [MITRE CAR-2020-11-004](https://car.mitre.org/analytics/CAR-2020-11-004/)

**MITRE ATT&CK**

- [TA0002: Execution](https://attack.mitre.org/tactics/TA0002/)
- [T1059.001: PowerShell](https://attack.mitre.org/techniques/T1059/001/)
- [T1036: Masquerading](https://attack.mitre.org/techniques/T1036/)

*[PE]: Portable Executable
*[DLL]: Dynamic Link Library
*[PID]: Process ID
*[PPID]: Parent Process ID
*[CAR]: Cyber Analytics Repository
