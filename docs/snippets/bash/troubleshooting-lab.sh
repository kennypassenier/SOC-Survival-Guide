#region ts-dns-client
# Deel 1 (Linux-A): IP-adres en gateway controleren
ip a
netstat -r

# Gateway, internet op IP, internet op naam
ping -c 4 192.168.1.1
ping -c 4 8.8.8.8
ping -c 4 google.com

# Staat er een DNS-server in de interfaceconfig (Alpine) of in resolv.conf?
cat /etc/network/interfaces
cat /etc/resolv.conf

# Interne DNS-server instellen (> overschrijft) en opnieuw testen
echo "nameserver 192.168.1.5" > /etc/resolv.conf
cat /etc/resolv.conf
ping -c 4 google.com

# Samba-client installeren (apk = pakketbeheer van Alpine) en controleren
apk add samba-client
smbclient --version
#endregion ts-dns-client

#region ts-dhcp
# Deel 2 (Linux-B): opnieuw een DHCP-lease aanvragen (Ctrl+C om te stoppen)
udhcpc

# Na het inschakelen van de DHCP-server op pfSense: controleren en testen
ip a
netstat -r
cat /etc/resolv.conf
ping -c 4 google.com
#endregion ts-dhcp

#region ts-names
# Deel 3 (Linux-A): shares opvragen faalt, dus naamresolutie testen
smbclient -L FILESERVER -U @@user@@
ping -c 4 FILESERVER

# Na het toevoegen van het A-record op de DNS-server
ping -c 4 FILESERVER.office.example

# Zoekdomein toevoegen (>> voegt toe) zodat de korte naam werkt
echo "search office.example" >> /etc/resolv.conf
cat /etc/resolv.conf
ping -c 4 FILESERVER
smbclient -L FILESERVER -U @@user@@

# Deel 4 (Linux-B): naam lokaal vastleggen in /etc/hosts in plaats van DNS over de VPN
ping -c 4 FILESERVER
echo "192.168.1.20 FILESERVER" >> /etc/hosts
cat /etc/hosts
ping -c 4 FILESERVER
#endregion ts-names
