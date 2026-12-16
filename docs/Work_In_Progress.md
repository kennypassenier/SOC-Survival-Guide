# Work in progress

## Openstaande hoofdstukken

- Web activity logs

## Web activity logs

### Procedure

- Filter op de events pagina op de automatisch gegenereerde eigenschappen die uit de logs komen
- 

### Opmerkingen

Als de index pattern field niet zichtbaar is, dan refreshen we de pagina. 

linux: 10.111.1.211
windows: 10.111.6.17
ip a | grep 10
notepad C:\Windows\System32\drivers\etc\hosts
notepad 'C:\Program Files (x86)\ossec-agent\ossec.conf'
<localfile>
   <location>Microsoft-Windows-Sysmon/Operational</location>
   <log_format>eventchannel</log_format>
 </localfile>
 Restart-Service wazuh
 Get-Service wazuh
 Import-Module "C:\AtomicRedTeam\invoke-atomicredteam\Invoke-AtomicRedTeam.psd1" -Force
 Invoke-AtomicTest T1548.002 -ShowDetailsBrief
 Invoke-AtomicTest T1548.002-3 -ShowDetails
 Invoke-AtomicTest T1548.002-3 -CheckPrereqs
 If the prerequisites were not met, you would need to download the required prerequisites using the -GetPrereqs option.
 Invoke-AtomicTest T1548.002-3 
 Invoke-AtomicTest T1053.005-1


data.win.system.evIntID 7024
data.win.eventdata.param1 Amazon SSM Agent
data.win.system.computer EC2AMAZ-MVQDHPB
data.win.system.message "The Amazon SSM Agent service terminated with the following service-specific error: Incorrect function."


### Benodigdheden voor een goede analyse

- Formuler met alle relevante informatie
- Netwerkdata van alle machines die relevant zijn
- Verbinding tussen agents en SIEM
- Lijst met alle uitgevoerde commando's (misschien ook lijst met gesuggesteerde commando's of handelingen dat we dan kunnen aanklikken om de eerstbenoemde lijst te vullen)
Manier om (vooropgestelde) machines aan te maken, die dan een automatische schermindeling krijgen zodat we het overzicht ten allen tijde behouden op 1 pagina. Met opties om tijdelijk vensters te verplaatsen en/of minimaliseren. 
Met vooropgestelde machines bedoel ik dan bv een Wazuh machine, een Windows machine en een The Hive machine. Die hebben dan telkens andere properties om in te vullen of widgets om in te werken.

### Case 

Notificaties komen van Mario
Het gaat om een windows host
Start 14 januari 2024
Einde 18 januari 2024
Mogelijk verdachte activiteit rond 18u UTC
Type: XRDP verkeer - gefaalde logins - mspaint opent bij opstart systeem

decoder.name = pam
user cybrary

agent.ip 10.91.12.8
service = BannerTime

#### Wazuh machine
- ip: 10.111.5.45

#### Windows machine
- ip: 10.111.5.203
hosts aangepast
ping wazuh
net stop wazuh
net start wazuh

#### The Hive machine
- ip: 10.111.5.126
Eventueel informatie over ticket? 


### Case

- Prioriteit van regel 4726 is van level 9 naar level 8 gegaan
- Event op 1/23/24 om 16:49:42 
- Moet veranderd worden naar level 7
- Test account "Ringo" aanwezig op windows host om te valideren

### Assessment - Log Analysis

#### Knowledge check

1. What is the primary purpose of computer logs?
Storing user credentials
Recording events and activities <-- Correct answer
Generating graphical reports
Managing system resources

2. What is a log record?
A single instance of a log. 
A record of interactions with other programs.
A single event or observed point of data in a log. <-- Correct answer
A specialized element determined by the nature of the recording application.

3. What is the purpose of a log header?
To identify the source of log records. <-- Correct answer
To summarize log records.
To separate log records.
To hold encryption keys.

4. What file extension is commonly associated with modern Windows Event Logs?
.log
.evt
.txt
.evtx <-- Correct answer

5. Which type of log file format includes non-text content and requires a specific program to interpret the data?
CSV
ASCII
Text Logs
Binary Logs <-- Correct answer

6. Which log category typically includes events related to the control of domains and disk configurations in Windows?
Application
Security
Setup
System <-- Correct answer

7. What is the primary purpose of a SIEM system?
To store logs.
To visualize and assess security events. <-- Correct answer 
To directly manage endpoints.
To replace firewalls and routers.

8. How do SIEM solutions typically receive data from systems?
Via direct communication with endpoints. 
Through log aggregators. <-- Correct answer
By connecting to network devices.
Through manual input by analysts.

9. What is the purpose of separators in SIEM query languages?
Labeling data elements
Delineating between field names and search terms <-- Correct answer
Aggregating search terms 
Customizing SIEM dashboards

10. How are boolean operators used in a SIEM query?
To customize SIEM dashboards
To identify SIEM components
To combine multiple fields and values <-- Correct answer
To label data elements

11. Which of the following field:value DQL queries is used to find successful Windows logins with Event ID 4624?
data.win.system.eventID:4624 <-- Correct answer
data.win.eventdata.targetUserName:4624
data.win.system.eventID:SYSTEM
data.win.system.eventID:4625

12. What is the purpose of custom rules in a SIEM?
Analyzing telemetry data
Correlating alerts from multiple sources
Collecting raw log data from built-in rules
Establishing detection logic for specific needs <-- Correct answer

13. Why is a SIEM well-positioned for detecting malicious activity that may not be detected by other security solutions?
It enforces detection logic on network endpoints.
It can aggregate and correlate data from many sources. <-- Correct answer
It directly manages antivirus signature updates.
It controls vendor-specific detection conditions.

14. Which of the following visualizations would be most useful for illustrating the distribution of event categories in a given time frame?
Bar Chart 
Line Chart
Scatter Plot
Pie Chart <-- Correct answer

15. In a SIEM, which of the following visualizations would be most useful for gaining insights into the duration and timeline of security incidents?
Pie Chart
Gantt Chart <-- Correct answer
Scatter Plot
Data Table 

#### Skill check

#### Auth file analyze
Grootte van auth.log en aantal regels

grootte: du -h ./auth.log -> 88K <-- fout! via explorer en properties is het 87 afgeleid van KiB...
regels: cat ./auth.log | wc -l -> 818

What kind of attack is shown in the log file?
Attacking IP?
How many times does IP appear in the log?
Which user account is being attacked?

Type: brute force attack
Aanvallend IP: 10.91.1.96 
How many times does the IP appear in the log? grep -o "10.91.1.96" ./auth.log | wc -l -> 721
Which user account is being attacked? -> root

### SIEM analyze

How many failed logins were there on Jan 24 2024?

Filteren op januari 24 2024 van middernacht tot 23:59
Filter: rule.id: 60122
Resultaat: 15 

Which user accounts were created on Jan 24 2024 in order from first to last?
Filter rule.id = 60109
Resultaat: myadmin, backdoor, itadmin

What is the Wazuh description for the most severe rule on Jan 24 2024?

Administrators group changed

#### Copy paste antwoorden

87, 818
brute force, 10.91.1.96, 721, root
15
myadmin, backdoor, itadmin
Administrators group changed


##### Sidenote

Om de skill te verbeteren kunnen we misschien best specifieren welke acties ik telkens verwacht wanneer de knowledge base wordt geupdatet. Om te beginnen gaat het natuurlijk over dezelfde "vorm" van de inhoud te behouden zoals de andere, bestaande, artikelen. De volgorde van topics bv. 

Dan moet er gekeken worden of het nieuwe content is, of dat het bestaande content kan vervangen of aanvullen. Soms moet hiervoor de bestaande content geanalyseerd worden om te bepalen of een update nodig is. Er zijn dan nog een aantal vaste stappen die we moeten ondernemen. Er is bv een glossary, zijn er nieuwe termen, dan moeten die hieraan toegevoegd worden. Na dat de content is aangemaakt of aangepast, maar voor deze gepubliceerd wordt, moeten we die glossary raadplegen en kijken of er items zijn die daarin voorkomen. Als dat zo is dan moeten die items in de content zelf een hover krijgen met de uitleg uit de glossary.

Als het commando's in CMD, PowerShell of BASH zijn, dan moet er uitgezocht worden of er interessante argumenten of opties zijn, die relevant zijn voor deze knowledge base. Deze moeten dan ook toegevoegd worden, samen met hun uitleg. Ook moeten we ervoor zorgen dat de CMD, Powershell en BASH pagina's altijd geupdatet worden, zodat deze alle commando's bevatten en een compleet naslagwerk vormen. Snippets zelf worden apart opgeslagen en kunnen als referentie ingevoegd worden in andere markdown files zodat we DRY altijd toepassen. 

Voor dat we deze skill effectief gaan aanpassen, wil ik dat je eerst zelf is kijkt wat er eventueel nog gemist is. 

# Local auth in Windows

4624 "An account was successfully logged on": This event is recorded when a successful authentication occurs.
4625 "Logon failure": This event is recorded when a user fails to authenticate.
4634 "An account was logged off": This event is recorded when a user exits an authenticated session.
4647 "User initiated logoff": This event occurs when a user selects the option to sign out of Windows.
4648 "A logon was attempted using explicit credentials": This event is recorded when an authentication action is attempted for one user account by a different user account that is already logged in.

Wazuh 10.111.7.39
Windows 10.111.7.38

data.win.system.eventID:46* searches for most common logon and logoff events in Windows.

Auth event
data.win.eventdata.authenticationPackageName field is NTLM, which tells us this is a local Windows login (no domain).
data.win.eventdata.ipaddress field is the address of the client system
data.win.eventdata.targetUserSid field is the SID of the local user John on the EC2AMAZ-MVQDHPB server.

Logon event
data.win.eventdata.authenticationPackageName field is Negotiate.

Signout event
data.win.system.message field. Note that the message begins with "User Initiated logoff".
When a user signs out, 4647 is logged first, then 4634. If the user disconnects, then only 4634 is logged.

Logoff event

## Domain auth on Windows

data.win.eventdata.targetUserName:*$ 
Event ID 4768 is logged whenever a system requests a Ticket Granting Ticket (TGT)
data.win.system.eventID:4624 and data.win.eventdata.logonProcessName:User32 You should see successful logon events related to users. 
data.win.system.eventID:4625 and data.win.eventdata.logonProcessName:User32 You should see failed logon events related to users. 

0x6  Client not found in Kerberos database (bad username)
0x7  Server not found in Kerberos database
0xC  KDC policy rejects request
0x12 Client's credentials have been revoked
0x17 Password has expired
0x18 Pre-authentication information was invalid (bad password)
0x25 Clock skew too great

data.win.system.eventID:4768 and not data.win.eventdata.targetUserName:*$ and data.win.system.severityValue:AUDIT_SUCCESS
data.win.system.eventID:4768 and not data.win.eventdata.targetUserName:*$ and data.win.system.severityValue:AUDIT_FAILURE
data.win.eventdata.targetUserName:john* and data.win.system.eventID:4* and data.win.systemlcomputer :** helpt om dingen te highlighten

# Wazuh: Windows Authentication Cheat Sheet

Index pattern: `wazuh-alerts-*` (Discover). Query language: DQL.
Always set the time range first. Replace values such as `john` or `Server2`.

## Logons

```text
# All successful logons
data.win.system.eventID:4624

# All failed logons
data.win.system.eventID:4625

# User logons through the Windows logon UI (console, RDP)
data.win.system.eventID:4624 and data.win.eventdata.logonProcessName:User32

# Failed user logons through the Windows logon UI
data.win.system.eventID:4625 and data.win.eventdata.logonProcessName:User32

# Computer (machine) account logons: names end in "$"
data.win.system.eventID:4624 and data.win.eventdata.targetUserName:*$

# User logons only (exclude machine accounts)
data.win.system.eventID:4624 and not data.win.eventdata.targetUserName:*$
```

## RDP

```text
# Successful RDP logons
data.win.system.eventID:4624 and data.win.eventdata.logonType:10

# All RDP logon attempts by one user (success and failure)
data.win.eventdata.targetUserName:john* and data.win.eventdata.logonType:10

# RDP session reconnected (4778) or disconnected (4779)
# These events use accountName, not targetUserName
data.win.system.eventID:(4778 or 4779) and data.win.eventdata.accountName:john*
```

With Network Level Authentication, failed RDP attempts are often logged as logon type 3.

## Logoffs

```text
# User initiated logoff (the user actually signed out)
data.win.system.eventID:4647 and data.win.eventdata.targetUserName:john*

# Logon session destroyed (can be much later than 4647)
data.win.system.eventID:4634 and data.win.eventdata.targetUserName:john*

# Real server logoffs, without Domain Controller noise
data.win.eventdata.targetUserName:john* and data.win.system.eventID:(4634 or 4647) and not data.win.system.computer:DC*

# Pair a logon with its logoff using the Logon ID
data.win.eventdata.targetLogonId:0x11da5d and data.win.system.eventID:**
```

Logon IDs are only unique per computer, between reboots.

## Kerberos (on the Domain Controller)

```text
# TGT requests by users
data.win.system.eventID:4768 and not data.win.eventdata.targetUserName:*$

# TGT requests by computers
data.win.system.eventID:4768 and data.win.eventdata.targetUserName:*$

# Successful TGT requests
data.win.system.eventID:4768 and data.win.system.severityValue:AUDIT_SUCCESS

# Failed TGT requests
data.win.system.eventID:4768 and data.win.system.severityValue:AUDIT_FAILURE

# Kerberos pre-authentication failures (often a bad password)
data.win.system.eventID:4771
```

## Build a user timeline

```text
# Highlights user, event ID and computer in the Data Table
data.win.eventdata.targetUserName:john* and data.win.system.eventID:** and data.win.system.computer:**

# Authentication events only (all IDs starting with 4)
data.win.eventdata.targetUserName:john* and data.win.system.eventID:4* and data.win.system.computer:**
```

Read the table from bottom (oldest) to top (newest).

## Search syntax

| Syntax | Meaning |
|---|---|
| `john*` | Matches `john` and `john@domain.local` |
| `field:*` | Field exists (normally no highlighting) |
| `field:**` | Any value, and highlights the field |
| `field:(A or B)` | Either value |
| `not field:value` | Exclude |

Wildcard searches can be case-sensitive: `John*` may return nothing where `john*` works.

## Event IDs

| ID | Meaning |
|---|---|
| 4624 | Successful logon |
| 4625 | Failed logon |
| 4634 | Logon session destroyed |
| 4647 | User initiated logoff |
| 4648 | Logon with explicit credentials |
| 4672 | Special privileges assigned to new logon |
| 4720 | User account created |
| 4725 | User account disabled |
| 4740 | User account locked out |
| 4768 | Kerberos TGT requested |
| 4769 | Kerberos service ticket requested |
| 4771 | Kerberos pre-authentication failed |
| 4776 | NTLM credential validation |
| 4778 | Session reconnected |
| 4779 | Session disconnected |

## Logon types

| Type | Meaning |
|---|---|
| 2 | Interactive (console) |
| 3 | Network (shares, remote access) |
| 4 | Batch (scheduled task) |
| 5 | Service |
| 7 | Unlock |
| 8 | Network cleartext |
| 9 | New credentials (`runas /netonly`) |
| 10 | Remote interactive (RDP) |
| 11 | Cached interactive |

## Failure codes

### 4625 Sub Status (`data.win.eventdata.subStatus`)

| Code | Reason |
|---|---|
| 0xC0000064 | User does not exist |
| 0xC000006A | Wrong password |
| 0xC0000071 | Password expired |
| 0xC0000072 | Account disabled |
| 0xC000015B | Logon type not granted |
| 0xC0000234 | Account locked out |
| 0xC0000418 | NTLM blocked |

### Kerberos result codes (`data.win.eventdata.status`)

| Code | Reason |
|---|---|
| 0x0 | Success |
| 0x6 | Username not found |
| 0xC | KDC policy rejects request |
| 0x12 | Account disabled, expired or locked out |
| 0x17 | Password expired |
| 0x18 | Pre-authentication failed (bad password) |
| 0x25 | Clock skew too great |

## Useful fields

| Field | Content |
|---|---|
| `data.win.eventdata.targetUserName` | Account involved |
| `data.win.eventdata.targetLogonId` | Session ID |
| `data.win.eventdata.logonType` | Logon type |
| `data.win.eventdata.ipAddress` | Source IP |
| `data.win.eventdata.workstationName` | Workstation name |
| `data.win.system.computer` | Host that logged the event |
| `data.win.system.severityValue` | `AUDIT_SUCCESS` or `AUDIT_FAILURE` |
| `data.win.system.message` | Full details, including failure reason |

## Tips

- Expand a document, hover over a field and use **Filter for** or **Filter out**.
- Clear old filters before starting a new search.
- Use the **Time** column for timestamps; `systemTime` can differ slightly.
- No results? Check the time range, spelling, capitals and leftover filters.

## Process profiles in courage exercise

around 18:19 on 16 januari 2024

## Certificate of Authenticity exercise

### Details

Weird email
feb 6 2024 18:30-18:40
"no interaction with email"

#### Test details

1. What does TLS encryption primarily render unreadable to network monitoring solutions?
IP addresses
Application layer payload <>
Transport layer headers 
Network interface information
Application layer payload

2. Which of the following is NOT available for inspection and detection in network monitoring?
Binary data <>
Application protocol wrappers &lt;potentially corrected&gt; 
Network protocol structure
User-transferred content

3. What distinguishes normal activity from potentially malicious activity at the Application Layer?
Uniformity of packet sizes
Frequency of packet retransmissions
Compliance with protocol standards and expected behavior &lt;corrected&gt;
Volume of network traffic <>

4. What is the primary factor affecting network monitoring for high-speed and high-bandwidth links?
Protocol comprehension
Packet data access
Link speed and throughput capacity
Monitoring location <>

5. What term is often used interchangeably with “observable"?
TTP 
IoC <>
Threat Vector
Vulnerability

6. What is the primary purpose of de-fanging observables?
To enhance the visibility of observables in network traffic.
To standardize reporting.
To prevent accidental interaction with potentially harmful infrastructure. <>
To ensure data integrity.

7. What does the term "adjudication" refer to?
The process of transforming raw data into threat intelligence reports.
Making a formal judgment about an observable. <>
Analyzing network traffic patterns to identify anomalies.
Monitoring and managing security incidents in real-time.

8. What is one notable difference between domain names and IP addresses as observables? <>
IP addresses can be more easily associated with specific malware campaigns.
Domain names cannot be de-fanged.
IP addresses can point to multiple domain names.
Domain names are more commonly used for network adjudication.

9. What is the purpose of breaking TLS connections at the web proxy in cybersecurity monitoring?
To improve network latency
To simplify network architecture
To increase encryption strength
To decrypt HTTPS traffic for inspection <>

10. Which of the following sources of web activity telemetry would be the best choice for examining outbound connections to the target IP address or domain on port 80 (HTTP) or 443 (HTTPS)?
Web Proxy Logs <>
DNS Logs
Firewall Logs
EDR Logs

11. Which of the following sources of web activity telemetry would be the best choice for analyzing network communication events on the client system for connections to the desired destination?
Web Proxy Logs
DNS Logs
Firewall Logs &lt;corrected&gt;
EDR Logs <>

12. What is the purpose of SPF and DKIM in email security?
To encrypt email attachments
To verify the authenticity of the sender's domain <>
To prevent users from opening suspicious emails
To manage email routingng embedded malware. 
A configuration file containing routing information.

13. Which of the following correctly describes the structure of a URL?
Protocol, Path, Top-Level Domain, Second-Level Domain, Subdomain, Query Parameters
Top-Level Domain, Second-Level Domain, Subdomain, Protocol, Query Parameters, Path
Subdomain, Second-Level Domain, Top-Level Domain, Query Parameters, Path, Protocol
Protocol, Subdomain, Second-Level Domain, Top-Level Domain, Path, Query Parameters <>

14. Which of the following correctly describes a carrier file?
Software that takes advantage of a vulnerability in a system.
An email that includes a malicious attachment.
An otherwise legitimate document containi

15. Which of the following is a common indication of a phishing email?
Discrepancy between From and Reply-To headers. <>
Discrepancy between Content-Type and Message-ID headers.
Discrepancy between Return-Path and Received headers.
Discrepancy between Date and Received headers.

#### Practical Exercises

##### Case 3

Observable associated with AS 8455:
- 178.237.33.50

According to VirusTotal, what is the most malicious domain that RF083209.xls contacts?
- dermolik.duckdns.org

 In TheHive, open Case #2. If clicked, where does the malicious link send the victim? (Hint: domain name only).
 - jobswipe.app.link

How many web requests were made through the squid proxy?
decoder.name = squid-accesslog + data.url exists
- 58

How many DNS requests were made?
- ?

###### All answers

178.237.33.50
dermolik.duckdns.org
jobswipe.app.link
58
?

### Execution in Windows (Host based monitoring)

Wazuh machine: 10.111.7.169

Filter op mspaint process: data.win.system.eventID:4688 and data.win.eventdata.newProcessName: *mspaint*

Service manager: services.msc

New task id within security event logs: data.win.system.eventID:4688 and data.win.eventdata.newProcessName: *taskmgr*

reg add HKLM\Software\Microsoft\Windows\CurrentVersion\Run /v TestRegRun /d "C:\Windows\System32\notepad.exe"
sc create NewService binPath="C:\windows\system32\notepad.exe" start=auto
sc query NewService
schtasks /create /tn "MyTestTask" /tr "C:\windows\system32\notepad.exe" /sc daily
schtasks /query /tn "MyTestTask"

Event ID 13 indicates a registry value was added or modified. Created by Sysmon monitoring service.
- data.win.eventdata.image which program created the registry entry
- data.win.eventdata.user is the user who created or modified the registry entry
- data.win.eventdata.targetObject is the registry key that was added or modified
- data.win.eventdata.details contains additional details about the registry change

Event ID 7045 indicates a new service was installed. Created by Sysmon monitoring service.
- data.win.eventdata.imagePath is the path to the executable of the newly installed service
- data.win.eventdata.serviceName is the name of the newly installed service
- data.win.eventdata.accountName is the account under which the service runs
- data.win.eventdata.startType is the start type of the newly installed service

Event ID 4698 indicates a new scheduled task was created. Created by Sysmon monitoring service.
- data.win.eventdata.imagePath is the path to the executable of the scheduled task
- data.win.eventdata.subjectUserName is the user who created the scheduled task
- data.win.system.message is the message associated with the scheduled task creation event

The actual program being executed as part of a task does not show as a separate field in event ID 4698. 
If you want to find this, you have to expand the content of data.win.system.message and skim through the XML to 
look for the full path withing the `<Command></Command>` tags.


#### Certificate of Authority exercise

##### SIEM 
RDP logons and failed logons since januari 22 2024 upto januari 24 2024

#### Host Based Detection Knowledge Check

1. In the context of host-based detection, visibility refers to:
Applying detection logic to target data.
The ability to read static content and intercept activity on a host. <>
Configuring a host to create its own telemetry.
Installing an agent on a host.

2. Which of the following is NOT a content access technique?
Scanning
Event Auditing <>
Hooking
Monitoring  

3. Which of the following is common format for detection rules?
Python
YAML <>
Yara
XML

4. Which of following is a commercial EDR solution?
Nexpose
Splunk <>
Wazuh
Carbon Black

5. EDR solutions are primarily designed to:
Detect insider threats.
Monitor endpoint activity. <>
Aggregate security data.
Manage compliance requirements.

6. A library is best defined as:
A file that contains machine code for the computer.
A software program designed to perform a specific task or set of tasks.
The execution of a particular instance of an application.
Files containing executable code that includes capabilities that may be leveraged by other executables. <>

7. Which of the following accurately describes a simplified lifecycle of execution in Windows?
Loader Operation, Memory Allocation, Linking Libraries, Process Creation, Execution, Interaction with OS Services, Termination <>
Process Creation, Loader Operation, Linking Libraries, Memory Allocation, Execution, Interaction with OS Services, Termination
Memory Allocation, Interaction with OS Services, Process Creation, Loader Operation, Linking Libraries, Execution, Termination
Memory Allocation, Loader Operation, Process Creation, Linking Libraries, Interaction with OS Services, Execution, Termination

8. Which of the following is NOT an element found in Windows process creation telemetry?
Path <>
Process ID
Parent
Child

9. Which of the following is a type of persistence in Windows?
Protocol Tunneling
Registry Run Keys <>
Forced Authentication
File Permissions Modification

10. Which of the following is not a startup type for Windows services?
Scheduled <>
Automatic
Manual
Disabled

11. When locally authenticating to a Windows system, users will be validated against:
The SAM database <>
Active Directory Domain Services
The etc file
HKEY_USERS

12. The Windows Event ID 4625 refers to which type of authentication activity?
An account was successfully logged on.
Logon failure. <>
An account was logged off.
User initiated logoff.

13. A user has previously logged on to a Windows domain account, and is now attempting to access a file server within the domain. What type of ticket are they requesting?
A ticket granting ticket <>
A domain ticket
A service ticket
An authorization ticket

14. What is the default authentication mechanism for Active Directory?
SAML
LDAP
Shibboleth
Keberos <>

15. True or false: In a domain, logon events and authentication events both occur on the Domain Controller.
TRUE
FALSE <>

##### Skill Check

data.win.system.eventID:4625 
1) administrator
2) 21:25:21

data.win.system.eventID:4768 and data.win.eventdata.targetUsername:cybrary
3) 21:34:23
data.win.system.eventID:7045
4) HelperService
data.win.eventdata.newProcessName: *net.exe*
5) cmd.exe


1) administrator
2) 21:25:21
3) 21:34:23
4) HelperService
5) cmd.exe

### Splunk credentials
username: admin
password: L5yxjsRAbOpsE

### Opdracht

Traceroute naar asiatische website en leg de verschillende hops uit

### Uit kunnen leggen

#### uitleggen wie AS-nummers en adresblokken uitgeeft (IANA, RIR, LIR) en waarom AS 65000 tot en met 65002 uit het lab niet op het internet horen te verschijnen;

IANA geeft AS-nummers en adresblokken uit aan een RIR en die geven ze verder door aan een LIR.
IANA: Internet Assigned Numbers Authority.
RIR: Regional Internet Registry.
LIR: Local Internet Registry 
65000 tot en met 65002 zijn gereserveerd voor privégebruik.

#### transit, peering en een IXP uit elkaar houden;

Transit is verkeer dat voor een klant via een provider het internet bereikt.
Peering is verkeer dat twee netwerken met mekaar uitwisselen voor elkaars klanten. Hun routes worden niet gedeeld met andere netwerken.
IXP of Internet Exchange Point is een aansluitpunt voor verschillende netwerken om via één kabel te verbinden met andere peers.

#### vanaf de netlab-VM opzoeken welk AS een publiek adres aankondigt;

dig +short TXT IP_ADDRESS.origin.asn.cymru.com geeft het AS-nummer, prefix, land, RIR en datum van aankondiging. Het IP moet je wel reversen om het juiste resultaat te krijgen hier. 1.2.3.4 wordt dan 4.3.2.1.origin.asn.cymru.com

dig +short TXT ASNNUMMER.asn.cymru.com geeft de details van het opgegeven AS-nummer.

#### een AS_PATH naar een publiek prefix lezen en vergelijken met A6;

Vanuit een bepaald netwerk zie je via de looking glass van RIPE de AS_PATH naar een publiek prefix.
Van links naar rechts lees je de opeenvolgende AS-nummers die het verkeer passeert om het publiek prefix te bereiken. Het laatste AS-nummer is het AS dat het publiek prefix aankondigt.

#### in één zin zeggen wat RPKI en een route leak zijn, en waarom het lab geen BGP met DigitalOcean heeft.

BGP: Border Gateway Protocol.
RPKI: Resource Public Key Infrastructure.
RPKI zorgt ervoor dat een AS alleen de prefixen kan aankondigen waar het voor geautoriseerd is zodat routers die kunnen verifiëren of het origin-AS klopt.
Een route leak gebeurt als een BGP-route wordt doorgegeven aan een AS dat er eigenlijk geen recht op heeft.
 
Verkeer tussen het lab en de DigitalOcean droplet verliep via een WireGuard-tunnel. DigitalOcean heeft op zich zelf niets te maken met die verbinding. BGP loopt dan enkel tussen de machine van het lab en de machine van de droplet.

### Traceroute naar een asiatische website

We kijken de route naar www.yahoo.co.jp na.
  
1) Het IP van www.yahoo.co.jp opzoeken
   ```
   dig +short www.yahoo.co.jp
   ```
   We krijgen vier IP's terug. We kiezen voor het gemak het eerste IP-adres. 124.83.190.252

2) Traceroute uitvoeren naar het gekozen IP-adres
   ```
   traceroute -A 124.83.190.252
   ```
traceroute -A 124.83.190.252
traceroute to 124.83.190.252 (124.83.190.252), 30 hops max, 60 byte packets
 1  192.168.10.1 (192.168.10.1) [*]  0.286 ms  0.270 ms  0.261 ms
 2  192.168.1.1 (192.168.1.1) [*]  0.485 ms  0.474 ms  449.801 ms
 3  * * 192.168.0.254 (192.168.0.254) [*]  2.079 ms
 4  80.58-181-213.adsl-static.isp.belgacom.be (213.181.58.80) [AS5432]  3.034 ms  3.023 ms  2.995 ms
 5  * * *
 6  * * ae-28-1000.idrstr2.isp.proximus.be (91.183.245.174) [AS5432]  3.382 ms
 7  * * *
 8  * * *
 9  * * *
10  ldn001bb10.iij.net (195.66.225.237) [AS0]  12.736 ms *  14.007 ms
11  lax002bb00.IIJ.Net (58.138.83.186) [AS2497]  153.628 ms ldn001bb10.iij.net (195.66.225.237) [AS0]  13.984 ms  13.974 ms
12  osk004bb01.IIJ.Net (58.138.88.117) [AS2497]  264.207 ms  258.961 ms lax002bb00.IIJ.Net (58.138.83.186) [AS2497]  154.323 ms
13  osk011bb01.IIJ.Net (58.138.84.173) [AS2497]  300.482 ms  300.469 ms osk004ip56.IIJ.Net (58.138.106.154) [AS2497]  257.167 ms
14  osk004ip56.IIJ.Net (58.138.81.66) [AS2497]  263.122 ms osk004ip57.IIJ.Net (58.138.81.74) [AS2497]  266.761 ms osk004ip56.IIJ.Net (58.138.106.186) [AS2497]  254.394 ms
15  210.138.106.238 (210.138.106.238) [AS2497]  251.098 ms * *
16  * * *
17  * * *
18  * * *
19  * * *
20  * * *
21  * * *
22  * * *
23  * * *
24  * * *
25  * * *
26  * * *
27  * * *
28  * * *
29  * * *
30  * * *

3) dig +short TXT 

dig +short TXT 80.58.181.213.origin.asn.cymru.com
dig +short TXT 174.245.183.91.origin.asn.cymru.com
dig +short TXT 237.225.66.195.origin.asn.cymru.com
dig +short TXT 186.83.138.58.origin.asn.cymru.com
dig +short TXT 117.88.138.58.origin.asn.cymru.com
dig +short TXT 238.106.138.210.origin.asn.cymru.com

Met als uitvoer:

"5432 | 213.181.32.0/19 | BE | ripencc | 2001-01-19"
"5432 | 91.183.0.0/16 | BE | ripencc | 2006-09-04"
"5432 | 91.180.0.0/14 | BE | ripencc | 2006-09-04"
"2497 | 58.138.0.0/17 | JP | apnic | 2005-05-24"
"2497 | 58.138.0.0/17 | JP | apnic | 2005-05-24"
"2497 | 210.138.0.0/16 | JP | apnic | 1996-10-14"

4) De naam van de AS'en

dig +short TXT AS5432.asn.cymru.com
dig +short TXT AS2497.asn.cymru.com

AS5432: Belgacom / Proximus (BE)
AS2497: IIJ Internet Initiative Japan

# NAT

## Skills check

- [] laten zien dat een host zonder route terug het antwoord op een doorgestuurd pakket verliest, en dat masquerade dat oplost.
- [] een NAT-tabel met een postrouting- en een prerouting-keten schrijven (masquerade en dnat to);
- [] in /proc/net/nf_conntrack lezen welke vertaling de kernel onthoudt, en waarom het antwoord geen eigen regel nodig heeft;
- [] uitleggen waarom de NAT-regel één pakket per stroom telt;
- [] een forward-filter met policy drop zo schrijven dat NAT blijft werken, en het verschil tussen ct state en ct status uitleggen;
- [] (verdieping) uitleggen waarom DNAT op verkeer van de router zelf en op verkeer van binnen een extra regel vraagt.



