# Verdacht Windows-systeem: eerste triage <Badge type="info" text="Gids" /> <Badge type="tip" text="Windows" />

Een Windows-host is mogelijk gecompromitteerd. Leg eerst vast wat vluchtig is (verbindingen, processen, sessies), daarna wat blijft (persistence, services, logs). Verander niets voor je hebt genoteerd wat je zag.

::: warning Verhoogde sessie
`netstat -b`, `Get-Process -IncludeUserName` en het Security-log vragen een PowerShell of CMD die als administrator draait.
:::

## Overview

| Stap | Controle | PowerShell | CMD | Verdacht |
| :--- | :--- | :--- | :--- | :--- |
| [1. Context](#stap-context) | Wie, welk systeem | `Get-ComputerInfo` | `whoami`, `systeminfo` | Onverwacht account |
| [2. Verbindingen](#stap-verbindingen) | Wie praat met wie | `Get-NetTCPConnection` | `netstat -ano`, `-b` | Onbekend extern adres |
| [3. Processen](#stap-processen) | Eigenaar, ouder, commandline | `Get-CimInstance Win32_Process` | `tasklist /svc` | Word dat PowerShell start |
| [4. Aanmeldingen](#stap-aanmeldingen) | Event 4625, 4624, sessies | `Get-WinEvent -FilterHashtable` | `wevtutil`, `net session` | Reeks mislukte aanmeldingen |
| [5. Persistence](#stap-persistence) | Run, taken, opstartmap | `Get-ScheduledTask` | `schtasks`, `reg query` | Onbekend programma |
| [6. Services](#stap-services) | Paden, nieuwe services | `Get-CimInstance Win32_Service` | `wmic service` | Pad zonder aanhalingstekens |
| [7. Hosts en PATH](#stap-hosts) | Omleidingen, zoekpad | | `type hosts`, `echo %PATH%` | Bekend domein naar vreemd IP |
| [8. Defender](#stap-defender) | Status, uitsluitingen | `Get-MpComputerStatus` | | Uitgeschakeld, rare uitsluiting |
| [9. Hashes](#stap-hashes) | Verdachte bestanden | `Get-FileHash` | `certutil -hashfile` | |

## Steps

### 1. Context {#stap-context}

Op welk systeem zit je, en als wie?

::: code-group

<<< @/snippets/ps/os-management.ps1#os-ps-computerinfo{powershell} [PowerShell]

<<< @/snippets/cmd/windows-cli-basics.bat#scenario-2-stap-1{cmd} [CMD]

:::

Noteer hostnaam, versie, tijd en het account waarmee je werkt. Dat hoort bovenaan in het ticket.

### 2. Netwerkverbindingen {#stap-verbindingen}

Met welke adressen praat de host, en welk programma zit erachter?

::: code-group

<<< @/snippets/ps/os-management.ps1#os-ps-conn-process{powershell} [PowerShell]

<<< @/snippets/cmd/network.bat#net-cmd-netstat{cmd} [CMD]

<<< @/snippets/cmd/os-management.bat#os-cmd-netstat-b{cmd} [CMD: programma]

:::

- Noteer elk extern adres dat je niet kunt verklaren, met poort en proces.
- Verbindingen op een vast interval naar dezelfde bestemming kunnen *beaconing* naar een C2-server zijn.
- Een systeemproces dat naar buiten praat terwijl het dat niet hoort te doen, is verdacht.

### 3. Processen {#stap-processen}

Wie draait wat, en wie startte het?

::: code-group

<<< @/snippets/ps/os-management.ps1#os-ps-proc-owner{powershell} [PowerShell]

<<< @/snippets/cmd/os-management.bat#os-cmd-tasklist-svc{cmd} [CMD]

:::

- Een onverwachte ouder is verdacht, zoals Word dat PowerShell start.
- Lees de `CommandLine`: lange gecodeerde argumenten of scripts uit een tijdelijke map vallen op.
- `tasklist /svc` toont welke services in elk `svchost.exe` draaien.

### 4. Aanmeldingen {#stap-aanmeldingen}

Wie meldde zich aan, en wat mislukte?

::: code-group

<<< @/snippets/ps/os-management.ps1#os-ps-ev-logon{powershell} [PowerShell]

<<< @/snippets/cmd/os-management.bat#eventlog{cmd} [CMD: Security-log]

<<< @/snippets/cmd/os-management.bat#os-cmd-sessions{cmd} [CMD: sessies]

:::

| Event ID | Log | Betekenis |
| :--- | :--- | :--- |
| `4624` | Security | Geslaagde aanmelding |
| `4625` | Security | Mislukte aanmelding |
| `7045` | System | Nieuwe service geïnstalleerd, zie [stap 6](#stap-services) |

Veel `4625` voor één account of vanaf één bron, gevolgd door een `4624`, wijst op een geraden wachtwoord.

### 5. Persistence {#stap-persistence}

Hoe zou een aanvaller na een herstart terugkomen?

::: code-group

<<< @/snippets/ps/os-management.ps1#persistence{powershell} [PowerShell]

<<< @/snippets/ps/os-management.ps1#registry{powershell} [PowerShell: Run]

<<< @/snippets/cmd/os-management.bat#os-cmd-autoruns{cmd} [CMD]

:::

- Onbekende programma's onder `Run` en `RunOnce` zijn een persistence-indicator.
- Kijk bij geplande taken naar wat ze starten: een script in een gebruikersmap is verdacht.
- Controleer ook de opstartmap (`shell:startup`) op `.bat`, `.vbs` en `.exe`.

### 6. Services {#stap-services}

Is er een service bijgekomen, of een service met een kwetsbaar pad?

::: code-group

<<< @/snippets/ps/services.ps1#service-unquoted-path{powershell} [PowerShell: paden]

<<< @/snippets/ps/os-management.ps1#os-ps-ev-7045{powershell} [PowerShell: nieuw]

<<< @/snippets/ps/services.ps1#service-auto-not-running{powershell} [PowerShell: gestopt]

<<< @/snippets/cmd/windows-services.bat#scenario-1-stap-1{cmd} [CMD]

:::

- Een pad met spaties zonder aanhalingstekens kan een aanvaller laten starten wat hij wil. Zie [Windows Services](/windows/windows-services).
- Een automatische service die niet draait, kan gecrasht zijn of door een aanvaller gestopt.
- Kijk in `services.msc` ook naar het tabblad **Recovery**: *Run a program* is een bekende persistence-techniek.

### 7. Hosts-bestand en PATH {#stap-hosts}

Worden namen of programma's omgeleid?

::: code-group

<<< @/snippets/cmd/windows-file-system.bat#scenario-2-stap-1{cmd} [hosts]

<<< @/snippets/cmd/windows-file-system.bat#scenario-2-stap-2{cmd} [PATH]

:::

- Een actieve regel zonder `#` die een bekend domein naar een onbekend IP-adres stuurt, is *hosts file hijacking*.
- Een beschrijfbare map vóór `C:\Windows\System32` in het zoekpad laat een aanvaller een eigen programma onder een bekende naam starten.

### 8. Defender {#stap-defender}

Staat de bescherming aan, en wat heeft ze gevonden?

::: code-group

<<< @/snippets/ps/defender.ps1#defender-status{powershell} [Status]

<<< @/snippets/ps/defender.ps1#defender-detections{powershell} [Detecties]

:::

- Uitgeschakelde real-time protection of verouderde signatures is zelf een bevinding.
- Een uitsluiting voor een map als `C:\Temp` of `C:\Users\Public` is een rode vlag. Noteer de uitsluitingen voor je er iets aan verandert.
- Een detectie is een startpunt: zoek de aanleiding en andere getroffen hosts.

### 9. Hashes van verdachte bestanden {#stap-hashes}

Bereken de hash voor je een bestand verplaatst of verwijdert, en noteer hem met pad en tijdstip.

::: code-group

<<< @/snippets/ps/file.ps1#hash{powershell} [PowerShell]

<<< @/snippets/cmd/processing.bat#certutil{cmd} [CMD]

:::

Zie [Hashfuncties](/security/cryptographic-hash-functions) voor wat een hash wel en niet bewijst.

## Checklist

- [ ] Hostnaam, versie, tijd en eigen account genoteerd
- [ ] Externe verbindingen met poort en proces genoteerd
- [ ] Processen met eigenaar, ouder en commandline bekeken
- [ ] Aanmeldingen (4624, 4625) en actieve sessies bekeken
- [ ] Run, RunOnce, geplande taken en opstartmap gecontroleerd
- [ ] Nieuwe services (7045) en servicepaden gecontroleerd
- [ ] Hosts-bestand en PATH gecontroleerd
- [ ] Defender-status, uitsluitingen en detecties genoteerd
- [ ] Hashes van verdachte bestanden berekend en genoteerd

## Related

- [Windows Services](/windows/windows-services): unquoted service paths en hoe je ze dicht.
- [Windows-bestandssysteem](/windows/windows-file-system-basics): Alternate Data Streams, hosts-bestand en PATH.
- [Antivirus](/security/antivirus-basics): detectiemethoden en uitsluitingen.
- De volledige lijsten staan bij [Triage commands](/scripting/cmd#cmd-triage) en [Persistence-checks](/scripting/powershell#ps-persistence).

## References

* **ATT&CK:** [T1543.003: Windows Service](https://attack.mitre.org/techniques/T1543/003/) en [T1574.009: Path Interception by Unquoted Path](https://attack.mitre.org/techniques/T1574/009/).

*[C2]: Command and Control: de server waarmee een aanvaller geïnfecteerde systemen aanstuurt
