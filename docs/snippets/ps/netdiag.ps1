#region netdiag-ps-l2
#region nd-ps-ipconfig
# IP-configuratie per interface: adres, gateway en DNS (vervangt ip -br a en ip route)
Get-NetIPConfiguration
#endregion nd-ps-ipconfig
#region nd-ps-neigh
# ARP- en buurtabel met toestand (Reachable, Stale, Unreachable)
Get-NetNeighbor -AddressFamily IPv4
#endregion nd-ps-neigh
# Routeringstabel, inclusief de default route 0.0.0.0/0
Get-NetRoute -AddressFamily IPv4
# MTU per interface
Get-NetIPInterface -AddressFamily IPv4 | Select-Object InterfaceAlias, NlMtu
# Tellers met fouten en drops per adapter
Get-NetAdapterStatistics
# Luisterende TCP-poorten
Get-NetTCPConnection -State Listen
# Een bestemming testen: poort en route
Test-NetConnection 10.20.0.14 -Port 443 -TraceRoute
#endregion netdiag-ps-l2

#region netdiag-ps-dns
#region nd-ps-dns-query
# DNS-vraag: type, server en alleen een echte DNS-vraag (niet het hosts-bestand)
Resolve-DnsName web.lab.test -Type A -Server 10.97.0.53 -DnsOnly
#endregion nd-ps-dns-query
Resolve-DnsName lab.test -Type MX -DnsOnly
# Omgekeerd opzoeken (PTR)
Resolve-DnsName 10.94.0.80 -DnsOnly
#region nd-ps-dns-cache
# De DNS-cache van de client bekijken en leegmaken
Get-DnsClientCache
Clear-DnsClientCache
#endregion nd-ps-dns-cache
#endregion netdiag-ps-dns

#region netdiag-ps-dhcp
# DHCP-gegevens van de adapters: server, lease begin en einde
Get-CimInstance Win32_NetworkAdapterConfiguration -Filter "DHCPEnabled=True" | Select-Object Description, DHCPServer, DHCPLeaseObtained, DHCPLeaseExpires
# De gebeurtenissen van de DHCP-client
Get-WinEvent -LogName 'Microsoft-Windows-Dhcp-Client/Admin' -MaxEvents 20
# Op een Windows-DHCP-server: wie heeft welk adres?
Get-DhcpServerv4Lease -ScopeId 10.94.0.0
#endregion netdiag-ps-dhcp

#region netdiag-ps-mtu
# MTU testen: -f verbiedt knippen, -l is de datagrootte (1472 + 28 = 1500)
ping -f -l 1472 10.98.3.10
# De MTU van elke interface
Get-NetIPInterface -AddressFamily IPv4 | Select-Object InterfaceAlias, NlMtu
#endregion netdiag-ps-mtu

#region netdiag-ps-capture
# Pakketten vangen zonder extra software: pktmon (Windows 10 1809 en nieuwer)
pktmon filter add -p 53
pktmon start --capture
pktmon stop
# Zet het resultaat om naar een pcap-bestand voor Wireshark
pktmon etl2pcap PktMon.etl
pktmon filter remove
#endregion netdiag-ps-capture

#region netdiag-ps-asn
# Van een IP-adres naar het AS en het prefix: Team Cymru via DNS, met de octetten omgekeerd
$ip = '1.1.1.1'
$omgekeerd = ($ip -split '\.')[3..0] -join '.'
Resolve-DnsName "$omgekeerd.origin.asn.cymru.com" -Type TXT -DnsOnly | Select-Object -ExpandProperty Strings
#endregion netdiag-ps-asn
