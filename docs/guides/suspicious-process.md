# Verdacht proces onderzoeken <Badge type="info" text="Gids" /> <Badge type="tip" text="Windows" />

Een alert of een controle noemt een proces dat je niet kunt plaatsen: een vreemde naam, een onverwachte ouder of een verbinding naar buiten. Zo bepaal je of het gewoon is, wat het deed en wie het startte.

## Overview

| Stap | Vraag | Waar | Verdacht |
| :--- | :--- | :--- | :--- |
| [1. Vinden](#stap-vinden) | Welk proces, welke host, welk tijdstip? | Wazuh `4688`, EDR, Process Explorer | |
| [2. Ouder](#stap-ouder) | Wie startte het? | `parentProcessName`, procesboom | Word of Excel dat PowerShell start; een tweede `services.exe` |
| [3. Naam en pad](#stap-pad) | Klopt de plek op schijf? | `newProcessName`, tabblad *Image* | Systeemprocesnaam buiten `System32` |
| [4. Command line](#stap-commandline) | Met welke argumenten? | `data.win.system.message` | Lang, gecodeerd, script uit een tijdelijke map |
| [5. Netwerk](#stap-netwerk) | Praat het naar buiten? | EDR, Sysmon, `netstat -b` | Onbekend extern adres of vaste interval |
| [6. Bestand](#stap-bestand) | Is het bestand bekend? | Hash, CTI | Veel verdicten, geen herkomst |
| [7. Beslissen](#stap-beslissen) | Normaal, verdacht of schadelijk? | Ticket | |

## Steps

### 1. Vind het proces {#stap-vinden}

Procescreatie staat in het Security-log als Event ID `4688`. Zoek op naam met een wildcard en een tijdvenster rond het alert.

```text
data.win.system.eventID:4688 and data.win.eventdata.newProcessName: *<naam>*
```

Lees de agent, het account en het tijdstip. Het pad in `newProcessName` heeft dubbele backslashes in Wazuh. Zie [Execution in Windows](/detection/execution-in-windows).

### 2. Controleer de ouder {#stap-ouder}

Elk proces is kind van het proces dat het startte. Aanvallers geven malware vaak de naam van een gewoon Windows-proces, maar kunnen de ouder moeilijker nabootsen.

| Controle | Normaal | Verdacht |
| :--- | :--- | :--- |
| `services.exe` | Ouder is `wininit.exe` | Elke andere ouder |
| `net.exe` | Gestart door een beheerder of script | Gestart door `powershell.exe` zonder reden (kan ook beheer zijn: bekijk de command line) |
| Word, Excel | Start kindprocessen zelden | `WINWORD.EXE` met `mshta.exe` of `powershell.exe` als kind |

Een ongewone ouder-kindcombinatie is een goed detectiepunt (MITRE CAR-2020-11-004). Zie de procesboom in Process Explorer of in je EDR.

### 3. Controleer naam en pad {#stap-pad}

Standaard Windows-processen draaien vanaf vaste plekken. Twee processen met dezelfde naam, of een systeemproces buiten `System32`, is een reden om verder te kijken ([T1036: Masquerading](https://attack.mitre.org/techniques/T1036/)).

| Actie | Hoe |
| :--- | :--- |
| Pad en ouder zien | Process Explorer: dubbelklik, tabblad **Image** |
| Eigenaar en command line op de host | Zie de codeblokken hieronder |

::: code-group

<<< @/snippets/ps/os-management.ps1#os-ps-proc-owner{powershell} [PowerShell]

<<< @/snippets/cmd/os-management.bat#os-cmd-tasklist-svc{cmd} [CMD]

:::

### 4. Lees de command line {#stap-commandline}

De argumenten zeggen wat het proces moest doen. Open `data.win.system.message` en zoek **Process Command Line**.

- Lange gecodeerde argumenten of een script uit een tijdelijke map vallen op.
- Een lege command line beperkt je conclusies: je ziet bijvoorbeeld wel dat `net.exe` onder PowerShell draaide, maar niet of het om verkennen of wijzigen ging. Zet command-linelogging aan als je kunt.

### 5. Zoek de netwerkverbindingen {#stap-netwerk}

::: code-group

<<< @/snippets/ps/os-management.ps1#os-ps-conn-process{powershell} [PowerShell]

<<< @/snippets/cmd/os-management.bat#os-cmd-netstat-b{cmd} [CMD: programma]

:::

- In de SIEM: Sysmon- of EDR-events met `data.win.eventdata.destinationIp` en `destinationPort` voor dit proces.
- Noteer elk extern adres dat je niet kunt verklaren, met poort en proces.
- Verbindingen op een vast interval naar dezelfde bestemming kunnen beaconing naar een C2-server zijn. Zie [Webverkeer onderzoeken](/guides/web-activity-hunt).

### 6. Beoordeel het bestand {#stap-bestand}

Bereken de hash voor je het bestand verplaatst, en zoek hem op in een CTI-bron. Zie [Verdacht Windows-systeem, stap 9](/guides/windows-triage#stap-hashes). Zoek de hash daarna in je EDR om andere hosts te vinden.

### 7. Beslis {#stap-beslissen}

| Uitkomst | Actie |
| :--- | :--- |
| Gewoon proces, verklaarbare ouder en verbinding | Noteer de onderbouwing en sluit |
| Verdacht, niet te bewijzen | Verzamel meer: persistence, logins, andere hosts. Escaleer zo nodig |
| Schadelijk | Isoleer de host volgens het playbook, zoek persistence en lateral movement, escaleer |

Zoek na een verdacht proces altijd of het is blijven draaien: zie [Nieuwe service of taak](/guides/new-persistence).

## Checklist

- [ ] Proces gevonden met host, account en tijdstip
- [ ] Ouder gecontroleerd tegen wat normaal is
- [ ] Naam en pad vergeleken met de verwachting
- [ ] Command line gelezen (of genoteerd dat ze leeg is)
- [ ] Netwerkverbindingen van het proces bekeken
- [ ] Hash berekend en opgezocht
- [ ] Persistence en overige hosts gecontroleerd
- [ ] Onderbouwde conclusie in het ticket

## Related

- [Execution in Windows](/detection/execution-in-windows): procesboom, `4688` en Process Explorer.
- [EDR Basics](/detection/edr-basics) en [Host Detection Basics](/detection/host-detection-basics)
- [Verdacht Windows-systeem](/guides/windows-triage)
- [Nieuwe service of taak](/guides/new-persistence)

## References

* **ATT&CK:** [T1059.001: PowerShell](https://attack.mitre.org/techniques/T1059/001/), [T1036: Masquerading](https://attack.mitre.org/techniques/T1036/)
* **MITRE CAR:** [CAR-2020-11-004](https://car.mitre.org/analytics/CAR-2020-11-004/)

*[C2]: Command and Control: de server waarmee een aanvaller geïnfecteerde systemen aanstuurt
*[CTI]: Cyber Threat Intelligence
