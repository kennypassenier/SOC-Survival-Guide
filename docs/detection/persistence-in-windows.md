---
outline: [2, 3]
---

# Persistence in Windows

Persistence houdt in dat een aanvaller toegang behoudt, ook na een herstart of andere verstoring. Deze pagina toont de drie basismethoden op Windows (register, services, geplande taken), welke eventlogs ze achterlaten en hoe je ze in Wazuh terugvindt.

## Quick reference

### De drie methoden

| Methode | Techniek | Waar zit de configuratie | Starttijdstip |
| :--- | :--- | :--- | :--- |
| **Registerinstellingen** | [T1547.001: Registry Run Keys](https://attack.mitre.org/techniques/T1547/001/) | `Run`-sleutels in het register | Bij opstarten (HKLM) of aanmelding (HKCU) |
| **Services** | [T1543.003: Windows Service](https://attack.mitre.org/techniques/T1543/003/) | Register (`ImagePath`), beheerd via `services.msc` | Bij opstarten, onafhankelijk van de aangemelde gebruiker |
| **Geplande taken** | [T1053: Scheduled Task/Job](https://attack.mitre.org/techniques/T1053/) | Task Scheduler | Volgens schema; kan ook een gestopte malware herstarten zonder herstart |

Een volledige lijst staat onder [TA0003: Persistence](https://attack.mitre.org/tactics/TA0003/).

### Registerbegrippen

| Begrip | Betekenis |
| :--- | :--- |
| Hive | Bovenste groep in de database (bv. `HKEY_LOCAL_MACHINE`) |
| Key | Eén record, aangeduid met een pad |
| Value name | Naam van een veld in een key |
| Value data | De inhoud van dat veld |

### Run-sleutels

| Sleutel | Effect |
| :--- | :--- |
| `HKEY_LOCAL_MACHINE\Software\Microsoft\Windows\CurrentVersion\Run` | Programma start voor alle gebruikers bij het opstarten |
| `HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Run` | Programma start voor de huidige gebruiker bij het aanmelden |

Windows leest elke waarde in de sleutel en voert de data uit als commando. Een aanvaller maakt dus een nieuwe waarde met het pad naar de malware.

### Registerbestanden op schijf

| Locatie | Bestanden |
| :--- | :--- |
| `%SYSTEMROOT%\system32\config` | `SYSTEM`, `SOFTWARE`, `SAM`, `SECURITY` |
| Elk gebruikersprofiel | `NTUSER.DAT`, `USRCLASS.DAT` |
| `C:\Windows\appcompat\Programs\` | `AMCACHE.HVE` |

Dit is vooral achtergrond voor incident response en forensisch onderzoek, bijvoorbeeld als je bestanden van een offline systeem herstelt of zoekt naar verwijderde inhoud.

### Startuptypes van een service

| Type | Gedrag |
| :--- | :--- |
| Automatic | Start met Windows |
| Manual | Start wanneer een andere service of applicatie het vraagt |
| Disabled | Mag niet starten |

Het pad naar het programma staat in de waarde `ImagePath` onder de key van de service. Een andere waarde waarmee code draait is `ServiceDll` in de `Parameters`-key.

### Event IDs

| Event ID | Log | Betekenis |
| :--- | :--- | :--- |
| **13** | Sysmon | Registerwaarde ingesteld (elke waarde, niet alleen persistence) |
| **7045** | System | Nieuwe service geïnstalleerd |
| **4697** | Security | Service geïnstalleerd |
| **7040** | System | Startuptype van een service gewijzigd |
| **7036** | System | Service gestart of gestopt |
| **4698** | Security | Geplande taak aangemaakt |
| Task Scheduler Operational | Applications and Services > Microsoft > Windows > Task Scheduler | Taakactiviteit (niet overal aan) |

### Belangrijke velden per event (Wazuh)

| Event | Veld | Betekenis |
| :--- | :--- | :--- |
| 13 | `data.win.eventdata.image` | Programma dat de wijziging deed. `reg.exe` = het `reg`-commando; `services.exe` = een tool die een service aanmaakt |
| 13 | `data.win.eventdata.user` | Account dat de waarde wijzigde |
| 13 | `data.win.eventdata.targetObject` | Key en waardenaam |
| 13 | `data.win.eventdata.details` | De ingestelde data |
| 7045 | `data.win.eventdata.imagePath` | Pad van het programma van de service |
| 7045 | `data.win.eventdata.serviceName` | Naam van de service |
| 7045 | `data.win.eventdata.accountName` | Account waaronder de service draait (niet wie hem aanmaakte) |
| 7045 | `data.win.eventdata.startType` | auto, manual of disabled |
| 4698 | `data.win.eventdata.subjectUserName` | Account dat de taak aanmaakte |
| 4698 | `data.win.system.message` | Volledige oorspronkelijke tekst; het programma staat tussen `<Command>` tags |

```text
data.win.system.eventID:13
data.win.system.eventID:7045
data.win.system.eventID:4698
```

### Testdata genereren (lab)

::: code-group

<<< @/snippets/cmd/persistence-lab.bat#persist-registry{cmd} [Registry Run]

<<< @/snippets/cmd/persistence-lab.bat#persist-service{cmd} [Service]

<<< @/snippets/cmd/persistence-lab.bat#persist-task{cmd} [Geplande taak]

:::

Verbinden van de Wazuh-server en de Windows-server (voor het lab):

::: code-group

<<< @/snippets/bash/soc-lab.sh#edr-wazuh-ip{bash} [Wazuh: IP]

<<< @/snippets/ps/event-logs.ps1#wazuh-hosts-file{powershell} [Windows: hosts]

<<< @/snippets/ps/event-logs.ps1#wazuh-agent-restart{powershell} [Windows: agent]

:::

Uitleg per commando staat in de [cmd-referentie](../scripting/cmd#cmd-persistence-lab).

## SOC use

- Zoek bij een alert eerst welk van de drie mechanismen is gebruikt, en haal dan naam, programma, tijdstip en account op.
- Event ID 13 komt van Sysmon, dat niet standaard in Windows zit. Zonder Sysmon (of auditing op specifieke keys) zie je registerwijzigingen niet.
- Event ID 13 registreert elke nieuwe registerwaarde, dus ook die van een service. Verwacht meerdere treffers.
- Bij een service zegt `accountName` in 7045 niet wie hem aanmaakte. Dat staat niet in 7045. Zoek de maker via andere telemetrie, bijvoorbeeld de bovenliggende processen (4688) of Sysmon.
- Bij een geplande taak staat de maker in `subjectUserName`, maar het uit te voeren programma niet als apart veld: open `data.win.system.message` en zoek `<Command>`.
- Een batchbestand direct in `C:\Users` en een taak met de naam van een bekende dienst (bv. `Microsoft_Check_In`) zijn verdacht. Bekijk de inhoud van het script.
- Onderscheid aanmaken van uitvoeren. Is persistence aangetroffen, zoek dan ook of het is gelopen via procestelemetrie (4688, EDR). Zie [Execution in Windows](./execution-in-windows).
- Het Task Scheduler Operational log staat niet overal aan. Is het uit, gebruik dan Event ID 4698 in het Security-log.
- Het System-log met 7045 staat standaard aan, in tegenstelling tot Sysmon.
- De Wazuh-alerts voor dezelfde events vind je met dezelfde zoekopdracht in **Security Events**.

## Concepts

### Waarom registerwijzigingen niet standaard gelogd worden

Windows logt niet elke registerwijziging, want dat zou enorm veel events opleveren. Je kunt auditing instellen op gekozen keys of Sysmon gebruiken, dat Event ID 13 aanmaakt.

### Persistence versus execution

Persistence gaat over het aanmaken van het mechanisme. Wat daarna draait, zie je als procescreatie. Beide zijn aparte vragen in een onderzoek.

```mermaid
flowchart LR
    A[Aanvaller maakt mechanisme] --> B{Welke?}
    B --> C[Run-sleutel: Sysmon 13]
    B --> D[Service: System 7045]
    B --> E[Geplande taak: Security 4698]
    C --> F[Programma draait bij opstarten of aanmelding]
    D --> F
    E --> F
```

### Scenario: drie testmechanismen

1. `reg add` zet een waarde `TestRegRun` in de `Run`-sleutel. Sysmon logt Event ID 13 met `reg.exe` als `image`.
2. `sc create` maakt `NewService` met `start=auto`. Je ziet 7045 en ook een Event ID 13 voor de registerwaarden van de service.
3. `schtasks /create` maakt `MyTestTask` dagelijks. Event ID 4698 toont de maker en, in het bericht, het commando.

## Related

- [Execution in Windows](./execution-in-windows)
- [Windows event logs](./windows-event-logs)
- [Host detection basics](./host-detection-basics)
- [EDR basics](./edr-basics)

## References

**Interne referenties**

- [Execution in Windows](./execution-in-windows)
- [Windows event logs](./windows-event-logs)
- [cmd: persistence aanmaken](../scripting/cmd#cmd-persistence-lab)
- [PowerShell: persistence-checks](../scripting/powershell#ps-persistence)

**Officiële documentatie**

- [Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon)
- [Microsoft Sysinternals](https://learn.microsoft.com/en-us/sysinternals/)

**MITRE ATT&CK**

- [TA0003: Persistence](https://attack.mitre.org/tactics/TA0003/)
- [T1547.001: Registry Run Keys / Startup Folder](https://attack.mitre.org/techniques/T1547/001/)
- [T1543.003: Windows Service](https://attack.mitre.org/techniques/T1543/003/)
- [T1053: Scheduled Task/Job](https://attack.mitre.org/techniques/T1053/)

*[SAM]: Security Account Manager
*[HKLM]: HKEY_LOCAL_MACHINE
*[HKCU]: HKEY_CURRENT_USER
