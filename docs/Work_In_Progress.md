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


