#region netdiag-cmd-l2
#region nd-cmd-ipconfig
:: Alle adapters met adres, gateway, DNS en DHCP-gegevens
ipconfig /all
#endregion nd-cmd-ipconfig

:: ARP-tabel tonen en een regel verwijderen
#region nd-cmd-arp
arp -a
#endregion nd-cmd-arp
arp -d 10.20.0.14

:: Routeringstabel
route print

:: MTU per interface
netsh interface ipv4 show subinterfaces
#endregion netdiag-cmd-l2

#region netdiag-cmd-dns
#region nd-cmd-dns-query
:: Een DNS-vraag: type en server
nslookup -type=A web.lab.test 10.97.0.53
#endregion nd-cmd-dns-query
nslookup -type=MX lab.test 10.97.0.53

:: Omgekeerd opzoeken (PTR)
nslookup 10.94.0.80

#region nd-cmd-dns-cache
:: De DNS-cache van de client tonen en leegmaken
ipconfig /displaydns
ipconfig /flushdns
#endregion nd-cmd-dns-cache
#endregion netdiag-cmd-dns

#region netdiag-cmd-dhcp
:: Het DHCP-adres teruggeven en opnieuw aanvragen
ipconfig /release
ipconfig /renew

:: Welke DHCP-server en wanneer verloopt de lease?
ipconfig /all | findstr /i "DHCP"
#endregion netdiag-cmd-dhcp

#region netdiag-cmd-mtu
:: MTU testen: -f verbiedt knippen, -l is de datagrootte (1472 + 28 = 1500)
ping -f -l 1472 10.98.3.10

:: Het pad en het verlies per hop
pathping -n 10.98.3.10
#endregion netdiag-cmd-mtu

#region netdiag-cmd-capture
:: Pakketten vangen met de ingebouwde tracer; stoppen schrijft een .etl-bestand
netsh trace start capture=yes tracefile=%TEMP%\capture.etl maxsize=256
netsh trace stop
#endregion netdiag-cmd-capture

#region netdiag-cmd-asn
:: Van een IP-adres naar het AS en het prefix: Team Cymru via DNS, met de octetten omgekeerd
nslookup -type=TXT 1.1.1.1.origin.asn.cymru.com
#endregion netdiag-cmd-asn
