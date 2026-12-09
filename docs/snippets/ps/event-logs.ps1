#region wel-lab
#region wazuh-hosts-file
# Hosts-bestand openen om het IP van de Wazuh-server in te vullen (PowerShell als administrator)
notepad C:\Windows\System32\drivers\etc\hosts

# Bereikbaarheid op naam testen
ping wazuh
#endregion wazuh-hosts-file

#region wazuh-agent-restart
# Wazuh-agent herstarten zodat hij opnieuw verbindt
net stop wazuh
net start wazuh
#endregion wazuh-agent-restart
#endregion wel-lab

#region siem-search-windows
# SIEM Search Expressions: IP-adres van de Windows-server opzoeken voor de RDP-login
ipconfig
#endregion siem-search-windows
