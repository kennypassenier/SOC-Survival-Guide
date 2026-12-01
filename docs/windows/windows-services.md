---
outline: [2, 3]
---

# Windows Services

Hoe Windows-services werken, hoe je ze beheert en waarom verkeerd geconfigureerde services een attack vector zijn.

## Quick reference

| Taak | PowerShell | CMD |
| :--- | :--- | :--- |
| Alle services | `Get-Service` | `sc query` |
| Draaiend / niet draaiend | `Get-Service \| Where-Object Status -EQ "Running"` / `-NE` | `wmic service where Started=True get name,pathname` |
| Alle eigenschappen | `Get-Service \| select -Property * \| FT` | `wmic service \| more` |
| Pad van de executable | `Get-CimInstance Win32_Service` | `wmic service get name,pathname` |
| Met proces-ID | | `wmic service get name,displayname,started,processid,pathname` |
| Unquoted paths zoeken | | `wmic service get name,pathname,startmode \| findstr /i "auto" \| findstr /i /v "c:\windows\\" \| findstr /i /v """` |
| Service maken, starten, stoppen | `New-Service`, `Start-Service`, `Stop-Service` | |
| Status van één service | `Get-Service -Name <servicenaam>` | `sc query <servicenaam>` |
| GUI | `services.msc` | `services.msc` |

Gebruik de **servicenaam** (`wuauserv`), niet de weergavenaam (*Windows Update*). `Get-Service` toont geen pad naar de executable; daarvoor heb je WMI nodig.

### Services-console (SCM) {#scm}

| Kolom | Betekenis |
| :--- | :--- |
| **Name** | Weergavenaam, soms met de servicenaam tussen haakjes |
| **Status** | `Running` of leeg (gestopt) |
| **Startup Type** | Automatic, Automatic (Delayed Start), Automatic (Trigger Start), Manual, Disabled |
| **Log On As** | Het account waaronder de service draait |

| Tabblad in Properties | Inhoud |
| :--- | :--- |
| **General** | Servicenaam, weergavenaam, **Path to executable**, startup type, starten, stoppen, pauzeren, hervatten, startparameters |
| **Log On** | Local System Account of een eigen account |
| **Recovery** | Wat er gebeurt als de service stopt: meestal twee keer herstarten, ook een programma starten kan |
| **Dependencies** | Waar de service van afhangt; handig als een service niet wil starten |

Rechtsklik **Services (Local) > Connect to another computer** beheert services op een ander systeem, met de juiste rechten.

::: tip Automatic maar niet gestart
Sorteer op **Startup Type** en kijk welke services op *Automatic* staan maar niet draaien. Dat zijn kandidaten voor een storing, of voor een uitgeschakelde beveiliging.
:::

## Concepts

### Architectuur & Werking van Windows Services
* **Wat is een Windows Service?** Een speciaal achtergrondprogramma dat zonder gebruikersinteractie draait. Services starten meestal automatisch bij het opstarten van het systeem, maar kunnen ook door een andere service of systeemgebeurtenis worden geactiveerd.
* **Session Zero-isolatie:** Services draaien in hun eigen geïsoleerde sessie (**Session Zero**), volledig gescheiden van de grafische gebruikerssessies (Session 1, 2, enz.) van ingelogde gebruikers.
* **Rechtencontext (*Log On As*):**
  * Veel standaardservices draaien onder het uiterst krachtige **Local System Account** (of *Local Service* / *Network Service*).
  * **Security Best Practice:** Maak voor maatwerkservices een apart serviceaccount aan volgens het principe van *"just enough privilege"* (*Principle of Least Privilege*).
* **Twee hoofdtypen services:**
  1. **`Win32OwnProcess`:** Een zelfstandig uitvoerbaar bestand (`.exe`) dat rechtstreeks door de **Service Control Manager (SCM)** wordt gestart en beheerd.
  2. **`Win32ShareProcess`:** Een service waarvan de code is ondergebracht in een **DLL** (*Dynamic Link Library*) en die samen met andere services wordt geladen binnen een gedeeld **Service Host (`svchost.exe`)**-proces.
* **Servicestatussen & Opstarttypen:**
  * **Paused vs. Stopped:** Een gepauzeerde (*Paused*) service behoudt zijn huidige statusinformatie in het geheugen voor wanneer hij wordt hervat (*Resumed*). Een gestopte (*Stopped*) service verliest alle statusinformatie en begint bij opnieuw starten helemaal "schoon".
  * **Startup Types:** *Automatic*, *Automatic (Delayed Start)* (start kort na het opstarten om de boot-snelheid te verbeteren), *Trigger Start* (sluimert totdat een specifieke gebeurtenis of service hem wekt), *Manual* en *Disabled*.

De toestanden van een service en de overgangen daartussen:

```mermaid
stateDiagram-v2
    [*] --> Stopped
    Stopped --> Running: Start
    Running --> Paused: Pause
    Paused --> Running: Resume
    Running --> Stopped: Stop
    Paused --> Stopped: Stop
```

### Overzicht van Belangrijke Standaard Windows Services

| Display Name | Service Name | Functie |
| :--- | :--- | :--- |
| **Windows Update** | `wuauserv` | Controleert op en installeert Windows-updates en beveiligingspatches. |
| **Print Spooler** | `spooler` | Beheert afdruktaken en wachtrijen naar printers (bekend doelwit bij o.a. *PrintNightmare*). |
| **Windows Defender Antivirus Service** | `WinDefend` | Biedt realtime bescherming tegen virussen, malware en andere dreigingen. |
| **Background Intelligent Transfer Service** | `BITS` | Verzorgt achtergrond-bestandsoverdrachten (zoals Windows Updates en downloads). |
| **Cryptographic Services** | `CryptSvc` | Verzorgt cryptografische bewerkingen zoals encryptie, decryptie en certificaatbeheer. |
| **Windows Audio** | `Audiosrv` | Beheert audiofuncties voor weergave en opname. |
| **Task Scheduler** | `Schedule` | Plant en start taken en processen op specifieke tijdstippen of bij bepaalde triggers. |
| **Remote Desktop Services** | `TermService` | Maakt externe bureaublad- of applicatiesessies via het netwerk (RDP) mogelijk. |
| **Windows Time** | `w32time` | Synchroniseert de systeemklok met een tijdserver (NTP) binnen het netwerk. |
| **Windows Management Instrumentation** | `winmgmt` | Biedt het WMI-framework voor het beheren en bevragen van systeeminformatie. |
| **Distributed Link Tracking Client** | `TrkWks` | Houdt koppelingen tussen verplaatste of hernoemde bestanden binnen een volume bij. |
| **Windows Firewall** | `MpsSvc` | Beheert de ingebouwde Windows Defender Firewall voor inkomend en uitgaand netwerkverkeer. |
| **Windows Event Log** | `eventlog` | Beheert en registreert gebeurtenissen en fouten in de System-, Application- en Security-logs. |
| **Server** | `LanmanServer` | Verzorgt bestands- en printerdeling (SMB) voor netwerkclients. |
| **Remote Procedure Call** | `RpcSs` | Essentiële component voor inter-proces- en netwerkcommunicatie tussen systemen. |

### Windows Services als attack vector (privilege escalation)

```mermaid
flowchart TD
    A["Service met pad:<br/>C:\Program Files\my service\app.exe<br/>zonder aanhalingstekens"] --> B["Windows zoekt in volgorde:"]
    B --> C["1. C:\Program.exe"]
    B --> D["2. C:\Program Files\my.exe"]
    B --> E["3. C:\Program Files\my service\app.exe"]
    C --> F{"Aanvaller kan<br/>C:\Program.exe schrijven?"}
    F -- ja --> G["Kwaadaardige code draait als SYSTEM"]
    F -- nee --> H["Legitieme service start"]
```
Omdat veel Windows-services draaien met verhoogde rechten (`SYSTEM`), vormen ze een belangrijk doelwit voor lokale **Privilege Escalation** en **Persistence**. De drie belangrijkste attack vectors zijn:

1. **Unquoted Service Path:**
   * Wanneer een servicepad spaties bevat en **niet** tussen dubbele aanhalingstekens staat (bijv. `C:\Program Files\my service\WindowsService1.exe`), probeert Windows bij het starten van de service van links naar rechts telkens bij elke spatie een uitvoerbaar bestand te vinden:
     1. `C:\Program.exe`
     2. `C:\Program Files\my.exe`
     3. `C:\Program Files\my service\WindowsService1.exe`
   * Als een aanvaller schrijfrechten heeft op `C:\` of `C:\Program Files\`, kan hij een kwaadaardige `Program.exe` plaatsen die bij herstart van de service met `SYSTEM`-rechten wordt uitgevoerd.
2. **User-Writable Service Path:**
   * Wanneer de map of het uitvoerbare bestand van een legitieme service zelf schrijfbaar is voor standaardgebruikers, kan een aanvaller het originele `.exe`-bestand direct overschrijven met een kwaadaardig bestand onder dezelfde naam.
3. **User-Modifiable Service Path (Weak Service Permissions):**
   * Wanneer een standaardgebruiker rechten heeft om de configuratie van een bestaande service aan te passen (bijv. via `sc config` of het register), kan hij het `BinaryPathName` wijzigen zodat de service voortaan een kwaadaardig programma start.

::: info Voorwaarden in de praktijk
Voor een succesvolle *Unquoted Service Path*-aanval moeten meerdere factoren samenkomen: een kwetsbaar pad met spaties, schrijfrechten op een van de tussenliggende mappen, een kwaadaardige service-binary en de mogelijkheid om de service te herstarten (of te wachten op een systeemherstart).
:::

## Commands

De commando's voor dit onderwerp staan in de referentiepagina's, met parameters en voorbeelden:

- [wmic service](/scripting/cmd#cmd-wmic-service)
- [services.msc & eventvwr.msc](/scripting/cmd#cmd-services-msc-eventvwr-msc)
- [Get-Service](/scripting/powershell#ps-get-service)
- [New-Service, Start-Service & Stop-Service](/scripting/powershell#ps-new-service-start-service-stop-service)

## Scenarios

### Scenario 1: Unquoted Service Paths Opsporen, Analyseren & Verhelpen
Een praktisch stappenplan voor systeembeheerders en SOC-analisten om kwetsbare servicepaden op te sporen, de werking van de exploit te begrijpen en het lek te dichten:

1. **Scan het systeem op kwetsbare, automatisch startende services zonder aanhalingstekens:**

   <<< @/snippets/cmd/windows-services.bat#scenario-1-stap-1{cmd}
   *(Of in PowerShell met `Get-CimInstance Win32_Service`).*
2. **Simuleer een kwetsbare service (`MyService`) in een labomgeving:**

   <<< @/snippets/ps/services.ps1#service-lab-setup{powershell}
   * Controleer via het WMIC-commando uit stap 1 dat `C:\Program Files\my service\WindowsService1.exe` nu als kwetsbaar wordt gedetecteerd.
3. **Demonstreer de kaping via `C:\Program.exe`:**

   <<< @/snippets/ps/services.ps1#service-lab-hijack{powershell}

   ::: info Resultaat
   Bij het starten vindt Windows eerst `C:\Program.exe` vóór de spatie in `Program Files` en voert de kwaadaardige service uit in plaats van `WindowsService1.exe`. Controleer dit in **Event Viewer** (`eventvwr.msc` → *Windows Logs → Application*, EventID `0`, Source `SimpleService`).
   :::
4. **Remediation (Het lek dichten):**
   * Open `regedit.exe` en navigeer naar `HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Services\MyService`.
   * Dubbelklik op de waarde **`ImagePath`** en plaats dubbele aanhalingstekens om het volledige pad naar het uitvoerbare bestand:
     `"C:\Program Files\my service\WindowsService1.exe"`
   * Verwijder `C:\Program.exe` en herstart de service.

### Scenario 2: Vastgelopen of Verdachte Services Onderzoeken
1. **Controleer welke automatische services onverwacht niet draaien:**

   <<< @/snippets/ps/services.ps1#service-auto-not-running{powershell}
2. **Inspecteer de afhankelijkheden en herstelinstellingen:**
   * Open `services.msc`, klik met rechts op de betreffende service → **Properties**.
   * Controleer op het tabblad **Dependencies** welke onderliggende systeemcomponenten (zoals `RpcSs`) eerst moeten draaien.
   * Controleer op het tabblad **Recovery** of er bij *First/Second/Subsequent failure* een verdacht programma wordt gestart (*Run a program* is een bekende persistence-techniek voor SOC-analisten).

## References

* **Interne Commandoreferenties (SOC Analyst Map):**
  * Zie `PowerShell.md` en `CMD.md` voor het volledige overzicht van alle service-commando's (`Get-Service`, `New-Service`, `Start-Service`, `Stop-Service`, `Get-CimInstance`, `wmic service`, `sc`).
  * Zie `BASH.md` voor de Linux `systemd`-equivalenten (`systemctl`).
* **Officiële Documentatie & Security Referenties:**
  * [Microsoft Learn: Windows Services Overview](https://learn.microsoft.com/en-us/dotnet/framework/windows-services/introduction-to-windows-service-applications) — Uitleg over Session Zero, `Win32OwnProcess`, `Win32ShareProcess` en de Service Control Manager.
  * <Badge type="danger" text="MITRE" /> [MITRE ATT&CK T1574.009: Hijack Execution Flow — Path Interception by Unquoted Path](https://attack.mitre.org/techniques/T1574/009/) — Analyse en detectie van Unquoted Service Path-aanvallen.
  * <Badge type="danger" text="MITRE" /> [MITRE ATT&CK T1543.003: Create or Modify System Process — Windows Service](https://attack.mitre.org/techniques/T1543/003/) — Overzicht van persistence en privilege escalation via Windows Services.

## Related

- [Verdacht Windows-systeem, stap 6](/guides/windows-triage#stap-services): services controleren tijdens een triage.

*[SCM]: Service Control Manager: het onderdeel van Windows dat services beheert
*[SMB]: Server Message Block: het protocol voor bestands- en printerdeling
*[WMI]: Windows Management Instrumentation: het raamwerk om Windows-systemen te bevragen en te beheren
