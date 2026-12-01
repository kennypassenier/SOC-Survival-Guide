#region network-extra
#region net-cmd-tracert
:: Toon elke router (hop) op de route naar de bestemming
tracert 8.8.8.8
#endregion net-cmd-tracert

#region net-cmd-netstat
:: -a alle verbindingen en poorten, -n numeriek (geen DNS-opzoeking), -o PID van het proces
netstat -ano
#endregion net-cmd-netstat

:: Maak een inkomende firewallregel; dir = richting, action = allow of block, protocol/localport = verkeer
netsh advfirewall firewall add rule name="Allow SSH" dir=in action=allow protocol=TCP localport=22
#endregion network-extra
