#region ipa-config
# Netwerkconfiguratie: oud (ifconfig) en nieuw (ip a, met /prefix)
ifconfig
ip a
# Routeringstabel met de default gateway
netstat -r
# Statische configuratie op Debian-systemen met ifupdown
cat /etc/network/interfaces
#endregion ipa-config

#region ipa-test
# Eerst de gateway, dan een host in het andere netwerk
ping -c 4 <gateway>
ping -c 4 <ip-ander-netwerk>
#endregion ipa-test

#region ipa-arp
# ARP-cache bekijken, een lokale host pingen, en opnieuw kijken
arp -a
ping -c 4 <ip-lokaal>
arp -a
#endregion ipa-arp

#region ipa-gns3
# GNS3 starten op de achtergrond (&), zodat de terminal vrij blijft
gns3 &
#endregion ipa-gns3
