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

#region siem-rule
# SIEM Detection and Alerting: root worden en de ingebouwde regel bekijken (regel 92653 = RDP-login)
sudo su -
vi /var/ossec/ruleset/rules/0840-win_event_channel.xml

# In een nieuw tabblad: eigen regels staan in local_rules.xml (nano: Ctrl+O opslaan, Ctrl+X sluiten)
sudo nano /var/ossec/etc/rules/local_rules.xml

# Wazuh-manager herstarten zodat de nieuwe regel actief wordt
sudo systemctl restart wazuh-manager.service

# Scorescript van het lab
cd ~/Desktop
sudo ./lab-flag.sh
#endregion siem-rule

#region edr-wazuh-ip
# EDR Basics: IP-adres van de Wazuh-server opzoeken (alleen de regels met 10.)
ip a | grep 10.
#endregion edr-wazuh-ip

#region dashboards-flag
# SIEM Dashboards: scorescript van het lab, uit te voeren na het opslaan van het rapport als grademe.png
cd ~/Desktop
./lab-flag.sh
#endregion dashboards-flag
