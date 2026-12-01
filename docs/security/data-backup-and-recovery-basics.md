---
outline: [2, 3]
---

# Back-up & herstel

Back-ups bepalen hoe snel en hoe volledig een organisatie herstelt na ransomware, een storing of een incident. Ze zijn alleen waardevol als herstel getest is.

## Quick reference

| Type | Slaat op | Herstel vraagt |
| :--- | :--- | :--- |
| **Full** | Alles | 1 back-up |
| **Differential** | Alles sinds de laatste **full** | Full + laatste differential |
| **Incremental** | Alles sinds de **vorige** back-up | Full + **alle** incrementals |
| **Synthetic full** | Nieuwe full samengesteld uit bestaande back-ups + recente wijzigingen | 1 back-up |
| **Continuous** | Doorlopend nieuwe data na één full | Full + continue stroom |
| **Bare metal** | Volledige server (OS, apps, data) | Herstel naar nieuwe hardware of VM |

- **RPO:** hoeveel dataverlies (in tijd) aanvaardbaar is. **RTO:** hoe lang herstel mag duren.
- **3-2-1-1-0:** 3 kopieën, 2 media, 1 offsite, 1 offline/immutable, 0 fouten bij testherstel.

### Labcommando's (Windows Server Backup)

::: code-group

<<< @/snippets/ps/access-control.ps1#backup-lab{powershell} [Lab]

<<< @/snippets/cmd/os-management.bat#backup{cmd} [wbadmin]

:::

## Concepts

Back-up en herstel ondersteunt de **Availability**-pijler van de [CIA-triade](/security/security-fundamentals): data moet beschikbaar blijven voor wie er recht op heeft. Het is ook een kernonderdeel van [Business Continuity en Disaster Recovery](/security/continuity-planning). Een BCP of DRP legt vast welke data geback-upt wordt, in hoeveel kopieën, op hoeveel locaties en met welk type back-up.

```mermaid
flowchart LR
    F["Full: zondag"] --> D1["Differential: maandag<br/>wijzigingen sinds Full"]
    F --> D2["Differential: dinsdag<br/>wijzigingen sinds Full"]
    F --> I1["Incremental: maandag<br/>wijzigingen sinds Full"]
    I1 --> I2["Incremental: dinsdag<br/>wijzigingen sinds maandag"]
```

### Back-uptypen

| Type | Wat wordt opgeslagen | Benodigd voor herstel |
| :--- | :--- | :--- |
| **Full** | Alle geselecteerde data | Alleen de laatste full back-up |
| **Differential** | Wijzigingen sinds de laatste full back-up | Laatste full en laatste differential |
| **Incremental** | Wijzigingen sinds de vorige back-up | Laatste full en alle incrementals |
| **Bare metal** | Het volledige systeem (OS, apps en data) | Herstel naar nieuwe hardware |

- **Full** is het eenvoudigst maar kost het meest tijd, opslag en bandbreedte. Daarom combineert men het meestal met differential of incremental.
- **Synthetic full** (vaak bij cloudproviders): de laatste full en de differentials of incrementals worden in de opslag samengevoegd tot een nieuwe full. Van de server zijn alleen de recentste wijzigingen nodig. Je krijgt het voordeel van een full (één back-up om te herstellen) voor de kost van een incremental.
- **Continuous:** na één full back-up wordt nieuwe data voortdurend naar de opslag gestuurd.
- **Bare metal** is een soort full back-up. Nuttig als een applicatie moeilijk of niet opnieuw te installeren is, bij het upgraden van werkstations en bij migratie van fysiek naar virtueel of cloud.

### Voorbeeld: herstel op donderdag

Full op vrijdag, daarna elke werkdag een extra back-up. Op donderdag gaat er data verloren.

| Schema | Nodig voor herstel | Verloren |
| :--- | :--- | :--- |
| Full + differentials | Full van vrijdag + differential van woensdag | Alles na woensdag |
| Full + incrementals | Full van vrijdag + incrementals van maandag, dinsdag en woensdag | Alles na woensdag |

Is een dag verlies te veel, dan verfijn je het schema, bijvoorbeeld wekelijks full, dagelijks differential en elk uur incremental. Het afwegen van kost en tijd tegen het risico op dataverlies bepaalt de **RPO**.

### De 3-2-1-1-0-regel

| Cijfer | Betekenis |
| :--- | :--- |
| **3** | Drie kopieën van de data |
| **2** | Op twee verschillende media |
| **1** | Eén kopie extern (*offsite*) |
| **1** | Eén kopie offline of onveranderbaar (*immutable*), tegen ransomware |
| **0** | Nul fouten bij testherstel |

### Herstelmetrics

- **RPO** (*Recovery Point Objective*): hoeveel dataverlies, in tijd, is acceptabel.
- **RTO** (*Recovery Time Objective*): hoe lang mag herstel duren.

::: danger Ransomware
Back-ups die bereikbaar zijn vanaf het gecompromitteerde systeem worden vaak mee versleuteld of verwijderd. Bewaar minstens één kopie offline of immutable.
:::

### Windows Server Backup

Windows Server Backup is een feature die je eerst installeert (`Install-WindowsFeature Windows-Server-Backup` of via Server Manager). Beheer gebeurt in de console `wbadmin.msc` of met de CLI-tool `wbadmin`.

| Taak | Waar in de console |
| :--- | :--- |
| Geplande back-up maken | **Local Backup > Backup Schedule...** > Custom > Add Items > tijdstip > *Back up to a volume* > doelvolume |
| Planning stoppen of wijzigen | **Backup Schedule...** > *Stop backup* |
| Eenmalige back-up | `wbadmin start backup -backupTarget:D: -include:C:\Sales` (vraagt bevestiging, toont waar het logbestand staat) |
| Bestanden terugzetten | **Recover...** > *A backup stored on another location* > server > datum > *Files and folders* > items > doel |

- De back-up komt op het doelvolume in de map `WindowsImageBackup`.
- `-include:C:\Users\Administrator` neemt het profiel van de gebruiker Administrator mee, niet het hele systeem.

::: info wbadmin is geen cmdlet
De cursus noemt `wbadmin start backup` "een PowerShell-commando". Het is een gewone Windows-commandlinetool die je zowel in PowerShell als in CMD kan uitvoeren.
:::

## Commands

Parameters staan bij [wbadmin](/scripting/cmd#cmd-wbadmin) en [Windows Server Backup](/scripting/powershell#ps-windows-server-backup).

::: code-group

<<< @/snippets/ps/access-control.ps1#backup{powershell} [PowerShell]

<<< @/snippets/cmd/os-management.bat#backup{cmd} [wbadmin]

<<< @/snippets/ps/access-control.ps1#backup-lab{powershell} [Lab]

:::

## SOC use

- Verwijderde schaduwkopieën en back-upcatalogi zijn een typisch signaal van ransomware.
- Controleer na een incident of herstelpunten schoon zijn voordat je erop terugvalt.
- Kies het herstelpunt op basis van de tijdlijn van het incident: een back-up van na de eerste compromittering kan de aanvaller mee terugzetten.

## Related

- [Continuity Planning](/security/continuity-planning)
- [Security Fundamentals](/security/security-fundamentals)
- [Patching](/security/patching-basics)

## References

- [wbadmin (Microsoft Learn)](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wbadmin)
- [wbadmin start backup (Microsoft Learn)](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wbadmin-start-backup)

*[BCP]: Business Continuity Plan
*[DRP]: Disaster Recovery Plan
*[RPO]: Recovery Point Objective: hoeveel dataverlies, in tijd, acceptabel is
*[RTO]: Recovery Time Objective: hoe lang herstel mag duren
