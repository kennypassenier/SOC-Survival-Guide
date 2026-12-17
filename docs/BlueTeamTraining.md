# Assignment 1: Someone looking around

## Scenario
EDR alert fired and cleared itself. 

## Your task
- Which commands and programs were run? Is there a theme?
Purpleshark, cmd.exe, powershell, net.exe, net1. Allemaal command-line tools
- Is there a story to be told when linking individual events together?
Het was de bedoeling om informatie te vergaren over user accounts, groupen, domein info en netwerkadapters
- What was the actor interested in? The machine? Domain accounts? Privileged groups? Other machines? The network?
Alles uit de vraag
- Do the signs point at a human that is typing commands, or are we dealing with an automated process?
Het is een automated proces, tussen sommige commando's die uitgevoerd worden is minder dan een seconde verschil.
- What stage of intrusion is this? What do we expect to happen in a future stage?
Detection/reconnaissance fase. Er wordt informatie vergaard om mogelijk in een later stadium misbruikt te worden. 

## Results

Eerst zocht ik op bepaalde event codes gerelateerd met het uitvoeren van commando's en programma's. Daar viel deze log entry mij op: 

```
2026-12-17 12:56:04.575
1
T1059.003
LAB\gverstraeten
C:\lab\PurpleSharp_x64\PurpleSharp_x64.exe
C:\Windows\System32\cmd.exe
"cmd.exe" /c whoami
```
Daarna alles wat met deze account was gelogd

```Splunk
index=* host=realvictim
Image!="C:\\Windows\\System32\\svchost.exe"
Image!="C:\\Program Files\\Mozilla Firefox\\firefox.exe"
Image!="C:\\Program Files (x86)\\Microsoft\\EdgeUpdate\\MicrosoftEdgeUpdate.exe"
Image!="C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
(User=*gverstraeten*)
Image!="C:\\Users\\gverstraeten\\AppData\\Local\\Microsoft\\OneDrive\\OneDrive.exe"
Image!="C:\\Program Files (x86)\\Microsoft\\EdgeWebView\\Application\\159.0.4402.55\\msedgewebview2.exe"
Image!="C:\\Users\\gverstraeten\\AppData\\Local\\Microsoft\\OneDrive\\26.228.1122.0003\\FileCoAuth.exe"
| rex field=RuleName "technique_id=(?<technique_id>[^,]+),technique_name=(?<technique_name>.*)"
| table _time, EventCode, technique_id, technique_name, User, ParentImage, Image, TargetImage, CommandLine
| sort _time
```

User LAB\gverstraeten logt in. Hij gebruikt vrijwel direct PurpleSharp, een opensource simulatietool die gebruikt wordt om Active Directory te testen, CMD, PowerShell en net.exe om bepaalde informatie over onze systemen te weten te komen. 

Hij gebruikt bv deze commandos in CMD en PowerShell
`"cmd.exe" whoami`

`"cmd.exe" ipconfig /all`

`"net.exe" user`

`C:\WINDOWS\system32\net1 user`

`"net.exe" user /domain`

`C:\WINDOWS\system32\net1 user /domain`

`"net.exe" group "Domain Admins" /domain`

`C:\WINDOWS\system32\net1  group "Domain Admins" /domain`

`"net.exe" group "Enterprise Admins" /domain`

`C:\WINDOWS\system32\net1 gropu "Enterprise Admins" /domain`

`"cmd.exe" /c net view`

`"net.exe" net view`


Allemaal commandos om meer informatie te weten te komen over de user account waarmee is ingelogd. Of het een admin is bv. Ook vraagt hij informatie op over onze netwerkadapters en over users en groupen (administratoren) in ons domein.

Daarna draait hij een vanuit een verdachte (temp) map een verdachte applicatie (xy.exe) met Windows Explorer als Parent.
Dit creëert aan sneltempo een aantal logs met MITRE ATT&CK Technique ids zoals DLL, Process Injection, Powershell
Binnen de paar seconden start xy.exe opnieuw op, maar met xy.exe als Parent process (ParentImage) met MITRE ATT&CK Masquerading
Hij doet dit met argument /s wat vaak gebruikt wordt om stil of op de achtergrond te draaien. 
Masquerading betekent dat het programma iets doet dat lijkt op het verbergen of nadoen van legitiem gedrag.
Het originele proces sluit zich af, het /s proces gaat door en veroorzaakt dezelfde type logs als de originele, dus een golf aan DLL, Process Injection en PowerShell events.
xy.exe voert dan nog een DNS query uit. 
Daarna voert het een aantal netwerkrequests (EventCode 3) uit, mogelijk om de ingewonnen data te exfiltreren. 

## Relevante data
1059.007, 1059.001, 1055, 1083, 1055.001, 1059.003, 1018, 1204

```
2026-12-17 12:55:34.034
1
T1204
LAB\gverstraeten
C:\Windows\explorer.exe
C:\Program Files\WindowsApps\Microsoft.WindowsTerminal_1.25.3131.0_x64__8wekyb3d8bbwe\wt.exe
 
"C:\Users\gverstraeten\AppData\Local\Microsoft\WindowsApps\wt.exe"
```
```
2026-12-17 12:55:45.074
1
T1204
LAB\gverstraeten
C:\Windows\explorer.exe
C:\Windows\System32\SecurityHealthSystray.exe
 
"C:\Windows\System32\SecurityHealthSystray.exe"
```

```
2026-12-17 12:56:01.202
7
T1059.001
LAB\gverstraeten
 
C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe
```

```
2026-12-17 12:56:01.862
7
T1055
LAB\gverstraeten
 
C:\lab\PurpleSharp_x64\PurpleSharp_x64.exe
 
```

```
2026-12-17 12:56:04.575
1
T1059.003
LAB\gverstraeten
C:\lab\PurpleSharp_x64\PurpleSharp_x64.exe
C:\Windows\System32\cmd.exe
 
"cmd.exe" /c whoami
```

```
2026-12-17 12:58:38.698
1
T1204
LAB\gverstraeten
C:\Windows\explorer.exe
C:\Users\gverstraeten\AppData\Local\Temp\xy.exe
 
xy.exe /n
```

# Assignment 2: Noisy logins

## Scenario
You’re a SOC analyst at a mid-sized company. The domain is lab.local.

This morning the helpdesk forwarded a vague complaint: a couple of staff in the Sales and HR teams got a “your account was used to sign in” feeling — nothing concrete, just a hunch that something was off. Management asked the SOC to take a quick look before it becomes a bigger problem.

You have full access to the company’s logs in Splunk. Only the domain controller and the user’s workstation forward their logs there.
## Your task
Investigate whether anything suspicious happened to user logons in the last few days, and write up what you find. Specifically, try to answer:

Is there a pattern in the authentication activity that looks like an attack rather than normal day-to-day logins? If so, describe it in your own words.

De snelheid van de inlogpogingen en het feit dat ze allemaal vanuit dezelfde (al verdachte) account kwamen wees erop dat het geen normale loginpogingen waren. 

Where did the activity come from (which host / address)?

Ze kwamen van de REALVICTIM host (10.10.12.16)

Which user accounts were targeted, and — more importantly — were any of them actually compromised? How can you tell the difference between a failed attempt and a successful one?

Er waren een heleboel accounts targeted, waarschijnljk alle accounts die hij uit Assignment 1 opgelijst heeft gekregen. Er waren er twee die succesvol waren. Die hadden EventCode 4624 (succesful login) en beide logins werden geïnitieerd door de gverstraeten AccountName

Roughly when did it happen, and over what period?

Rond 12:58 over een periode van ruwweg 1 minuut.

If this were real, what would you recommend the company do next?

Wachtwoorden veranderen van alle betrokken accounts. 

## Results

Eerst met een query kijken naar alle logs die in deze timeframe gegenereerd werden met bepaalde event codes

```Splunk
index=* (EventCode=4624 OR EventCode=4625 OR EventCode=4648 OR EventCode=4672)
| eval Status=case(
    EventCode="4624", "SUCCESSFUL (4624)",
    EventCode="4625", "FAILED (4625)",
    EventCode="4648", "EXPLICIT CREDENTIALS (4648)",
    EventCode="4672", "ADMIN/SPECIAL PRIVILEGES (4672)"
  )
| eval LogonTypeVal=coalesce(Logon_Type, LogonType)
| eval LogonTypeName=case(
    LogonTypeVal="2", "Interactive (local)",
    LogonTypeVal="3", "Network (SMB/share/WinRM/LDAP)",
    LogonTypeVal="4", "Batch",
    LogonTypeVal="5", "Service",
    LogonTypeVal="7", "Unlock",
    LogonTypeVal="8", "NetworkCleartext",
    LogonTypeVal="9", "NewCredentials (runas /netonly)",
    LogonTypeVal="10", "RemoteInteractive (RDP)",
    LogonTypeVal="11", "CachedInteractive",
    1=1, LogonTypeVal
  )
| table _time, host, ComputerName, EventCode, Status, Account_Name, Account_Domain, LogonTypeVal, LogonTypeName, Source_Network_Address, Workstation_Name, Failure_Reason, Error_Code
| sort - _time
```
Als we dan kijken naar enkel logs met Unknown user name or bad password.

```Splunk
index=* Failure_Reason = "Unknown user name or bad password."   | table  _time, host, ComputerName, EventCode, Status, Account_Name, Account_Domain, Source_Network_Address, Workstation_Name, Failure_Reason, Error_Code   | sort  - _time
```
Dan zien we dat vanuit de gverstraeten account, er verschillende pogingen zijn om in te loggen in andere accounts in een zeer korte tijdspanne (ongeveer 30 seconden):
- sdecock
- avermeulen
- jclaes
etc

Er zijn ook pogingen die daadwerkelijk geslaagd zijn: 

```Splunk
index=* Account_Name=*gverstraeten* (EventCode=4624 OR EventCode=4625 OR EventCode=4648 OR EventCode=4672)   Account_Name!=SYSTEM | eval Status=case(      EventCode="4624", "SUCCESSFUL (4624)",      EventCode="4625", "FAILED (4625)",      EventCode="4648", "EXPLICIT CREDENTIALS (4648)",      EventCode="4672", "ADMIN/SPECIAL PRIVILEGES (4672)"    )  | search Status!="FAILED (4625)"  Status!="EXPLICIT CREDENTIALS (4648)" | eval LogonTypeVal=coalesce(Logon_Type, LogonType)  | eval LogonTypeName=case(      LogonTypeVal="2", "Interactive (local)",      LogonTypeVal="3", "Network (SMB/share/WinRM/LDAP)",      LogonTypeVal="4", "Batch",      LogonTypeVal="5", "Service",      LogonTypeVal="7", "Unlock",      LogonTypeVal="8", "NetworkCleartext",      LogonTypeVal="9", "NewCredentials (runas /netonly)",      LogonTypeVal="10", "RemoteInteractive (RDP)",      LogonTypeVal="11", "CachedInteractive",      1=1, LogonTypeVal    )     | table  _time, host, ComputerName, EventCode, Status, Account_Name, Account_Domain, LogonTypeVal, LogonTypeName, Source_Network_Address, Workstation_Name, Failure_Reason, Error_Code     | sort  - _time
```
Dit toont aan dat gverstraeten binnen de seconde toegang heeft verkregen tot de accounts van hdeclercq en ylemmens op de REALVICTIM workstation. 

# Assignment 3: Ticket harvest

## Scenario

## Your task

# Assignment 4: Staying power

## Scenario

## Your task

# Assignment 5: Reaching the crown jewels

## Scenario

## Your task


## Analysis

| Domain | Event ID | Log | Meaning |
|---|---|---|---|
| **Logon / logoff** | `4624` | Security | Successful logon |
| | `4625` | Security | Failed logon |
| | `4634` | Security | Logoff |
| | `4768` | Security | Kerberos ticket (TGT) requested, searched in the course for the account `cybrary` |
| **Account management** | `4720` | Security | User account created |
| | `4722` | Security | User account enabled |
| | `4738` | Security | User account changed |
| | `4740` | Security | User account locked out |
| | `4767` | Security | User account unlocked |
| **Services** | `7045` | System | New service installed |
| | `4697` | Security | Service installed (same event, different log) |
| | `7036` | System | Service started or stopped |
| | `7040` | System | Service start type changed |
| **Scheduled tasks** | `4698` | Security | Scheduled task created (the command is in `<Command>` in the message) |
| **Processes** | `4688` | Security | Process created (`newProcessName`, e.g. `*mspaint*`, `*net.exe*`) |
| **Registry / persistence** | `13` | Sysmon | Registry value set, for example a Run key |
| **System** | `6005` | System | Event Log service started, usually at boot |
| **Processes** | `4688` | Security | Process created (`newProcessName`, e.g. `*mspaint*`, `*net.exe*`) |
| | `1` | Sysmon | Process created (Sysmon; includes hashes, command line and parent process) |

```Splunk
index=* ComputerName=* 
| stats count by ComputerName
```
| ComputerName | Count
|-----------|------:|
| DC01.lab.local | 21680
| DESKTOP-KQNBM96.lab.local | 8543
| realvictim | 1191


```Splunk
index=* RuleName="technique_id=*"
| stats count as Aantal by RuleName
| sort - Aantal
```

| Technique | Name | Description | Hits |
|-----------|------|-------------|-----:|
| T1003 | OS Credential Dumping | Pogingen om inloggegevens of credential-materiaal uit het OS te halen (let op veelvoorkomende false positives zoals monitoring- of debug-tools). | 4498 |
| T1036 | Masquerading | Verbergen van kwaadaardige processen of bestanden door legitieme namen, paden of extensies na te bootsen. | 657 |
| T1574.001 | DLL | Misbruik van DLL-zoekvolgorde (search order hijacking) om eigen code te laten laden voor persistence, privilege escalation of defense evasion. | 191 |
| T1003.004 | LSA Secrets | Uitlezen van gevoelige LSA-geheimen uit het register (`HKLM\SECURITY\Policy\Secrets`), vaak met SYSTEM-rechten. | 157 |
| T1574.010 | Services File Permissions Weakness | Vervangen of aanpassen van service-binaries met zwakke bestandsrechten om code met (vaak SYSTEM-)service-rechten uit te voeren. | 138 |
| T1053 | Scheduled Task/Job | Misbruik van geplande taken of jobs voor eenmalige of herhaalde uitvoering van code (vaak als persistence). | 124 |
| T1059.007 | JavaScript | Uitvoeren van scripts of payloads via JavaScript-engines (zoals `wscript.exe` / `cscript.exe` of browser-/host-contexten). | 76 |
| T1047 | Windows Management Instrumentation | Gebruik van WMI (lokaal of op afstand) om commando's uit te voeren, informatie op te halen of persistence te plaatsen. | 73 |
| T1197 | BITS Jobs | Misbruik van Background Intelligent Transfer Service (BITS) voor het op de achtergrond overzetten of uitvoeren van payloads. | 54 |
| T1059.001 | PowerShell | Uitvoeren van PowerShell-commando's of -scripts; vaak gebruikt voor verkenning, downloaden of in-memory uitvoering. | 52 |
| T1055 | Process Injection | Injecteren van code in een ander lopend proces om detectie te omzeilen en binnen de context van dat proces te draaien. | 28 |
| T1083 | File and Directory Discovery | Opsommen of doorzoeken van mappen en bestanden op een host of netwerkshare naar interessante data of tooling. | 27 |
| T1003.002 | Security Account Manager | Uitlezen van lokale account-hashes uit de SAM-database (en SYSTEM-hive) om wachtwoorden offline te kraken of te hergebruiken. | 20 |
| T1571 | Non-Standard Port | Communicatie over poorten die afwijken van het standaardprotocol om firewalls of eenvoudige poortfilters te omzeilen. | 18 |
| T1546.015 | Component Object Model Hijacking | Kapen van COM-objecten in het register zodat legitieme applicaties onbedoeld een andere CLSID/DLL laden. | 17 |
| T1055.001 | Dynamic-link Library Injection | Specifieke vorm van process injection waarbij een DLL in het geheugenruimte van een ander proces wordt geladen. | 11 |
| T1059.003 | Windows Command Shell | Uitvoeren van commando's via `cmd.exe`, direct of aangeroepen vanuit een ander script of proces. | 11 |
| T1018 | Remote System Discovery | Opzoeken van andere systemen of hosts in het netwerk/domein om potentiële doelen voor lateral movement te vinden. | 10 |
| T1546.011 | Application Shimming | Misbruik van Windows application compatibility shims voor persistence of privilege escalation. | 6 |
| T1547.001 | Registry Run Keys / Startup Folder | Persistence via Run/RunOnce-registersleutels of de Startup-map zodat code automatisch start bij het inloggen. | 5 |
| T1204 | User Execution | Een gebruiker opent of start bewust of misleid een bestand, link of script dat de uitvoering in gang zet. | 4 |
| T1547.010 | Boot or Logon Autostart Execution - Port Monitors | Registreren van een aangepaste port monitor DLL die bij het opstarten van de print spooler met SYSTEM-rechten laadt. | 4 |
| T1053.005 | Scheduled Task | Specifiek aanmaken of gebruiken van Windows Scheduled Tasks (`schtasks` / Task Scheduler) voor uitvoering of persistence. | 2 |
| T1189 | Drive-by Compromise | Toegang via een gecompromitteerde of kwaadaardige website die een gebruiker bezoekt. | 2 |
| T1546.001 | Change Default File Association | Aanpassen van standaard bestandskoppelingen zodat het openen van een bestandstype een ander programma of script start. | 2 |
| T1546.012 | Image File Execution Options Injection | Misbruik van IFEO-registersleutels (zoals debugger-waarden) om bij het starten van een binary een ander proces te triggeren. | 2 |
| T1016 | System Network Configuration Discovery | Opvragen van netwerkinstellingen (IP's, interfaces, routes, DNS, ARP) van het systeem. | 1 |
| T1033 | System Owner/User Discovery | Vaststellen welke gebruiker(s) er actief of ingelogd zijn op de host. | 1 |
| T1210 | Exploitation of Remote Services | Benutten van een kwetsbaarheid in een netwerkservice op een ander systeem zonder authenticatie of interactie van de gebruiker. | 1 |
| T1218 | System Binary Proxy Execution | Uitvoeren van payloads via vertrouwde signed Windows-binaries (LOLBins) om defenses te omzeilen. | 1 |
| T1552.004 | Private Keys | Zoeken of uitlezen van private cryptographic keys (bijv. SSH- of certificaatsleutels) op het systeem. | 1 |
