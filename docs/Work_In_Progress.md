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