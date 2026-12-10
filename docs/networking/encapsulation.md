# Encapsulation <Badge type="info" text="Networking" /> <Badge type="tip" text="Lagen" />

**Encapsulation** is het inpakken van data door elke laag: de applicatiedata krijgt een transport-header (een [segment](/networking/segment)), die krijgt een IP-header (een [packet](/networking/packet)), en die krijgt een Ethernet-header en -trailer (een [frame](/networking/frame)). De ontvanger pakt in omgekeerde volgorde uit: **decapsulation**. Encapsulation en decapsulation vormen samen de weg van data door de lagen. Het lagenmodel bestaat dankzij encapsulation. Encapsulation gebeurt bij elke laag. Tunnels en VPN's doen hetzelfde nog een keer, met een volledig pakket als payload. Wie encapsulation begrijpt, begrijpt waarom een capture meerdere headers toont en waarom een tunnel de pakketgrootte verandert.

## Quick reference

```text
Applicatiedata         GET /index.html HTTP/1.1
 + TCP-header          [src 51432 | dst 80 | seq | ack | flags]    -> segment
  + IP-header          [src @@net1@@.10 | dst 203.0.113.80 | TTL]  -> packet
   + Ethernet          [dst MAC | src MAC | type] ... [FCS]        -> frame
    -> bits op de kabel
```

| Laag | Wat erbij komt | Naam van de eenheid | Adres |
| :--- | :--- | :--- | :--- |
| 7 tot 5 | Applicatieheader (HTTP, DNS, TLS) | Data | Geen |
| 4 | TCP- of UDP-header | Segment of datagram | Poort |
| 3 | IP-header | Packet | IP-adres |
| 2 | Ethernet-header en FCS | Frame | MAC-adres |
| 1 | Niets | Bits | Geen |

## Wat er onderweg verandert

| Waar | Verandert | Blijft gelijk |
| :--- | :--- | :--- |
| Switch | Niets (hooguit een VLAN-tag) | Het hele frame |
| Router | De Ethernet-header: nieuwe bron- en doel-MAC; de TTL gaat met 1 omlaag | Het IP-pakket en alles erin |
| NAT-apparaat | Bron-IP en bronpoort (of doel bij port forwarding) | De rest van de payload |
| Firewall of proxy | Meestal niets; een proxy bouwt een nieuwe verbinding | |
| Tunnel of VPN | Er komt een extra IP-header omheen | Het originele pakket, soms versleuteld |

## Tunnels: encapsulation in encapsulation

| Techniek | Wat in wat zit | Zie je in een capture als |
| :--- | :--- | :--- |
| WireGuard | IP-pakket in UDP (poort 51820 is de gebruikelijke poort uit de WireGuard-voorbeelden, maar vrij te kiezen) | Alleen UDP naar die poort, inhoud versleuteld |
| IPsec (ESP) | IP-pakket in ESP (IP-protocol 50) | Protocol `50`, of UDP 4500 bij NAT-traversal |
| GRE | IP-pakket in GRE (protocol 47) | Een IP-header, dan GRE, dan nog een IP-header |
| VXLAN | Ethernet-frame in UDP (poort 4789) | Een compleet frame in een UDP-payload |

Een pakket in een tunnel is groter dan het origineel, dus de **MTU** voor de inhoud wordt kleiner. Zie [MTU & MSS](/networking/mtu-and-mss) en [Tunnels](/networking/tunnels-basics).

## Zien in Wireshark

Het detailvenster toont de lagen van buiten naar binnen: eerst `Frame` (metadata van Wireshark), dan `Ethernet`, `Internet Protocol`, `Transmission Control Protocol` en de applicatielaag. Bij een tunnel verschijnen de lagen twee keer. De regel *Protocols in frame* onder `Frame` laat de keten in één oogopslag zien, bijvoorbeeld `eth:ethertype:ip:udp:vxlan:eth:ethertype:ip:tcp`.

| Doel | Filter |
| :--- | :--- |
| Tunnelverkeer | `gre or esp or vxlan`, of `udp.port == 51820` voor WireGuard op de gebruikelijke poort |
| Pakketten met een VLAN-tag | `vlan` |
| De volledige protocolketen als kolom | Voeg `frame.protocols` toe als kolom |

## SOC use

- **Tunnelen om te verbergen**: data kan in een ander protocol zitten (DNS-tunneling, HTTP-tunneling, ICMP-tunneling). Een ongewoon grote DNS-query of ICMP-payload is een signaal. Zie [Network observables](/detection/network-observables).
- **Defense in depth werkt per laag**: een firewall filtert op laag 3 en 4, een proxy of WAF kijkt naar laag 7, een switch naar laag 2.
- **Versleuteling verbergt de binnenste lagen**: je ziet bij TLS of VPN wel de IP's, poorten en grootte, niet de inhoud. Metadata (tijdstip, volume, bestemming) blijft het bewijs.
- **Een logbron hoort bij een laag**: een firewall-log kent IP's en poorten, een DHCP-log MAC's, een proxy-log URL's.

## Related

- [OSI-model](/networking/osi-model) en [TCP/IP-model](/networking/tcp-ip-model).
- [Frame](/networking/frame), [Packet](/networking/packet), [Segment](/networking/segment).
- [Tunnels](/networking/tunnels-basics) en [VPN-verkeer herkennen](/detection/vpn-traffic).
- [Packet Lifecycle](/networking/packet-lifecycle): encapsulation stap voor stap.

## References

- [RFC 1122, Requirements for Internet Hosts: Communication Layers](https://www.rfc-editor.org/rfc/rfc1122): de laagindeling van het internet.
- [RFC 2784, GRE](https://www.rfc-editor.org/rfc/rfc2784) en [RFC 7348, VXLAN](https://www.rfc-editor.org/rfc/rfc7348).
- [WireGuard protocol](https://www.wireguard.com/protocol/): hoe pakketten in UDP gaan.
- [Wireshark display filter reference](https://www.wireshark.org/docs/dfref/): `frame.protocols` en tunnelprotocollen.

*[PDU]: Protocol Data Unit: de naam van de data per laag: segment, packet, frame, bits
*[VXLAN]: Virtual Extensible LAN: een tunnel die Ethernet-frames in UDP-pakketten (poort 4789) pakt, zonder versleuteling
