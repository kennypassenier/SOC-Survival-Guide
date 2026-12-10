# Networking

Netwerkkennis is de basis van elke analyse: je kunt alleen afwijkend verkeer herkennen als je weet hoe normaal verkeer eruitziet.

## Snelle naslag

| Pagina | Gebruik |
| :--- | :--- |
| [OSI-model](/networking/osi-model) | De zeven lagen, PDU's, adressering en SOC-relevantie per laag |
| [TCP/IP-model](/networking/tcp-ip-model) | De vier lagen, TCP versus UDP en Wireshark-filters |
| [Poorten & Protocollen](/networking/ports-and-protocols) | Poortnummers, TCP-vlaggen en wat je ermee in logs ziet |
| [Network Troubleshooting](/networking/network-troubleshooting-basics) | Stappenplan per OSI-laag bij verbindingsproblemen |
| [Troubleshooting per laag](/networking/troubleshooting-by-layer) | Interactieve beslisboom van symptoom naar laag |
| [DHCP](/networking/dhcp-basics) | DORA, de lease, relay en vijf storingen, met animatie |
| [DNS](/networking/dns-basics) | Vraag en antwoord, statussen, recordtypen en fouten, met animatie |
| [Switching & L2-aanvallen](/networking/switching-basics) | MAC-tabel, VLAN's, spanning tree, ARP-spoofing en MAC-flooding, met animaties |
| [Routering, OSPF & VRRP](/networking/routing-basics) | Routes, OSPF-buren en een redundante gateway, met animatie |
| [BGP & het internet](/networking/bgp-and-the-internet) | Sessies, routekeuze, AS-opzoeking en RPKI, met animatie |
| [Tunnels](/networking/tunnels-basics) | WireGuard, IPsec en VXLAN naast elkaar, met animatie |
| [MTU & MSS](/networking/mtu-and-mss) | Path MTU Discovery en het zwarte gat, met animatie |
| [Netwerk meten](/networking/network-measurement) | Tellers, `mtr`, `iperf3` en met `tc` vertraging en verlies veroorzaken |
| [Frame](/networking/frame) | De PDU van layer 2: opbouw, MAC-adressen, VLAN-tag en wat een switch ermee doet |
| [Packet](/networking/packet) | De PDU van layer 3: de IP-header, TTL, fragmentatie en IPv4 naast IPv6 |
| [Segment](/networking/segment) | TCP-segment en UDP-datagram: poorten, flags, de 5-tuple |
| [Encapsulation](/networking/encapsulation) | Hoe de lagen om elkaar heen zitten, ook bij tunnels en VPN |
| [MAC address](/networking/mac-address) | Opbouw, OUI, randomized MAC en wat een MAC in een onderzoek zegt |
| [Three-way handshake](/networking/three-way-handshake) | SYN, SYN-ACK, ACK: open, gesloten en gefilterde poorten, SYN-scan en SYN-flood |
| [NAT & connection tracking](/networking/nat) | SNAT, DNAT en PAT, de conntrack-tabel en wat NAT betekent voor je logs |
| [DNSSEC](/networking/dnssec) | Handtekeningen op DNS, de vertrouwensketen en `SERVFAIL` onderzoeken |

## Leerpad

1. **Referentiemodellen:** begin met het [OSI-model](/networking/osi-model), lees daarna het [TCP/IP-model](/networking/tcp-ip-model) en werk de [Packet Lifecycle](/networking/packet-lifecycle) door met een volledig voorbeeld van één HTTP-verzoek.
2. **Adressering en apparatuur:** [IP-adressering](/networking/ip-addressing-basics) en [Netwerkapparatuur](/networking/network-device-basics) leggen uit hoe pakketten hun doel bereiken.
3. **Adressen en namen:** [DHCP](/networking/dhcp-basics) geeft een host zijn adres, gateway en DNS-server; [DNS](/networking/dns-basics) zet namen om in adressen.
4. **Laag 2 en 3:** [Switching & L2-aanvallen](/networking/switching-basics), daarna [Routering, OSPF & VRRP](/networking/routing-basics) en [BGP & het internet](/networking/bgp-and-the-internet).
5. **Beveiligde verbindingen:** [VPN Basics](/networking/vpn-basics) behandelt IPsec en site-to-site tunnels, [Tunnels](/networking/tunnels-basics) vergelijkt WireGuard, IPsec en VXLAN en [MTU & MSS](/networking/mtu-and-mss) legt uit wat een tunnel kost aan pakketgrootte.
6. **Praktijk:** [Network Troubleshooting](/networking/network-troubleshooting-basics) en de [beslisboom per laag](/networking/troubleshooting-by-layer) combineren alles in een werkwijze.

## Related

- [Wireshark](/tools/wireshark-basics), [tcpdump & TShark](/tools/packet-capture) en [Nmap](/tools/nmap-basics) voor analyse en scanning.
- [Firewall Basics](/security/firewall-basics) voor filtering en regelsets.
- [CLI Referentie](/scripting/) voor de commando's per platform.

*[PDU]: Protocol Data Unit: de naam van de data per laag: segment, packet, frame, bits
*[VPN]: Virtual Private Network: een versleutelde tunnel over een onvertrouwd netwerk

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[BGP]: Border Gateway Protocol: het protocol waarmee netwerken van verschillende organisaties routes uitwisselen, over TCP-poort 179
*[DHCP]: Dynamic Host Configuration Protocol: kent automatisch IP-adres, gateway en DNS-server toe
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[DORA]: De vier berichten van DHCP: Discover, Offer, Request en ACK
*[MSS]: Maximum Segment Size: de grootste hoeveelheid TCP-data in één segment, meestal de MTU min 40
*[MTU]: Maximum Transmission Unit: de grootste pakketgrootte die een link kan dragen, op Ethernet 1500 bytes
*[OSPF]: Open Shortest Path First: een link-state routeringsprotocol binnen één netwerk
*[RPKI]: Resource Public Key Infrastructure: ondertekende gegevens over welk AS een prefix mag aankondigen
*[VLAN]: Virtual LAN: een logische scheiding van een netwerk op layer 2
*[VRRP]: Virtual Router Redundancy Protocol: twee routers delen één virtueel gateway-adres, en de Backup neemt over als de Master uitvalt
*[VXLAN]: Virtual Extensible LAN: een tunnel die Ethernet-frames in UDP-pakketten (poort 4789) pakt, zonder versleuteling
