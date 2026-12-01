#region ticket-browser
# Firefox op de achtergrond starten als de snelkoppeling niet werkt
firefox &
#endregion ticket-browser

#region siem-attack
# SIEM Basics: gesimuleerde SSH-bruteforce op de labserver (duurt tot 5 minuten, eindigt met READY)
./attack.sh
#endregion siem-attack

#region wel-wazuh-ip
# Windows Event Logs: IP-adres van de Wazuh-server opzoeken (voor het hosts-bestand op Windows)
ip a
#endregion wel-wazuh-ip

#region siem-search-rdp
# SIEM Search Expressions: RDP-client Remmina op de achtergrond starten om een login te genereren
remmina &
#endregion siem-search-rdp
