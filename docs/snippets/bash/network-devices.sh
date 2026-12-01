#region ndev-host
# Netwerkconfiguratie van een host: bestand, interfaces en routes
cat /etc/network/interfaces
ifconfig
ip a
# -n: toon adressen als cijfers; 0.0.0.0 is de default route ("al de rest")
netstat -rn
#endregion ndev-host

#region ndev-test
# Van binnen naar buiten testen: router, firewall LAN, webserver buiten
ping -c 4 10.10.10.1
ping -c 4 192.168.1.1
ping -c 4 <ip-webserver>
#endregion ndev-test
