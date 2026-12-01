#region netdiag-l2
# Compact overzicht van interfaces: status en adressen
ip -br a
ip -br link
#region nd-neigh
# ARP- en buurtabel: IP, MAC en toestand (REACHABLE, STALE, FAILED)
ip neigh show
#endregion nd-neigh
# MAC-adrestabel van een bridge (een switch): MAC, poort en vlan
bridge fdb show br br0
# Poortstatus van een bridge, inclusief spanning tree (forwarding, blocking)
bridge link
# VLAN's per poort
bridge vlan show
#region nd-route-get
# Welke route en welk bronadres kiest de kernel voor een bestemming?
ip route get 10.20.0.14
#endregion nd-route-get
#region nd-link-stats
# Fouten en drops per interface
ip -s link show eth0
#endregion nd-link-stats
# Routewijzigingen live volgen (Ctrl-C stopt)
ip monitor route
#region nd-listen
# Luistert er een dienst op de poort, en op welk adres?
ss -tlnp
#endregion nd-listen
#endregion netdiag-l2

#region netdiag-capture
#region nd-capture-live
# Live meekijken: -nn zonder namen, -e met MAC-adressen, -i de interface
sudo tcpdump -nn -e -i eth0
# Bewaar een capture in een bestand om hem later te analyseren (-w)
sudo tcpdump -nn -i eth0 -w capture.pcap
#endregion nd-capture-live
# Alleen DHCP, ARP of DNS (capture filter, BPF)
#region nd-capture-dhcp
sudo tcpdump -nn -i eth0 'udp port 67 or udp port 68'
#endregion nd-capture-dhcp
#region nd-capture-arp
sudo tcpdump -nn -i eth0 arp
#endregion nd-capture-arp
sudo tcpdump -nn -i eth0 'udp port 53'
# Een bestand teruglezen: één regel per pakket, daarna met alle velden (-v) en de bytes (-X)
tcpdump -nn -r capture.pcap
tcpdump -nn -v -r capture.pcap udp
tcpdump -nn -X -r capture.pcap -c 1
# TShark: een displayfilter (-Y) en alleen de velden die je wilt (-T fields -e)
#region nd-capture-dns
tshark -r capture.pcap -Y 'dns'
#endregion nd-capture-dns
#region nd-capture-syn
tshark -r capture.pcap -Y 'tcp.flags.syn == 1 && tcp.flags.ack == 0' -T fields -e frame.time_relative -e ip.src -e tcp.dstport
#endregion nd-capture-syn
#region nd-capture-conv
# Gesprekken samengevat: wie praat met wie, hoeveel en hoe lang
tshark -r capture.pcap -q -z conv,tcp
#endregion nd-capture-conv
# Een veldnaam opzoeken
tshark -G fields | grep -i bgp | head
#endregion netdiag-capture

#region netdiag-dhcp
#region nd-dhcp-addr
# Het adres is dynamisch als er "dynamic" en "valid_lft" staan: dat is de lease
ip -4 addr show dev eth0
# Routes uit DHCP hebben "proto dhcp"
ip -4 route
#endregion nd-dhcp-addr
# Wat schreef de DHCP-client in het log? (dhcpcd op Debian 13)
sudo journalctl -b -t dhcpcd --no-pager | tail -n 20
# De lease als variabelen, alleen lezen: verandert niets (-U)
sudo dhcpcd -4 -U eth0
# DHCP-verkeer met alle opties: Discover, Offer, Request, ACK
sudo tcpdump -nn -v -i eth0 'udp port 67 or udp port 68'
#endregion netdiag-dhcp

#region netdiag-dns
#region nd-dns-query
# Volledig antwoord: status, vraag, antwoord, server en looptijd
dig web.lab.test
# Een vraag aan een specifieke DNS-server
dig @10.97.0.53 web.lab.test
#endregion nd-dns-query
#region nd-dns-short
# Alleen het antwoord
dig +short web.lab.test
#endregion nd-dns-short
# Andere recordtypen
dig web.lab.test AAAA
dig lab.test MX
dig lab.test TXT
dig lab.test NS
# Omgekeerd opzoeken: van adres naar naam (PTR)
dig -x 10.94.0.80
# Korter wachten bij een storing: 2 seconden, 2 pogingen (standaard 5 seconden, 3 keer)
dig @10.97.0.53 web.lab.test +time=2 +tries=2
# Het hele pad van de root naar het antwoord
dig +trace example.com
# De DNS-instellingen van de host (systemd-resolved)
resolvectl status
#endregion netdiag-dns

#region netdiag-mtu
# Past 1500 bytes? -M do verbiedt knippen (DF), 1472 data + 28 kop = 1500 op de lijn
ping -c 1 -M do -s 1472 10.98.3.10
# Waar wordt het pad smaller? Toont de MTU per hop
tracepath -n 10.98.3.10
# De geleerde pad-MTU staat in de route-cache: zoek "mtu" achter "cache expires"
ip route get 10.98.3.10
# Een firewallregel die ICMP wegvangt, met een teller (de oorzaak van een MTU black hole)
sudo nft list ruleset
#endregion netdiag-mtu

#region netdiag-perf
#region nd-mtr
# Pad en verlies per hop: -n zonder namen, -r rapport, -c aantal rondes
mtr -n -r -c 10 10.99.0.2
#endregion nd-mtr
# Doorvoer meten: eerst een server, dan de client
iperf3 -s
iperf3 -c 10.99.0.2 -t 5
#endregion netdiag-perf

#region netdiag-nft
#region nd-nft-list
# Alle firewallregels met tellers
sudo nft list ruleset
#endregion nd-nft-list
# Een tabel, een keten en een regel die DNS wegvangt, met een teller
sudo nft add table ip lab-filter
sudo nft 'add chain ip lab-filter input { type filter hook input priority filter; policy accept; }'
sudo nft add rule ip lab-filter input udp dport 53 counter drop
# De teller loopt op zolang er pakketten worden weggegooid
sudo nft list table ip lab-filter
# Opruimen
sudo nft delete table ip lab-filter
#endregion netdiag-nft

#region netdiag-tunnels
#region nd-tunnel-status
# WireGuard: peer, endpoint, AllowedIPs, laatste handshake en verkeer
sudo wg show
# IPsec (strongSwan): de IKE SA en de CHILD SA met hun SPI's
sudo swanctl --list-sas
#endregion nd-tunnel-status
#region nd-xfrm
# De kernel-kant van IPsec: SA's en policies
sudo ip xfrm state
sudo ip xfrm policy
#endregion nd-xfrm
#region nd-tunnel-ports
# Welke tunnelpoorten luisteren? 51820 WireGuard, 500 en 4500 IKE, 4789 VXLAN
ss -ulpn | grep -E '51820|:500|4500|4789'
#endregion nd-tunnel-ports
#endregion netdiag-tunnels

#region netdiag-frr
# FRR: routes, OSPF-buren, BGP-sessies en VRRP-toestand
sudo vtysh -c 'show ip route'
sudo vtysh -c 'show ip ospf neighbor'
sudo vtysh -c 'show bgp summary'
sudo vtysh -c 'show bgp ipv4 unicast'
sudo vtysh -c 'show vrrp'
#endregion netdiag-frr

#region netdiag-asn
# Van een IP-adres naar het AS en het prefix: Team Cymru via DNS, met de octetten omgekeerd
dig +short TXT 1.1.1.1.origin.asn.cymru.com
# De naam en het land van een AS
dig +short TXT AS13335.asn.cymru.com
#endregion netdiag-asn
