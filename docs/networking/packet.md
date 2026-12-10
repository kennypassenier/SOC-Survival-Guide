# Packet <Badge type="info" text="Networking" /> <Badge type="tip" text="Layer 3" />

Een **packet** (pakket) is de data-eenheid op layer 3, de Network-laag. Het bestaat uit een **IP-header** met bron- en doeladres en een payload (meestal een TCP-segment of UDP-datagram). Een pakket reist van afzender tot bestemming over het hele pad; elke router onderweg verpakt het in een nieuw [frame](/networking/frame).

## Quick reference

| Vraag | Antwoord |
| :--- | :--- |
| Welke laag? | Layer 3 (Network) in het [OSI-model](/networking/osi-model); "Internet" in het [TCP/IP-model](/networking/tcp-ip-model) |
| Welke adressen? | Bron- en doel-IP-adres |
| Hoe ver reist het? | End-to-end: van afzender tot bestemming, door alle routers |
| Wat verandert onderweg? | De TTL gaat per router met 1 omlaag; bij NAT veranderen adressen en poorten |
| Wireshark-filter | `ip`, `ip.addr == @@net1@@.10`, `ip.ttl < 5`, `ipv6` |
| Wie leest het? | Routers, firewalls, IDS, NAT |

## De IPv4-header

| Veld | Grootte | Betekenis |
| :--- | :--- | :--- |
| **Version** | 4 bits | `4` voor IPv4 |
| **IHL** | 4 bits | Lengte van de header in woorden van 4 bytes; minimaal 5 (20 bytes) |
| **Total length** | 2 bytes | Header plus payload, maximaal 65535 bytes |
| **Identification, flags, fragment offset** | 4 bytes | Voor fragmentatie. De flag `DF` (don't fragment) verbiedt het opsplitsen, `MF` (more fragments) zegt dat er nog een stuk volgt |
| **TTL** | 1 byte | Levensduur: elke router verlaagt het met 1; bij 0 gooit hij het pakket weg en stuurt een ICMP *Time Exceeded* |
| **Protocol** | 1 byte | Wat in de payload zit: `1` ICMP, `6` TCP, `17` UDP, `47` GRE, `50` ESP, `51` AH |
| **Header checksum** | 2 bytes | Controlegetal over de header |
| **Source en destination address** | 4 + 4 bytes | De IP-adressen |
| **Options** | 0 tot 40 bytes | Zelden gebruikt; een pakket met opties valt vaak op |

Een minimale IPv4-header is 20 bytes. Samen met 20 bytes TCP-header blijft er bij een MTU van 1500 een payload van 1460 bytes over: de [MSS](/networking/mtu-and-mss).

## IPv4 en IPv6

| | IPv4 | IPv6 |
| :--- | :--- | :--- |
| Adres | 32 bits, `192.0.2.10` | 128 bits, `2001:db8::10` |
| Header | 20 bytes of meer, met opties | Vaste 40 bytes |
| TTL heet | TTL | Hop Limit |
| Protocol heet | Protocol | Next Header |
| Fragmenteren | Door de afzender of een router | Alleen door de afzender |
| Adres vinden | ARP | Neighbor Discovery (ICMPv6) |

## Wat je aan een pakket kunt zien

| Waarneming | Mogelijke betekenis |
| :--- | :--- |
| TTL 64, 128 of 255 bij aankomst | Startwaarde van de afzender (Linux 64, Windows 128, netwerkapparatuur vaak 255), min het aantal routers. Dit geeft een vingerwijzing, geen bewijs |
| TTL die per pakket wisselt | Mogelijk verkeer van verschillende bronnen achter hetzelfde adres, of een tunnel |
| Veel pakketten met `MF` of een offset | Fragmentatie; aanvallers gebruiken die om een IDS te omzeilen |
| Protocol `47`, `50`, `51` | GRE, ESP, AH: tunnels of VPN. Zie [VPN-verkeer herkennen](/detection/vpn-traffic) |
| Bron in een privé- of reserved-bereik van buitenaf | Gespoofd of verkeerd geconfigureerd |
| Bron- en doeladres gelijk | Een bekende aanvalsvorm (*land attack*) of een fout |

## Commando's

| Doel | Commando of filter |
| :--- | :--- |
| Pad en TTL volgen | `traceroute <host>` (Linux), `tracert <host>` (Windows) |
| De TTL in een ping bekijken | `ping <host>`: de regel `ttl=` in het antwoord |
| Alleen pakketten met een lage TTL | Wireshark: `ip.ttl < 5` |
| Gefragmenteerde pakketten | Wireshark: `ip.flags.mf == 1 or ip.frag_offset > 0` |
| Pakketten tussen twee hosts | tcpdump: `host @@net1@@.10 and host @@net1@@.20` |
| Per protocol | Wireshark: `ip.proto == 6` (TCP), `ip.proto == 17` (UDP) |

## SOC use

- **IP-adres ≠ identiteit**: achter één adres zit vaak NAT, een proxy of een VPN. Zie [NAT](/networking/nat).
- **Fragmentatie en MTU-problemen** veroorzaken verbindingen die "half" werken. Zie [MTU & MSS](/networking/mtu-and-mss).
- **Een pakket zonder context is weinig waard**: bepaal richting, poort en protocol en volg daarna de hele conversatie (*Follow Stream*) in [Wireshark](/tools/wireshark-basics).
- **Defanging**: schrijf IP's in tickets als `10[.]10[.]10[.]10` zodat niemand er per ongeluk op klikt.

## Related

- [Frame](/networking/frame) en [Segment](/networking/segment): de lagen eronder en erboven.
- [Encapsulation](/networking/encapsulation).
- [Packet Lifecycle](/networking/packet-lifecycle): een pakket van klik tot server.
- [IP-adressering](/networking/ip-addressing-basics) en [Routing](/networking/routing-basics).

## References

- [RFC 791, Internet Protocol](https://www.rfc-editor.org/rfc/rfc791): de IPv4-header, TTL, fragmentatie.
- [RFC 8200, IPv6 Specification](https://www.rfc-editor.org/rfc/rfc8200): vaste header, Hop Limit, Next Header.
- [IANA Protocol Numbers](https://www.iana.org/assignments/protocol-numbers/protocol-numbers.xhtml): de waarden van het veld Protocol.
- [Wireshark display filter reference: IPv4](https://www.wireshark.org/docs/dfref/i/ip.html).

*[GRE]: Generic Routing Encapsulation: een eenvoudige tunnel, protocolnummer 47
*[ICMP]: Internet Control Message Protocol: foutmeldingen en diagnose, onder andere ping
*[MSS]: Maximum Segment Size: de maximale hoeveelheid data in één TCP-segment
*[MTU]: Maximum Transmission Unit: de maximale grootte van de inhoud van een frame
*[TTL]: Time To Live: teller die per router met 1 afneemt, tegen eindeloos rondgaande pakketten
