# Nieuwe service, taak of opstartitem gevonden <Badge type="info" text="Gids" /> <Badge type="tip" text="Windows" />

Een alert of een controle toont een nieuwe service, geplande taak of Run-sleutel die niemand herkent. Zo bepaal je wie het maakte, wat het doet en of het al gelopen heeft. Verwijder niets voor je alles hebt vastgelegd.

## Overview

| Stap | Vraag | Waar | Verdacht |
| :--- | :--- | :--- | :--- |
| [1. Mechanisme](#stap-mechanisme) | Service, taak of Run-sleutel? | Wazuh: `7045`, `4698`, Sysmon `13` | Een event dat je niet kunt koppelen aan een change |
| [2. Details](#stap-details) | Naam, programma, account, tijdstip | Velden van het event | Programma in een gebruikersmap |
| [3. Maker](#stap-maker) | Welk account of proces maakte het? | `4688`, Sysmon, `subjectUserName` | Een gewone gebruiker, of `powershell.exe` als ouder |
| [4. Uitgevoerd](#stap-uitgevoerd) | Is het programma gestart? | `4688`, EDR | Procescreatie kort na het aanmaken |
| [5. Inhoud](#stap-inhoud) | Wat staat er in het pad of script? | Het bestand zelf | Batchbestand direct in `C:\Users`, naam van een bekende dienst |
| [6. Op de host](#stap-host) | Staat het er nog, en wat nog meer? | PowerShell, CMD | Meerdere mechanismen tegelijk |
| [7. Omvang](#stap-omvang) | Welke andere hosts? | Zoeken op naam, pad en hash | Dezelfde naam op meer dan één host |
| [8. Vastleggen](#stap-vastleggen) | Wat noteer je, wat ruim je op? | Ticket | Opruimen zonder akkoord |

## Steps

### 1. Bepaal het mechanisme {#stap-mechanisme}

Elk mechanisme laat een ander event achter. Zoek ze alle drie, ook als de alert er maar één noemde.

| Mechanisme | Event | Log | Wazuh-zoekopdracht |
| :--- | :--- | :--- | :--- |
| Nieuwe service | `7045` (ook `4697`) | System (Security) | `data.win.system.eventID:7045` |
| Geplande taak | `4698` | Security | `data.win.system.eventID:4698` |
| Registerwaarde (Run-sleutel) | Sysmon `13` | Sysmon | `data.win.system.eventID:13` |

Zet een tijdvenster rond het alert (zie [SIEM Search Expressions](/detection/siem-search-expressions)). Sysmon `13` registreert elke nieuwe registerwaarde, dus ook die van een service: verwacht meerdere treffers.

::: warning Sysmon en auditing
Zonder Sysmon (of auditing op de sleutel) zie je registerwijzigingen niet. Het Task Scheduler Operational log staat niet overal aan; `4698` in het Security-log wel.
:::

### 2. Haal de details op {#stap-details}

Open het event en noteer de velden uit de tabel.

| Event | Veld | Betekenis |
| :--- | :--- | :--- |
| `7045` | `data.win.eventdata.serviceName` | Naam van de service |
| `7045` | `data.win.eventdata.imagePath` | Programma dat de service start |
| `7045` | `data.win.eventdata.accountName` | Account waaronder de service **draait** (niet wie hem maakte) |
| `7045` | `data.win.eventdata.startType` | `auto`, `manual` of `disabled` |
| `4698` | `data.win.eventdata.subjectUserName` | Account dat de taak maakte |
| `4698` | `data.win.system.message` | Volledige tekst; het programma staat tussen `<Command>` |
| `13` | `data.win.eventdata.targetObject` | Sleutel en waardenaam |
| `13` | `data.win.eventdata.details` | De ingestelde data (het programma) |
| `13` | `data.win.eventdata.image` | Programma dat de wijziging deed (`reg.exe`, `services.exe`) |

### 3. Zoek de maker {#stap-maker}

Een service-event zegt niet wie hem maakte. Zoek dat in andere telemetrie.

- Zoek `data.win.system.eventID:4688` kort voor het tijdstip van de service en kijk wie `sc.exe`, `powershell.exe` of `cmd.exe` startte, en met welke ouder.
- Bij een taak staat de maker in `subjectUserName`.
- Bij een Run-sleutel staan het account en het programma in Sysmon `13` (`user`, `image`).
- Kom je uit bij een gewoon gebruikersaccount dat nooit services of taken maakt, dan is dat zelf een bevinding. Ga verder met [Inlogpogingen onderzoeken](/guides/login-attempts) voor dat account.

### 4. Is het programma uitgevoerd? {#stap-uitgevoerd}

Persistence aanmaken is iets anders dan uitvoeren. Zoek procescreatie met de naam uit het pad:

```text
data.win.system.eventID:4688 and data.win.eventdata.newProcessName: *<naam uit het pad>*
```

Lees ouder, gebruiker, tijd en command line, en vergelijk het tijdstip met het aanmaken. Een proces vlak na een herstart of op het geplande tijdstip bewijst dat het mechanisme werkt. Zie [Execution in Windows](/detection/execution-in-windows) en de [procesgids](/guides/suspicious-process).

### 5. Beoordeel de inhoud {#stap-inhoud}

| Signaal | Waarom |
| :--- | :--- |
| Programma of script in `C:\Users`, `%TEMP%` of een andere map waar gebruikers schrijven | Normale software staat in `Program Files` of `System32` |
| Naam van een bekende dienst of taak (bijvoorbeeld `Microsoft_Check_In`) | Aanvallers kiezen een naam die niet opvalt |
| Een `.bat`, `.vbs` of `.ps1` als programma | Kijk wat erin staat voor je iets concludeert |
| Pad met spaties zonder aanhalingstekens | Zie [Unquoted service path](/guides/unquoted-service-path) |
| `powershell.exe` met een lange of gecodeerde argumentenlijst | Verbergt wat er draait |

Bereken de hash van het bestand voor je het aanraakt en zoek die op in een CTI-bron. Zie [Verdacht Windows-systeem, stap 9](/guides/windows-triage#stap-hashes).

### 6. Controleer de host zelf {#stap-host}

Ga daarna naar de host en zoek of er nog meer is aangemaakt. Een aanvaller gebruikt vaak meer dan één mechanisme.

::: code-group

<<< @/snippets/ps/os-management.ps1#persistence{powershell} [PowerShell]

<<< @/snippets/ps/os-management.ps1#registry{powershell} [PowerShell: Run]

<<< @/snippets/ps/os-management.ps1#os-ps-ev-7045{powershell} [PowerShell: 7045]

<<< @/snippets/cmd/os-management.bat#os-cmd-autoruns{cmd} [CMD]

:::

Controleer ook de opstartmap (`shell:startup`) en het tabblad **Recovery** van de service in `services.msc`: *Run a program* is een bekende persistence-techniek.

### 7. Bepaal de omvang {#stap-omvang}

Zoek de naam, het pad en de hash op alle hosts, niet alleen op deze. Zoek ook de verbindingen van het programma (zie [Webverkeer onderzoeken](/guides/web-activity-hunt)). Eén host met persistence is een incident; dezelfde naam op meer hosts is een campagne.

### 8. Leg vast en ruim op {#stap-vastleggen}

Noteer in het ticket: host, tijdstip (UTC), mechanisme, naam, pad, account, maker, hash, de gebruikte queries en wat je wel en niet vond. Verwijderen is meestal werk voor het incident-responseteam of volgt uit het playbook. Isoleer de host zo nodig eerst.

::: danger Eerst vastleggen
Een verwijderde service of taak is bewijs dat verdwijnt. Maak eerst een kopie van het bestand, noteer de hash en de registerwaarden, en wacht op akkoord voor je iets uitzet of verwijdert.
:::

## Linux

Dezelfde vragen, andere plekken:

| Mechanisme | Waar | Controle |
| :--- | :--- | :--- |
| Cron | `crontab -l`, `/etc/cron.d`, `/etc/cron.daily` | Onbekende taak of script |
| systemd | `systemctl list-unit-files --state=enabled`, `systemctl list-timers --all` | Onbekende service of timer |
| SSH-sleutel | `~/.ssh/authorized_keys` | Een regel die niemand herkent |

<<< @/snippets/bash/os-management.sh#persistence{bash}

Zie [Persistence-checks](/scripting/bash#sh-persistence) en [SSH-sleutels & bestanden](/linux/ssh-keys#soc-use).

## Checklist

- [ ] Alle drie de mechanismen gezocht (service, taak, Run-sleutel)
- [ ] Naam, pad, account, tijdstip en starttype genoteerd
- [ ] Maker gezocht via `4688`, Sysmon of `subjectUserName`
- [ ] Gecontroleerd of het programma gestart is
- [ ] Inhoud van het pad of script bekeken en hash berekend
- [ ] Host gecontroleerd op andere persistence
- [ ] Naam, pad en hash op andere hosts gezocht
- [ ] Alles vastgelegd voor iets werd uitgezet of verwijderd

## Related

- [Persistence in Windows](/detection/persistence-in-windows): de drie methoden, events en velden.
- [Verdacht Windows-systeem](/guides/windows-triage): bredere triage van de host.
- [Windows Services](/windows/windows-services) en [Unquoted service path](/guides/unquoted-service-path)
- [Windows Event Logs](/detection/windows-event-logs)

## References

* **Microsoft:** [4698(S) A scheduled task was created](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4698), [4697(S) A service was installed on the system](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4697) en [Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon) (event 13, registry value set)
* **ATT&CK:** [T1543.003: Windows Service](https://attack.mitre.org/techniques/T1543/003/), [T1053: Scheduled Task/Job](https://attack.mitre.org/techniques/T1053/), [T1547.001: Registry Run Keys](https://attack.mitre.org/techniques/T1547/001/)

*[IR]: Incident Response
