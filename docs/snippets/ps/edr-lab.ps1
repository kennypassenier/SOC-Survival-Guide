#region edr-agent-config
# EDR Basics: configuratie van de Wazuh-agent openen om Sysmon-logs toe te voegen (PowerShell als administrator)
notepad 'C:\Program Files (x86)\ossec-agent\ossec.conf'
#endregion edr-agent-config

#region edr-agent-restart
# Agent herstarten en controleren of de service draait (de servicenaam is wazuh)
Restart-Service wazuh
Get-Service wazuh
#endregion edr-agent-restart

#region edr-atomic
# Atomic Red Team laden (maakt Invoke-AtomicTest beschikbaar)
Import-Module "C:\AtomicRedTeam\invoke-atomicredteam\Invoke-AtomicRedTeam.psd1" -Force

# Overzicht van alle atomics voor een (sub)techniek
Invoke-AtomicTest T1548.002 -ShowDetailsBrief

# Alle details van een atomic: de commando's en de opruimcommando's
Invoke-AtomicTest T1548.002-3 -ShowDetails

# Controleren of aan de vereisten voldaan is (ontbreekt er iets: -GetPrereqs downloadt het)
Invoke-AtomicTest T1548.002-3 -CheckPrereqs

# De atomic uitvoeren
Invoke-AtomicTest T1548.002-3
#endregion edr-atomic
