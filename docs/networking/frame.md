# Frame <Badge type="info" text="Networking" /> <Badge type="tip" text="Layer 2" />

Een **frame** is de data-eenheid (PDU) op layer 2, de Data Link-laag. Het is het pakket van layer 3 met een Ethernet-header ervoor en een controlegetal (FCS) erachter, en het wordt afgeleverd aan het apparaat dat **op dezelfde kabel of hetzelfde LAN** zit. Elke hop op het pad bouwt een nieuw frame; het IP-pakket erin blijft hetzelfde.

## Quick reference

| Vraag | Antwoord |
| :--- | :--- |
| Welke laag? | Layer 2 (Data Link) in het [OSI-model](/networking/osi-model); "Network Access" in het [TCP/IP-model](/networking/tcp-ip-model) |
| Welke adressen? | Bron- en doel-[MAC-adres](/networking/mac-address), geen IP-adressen |
| Hoe ver reist het? | Eén hop: de router haalt de Ethernet-header eraf en bouwt voor de volgende hop een nieuw frame |
| Grootte | 64 tot 1518 bytes (1522 met VLAN-tag), inclusief de FCS |
| Maximale inhoud | 1500 bytes: de [MTU](/networking/mtu-and-mss) |
| Wireshark-filter | `eth`, `eth.addr == aa:bb:cc:dd:ee:ff`, `vlan.id == 10` |
| Wie leest het? | Switches (voor het doel-MAC), netwerkkaarten, ARP |

## Opbouw en velden

| Veld | Grootte | Inhoud |
| :--- | :--- | :--- |
| **Doel-MAC** | 6 bytes | Voor wie het frame is. `ff:ff:ff:ff:ff:ff` betekent iedereen (broadcast) |
| **Bron-MAC** | 6 bytes | Wie het verstuurde |
| **802.1Q-tag** | 4 bytes, optioneel | VLAN-nummer (VID) en prioriteit; alleen op een trunk |
| **EtherType** | 2 bytes | Welk protocol erin zit: `0x0800` IPv4, `0x86DD` IPv6, `0x0806` ARP, `0x8100` VLAN-tag |
| **Payload** | 46 tot 1500 bytes | Meestal het IP-pakket; kleinere inhoud wordt aangevuld (padding) |
| **FCS** | 4 bytes | *Frame Check Sequence*: controlegetal. Klopt het niet, dan gooit de ontvanger het frame weg |

De preambule (7 bytes) en de SFD (1 byte) die een frame op de kabel inleiden staan niet in een capture en tellen niet mee in de framegrootte.

```text
| doel-MAC | bron-MAC | [802.1Q] | EtherType | payload (IP-pakket) ......... | FCS |
|    6     |    6     |    4     |     2     |        46 tot 1500            |  4  |
```

## De naam per laag

De naam van de data hangt af van de laag. Dezelfde data is dus tegelijk een segment, een pakket en een frame, in drie lagen om elkaar heen. Zie [Encapsulation](/networking/encapsulation).

| Laag | Naam | Adres | Pagina |
| :--- | :--- | :--- | :--- |
| 4 | Segment (TCP) of datagram (UDP) | Poort | [Segment](/networking/segment) |
| 3 | Packet | IP-adres | [Packet](/networking/packet) |
| 2 | Frame | MAC-adres | Deze pagina |
| 1 | Bits | Geen | Signaal op de kabel of in de lucht |

::: info Wireshark en "frame"
Wireshark nummert elke regel als `Frame 123`. Dat is de naam voor een vastgelegd stuk verkeer en niet per se een Ethernet-frame: de velden onder `Frame` (nummer, lengte, tijd, *Protocols in frame*) zijn metadata van Wireshark zelf en staan niet op de kabel. Filter daarop met `frame.number`, `frame.len` en `frame.time_relative`.
:::

## Wat een frame in de praktijk betekent

| Situatie | Wat er met het frame gebeurt |
| :--- | :--- |
| Een switch ontvangt een frame | Hij leert het bron-MAC op die poort en kijkt waar het doel-MAC zit. Onbekend of broadcast: naar alle andere poorten (*flooding*). Zie [Switching](/networking/switching-basics) |
| Een router ontvangt een frame | Hij verwijdert de Ethernet-header, kiest een route op het IP-adres en bouwt een nieuw frame met zijn eigen bron-MAC en het MAC van de volgende hop |
| Een frame is groter dan de MTU | De afzender splitst het pakket (fragmentatie) of past de segmentgrootte aan (MSS). Zie [MTU & MSS](/networking/mtu-and-mss) |
| Een frame heeft geen TTL | Een lus op layer 2 laat een broadcast eindeloos rondgaan: een *broadcast storm*. Spanning tree voorkomt dit |
| Een VLAN-trunk | Het frame krijgt een 802.1Q-tag; een access-poort haalt de tag eraf |
| VXLAN of een andere L2-tunnel | Het complete frame wordt als payload in een UDP-pakket gestopt. Zie [Tunnels](/networking/tunnels-basics) |

## Frames bekijken

| Doel | Commando of filter |
| :--- | :--- |
| Ethernet-header tonen in tcpdump | `tcpdump -e -n -i eth0` |
| Alleen een bepaald MAC | tcpdump: `ether host aa:bb:cc:dd:ee:ff`; Wireshark: `eth.addr == aa:bb:cc:dd:ee:ff` |
| Alleen broadcast | Wireshark: `eth.dst == ff:ff:ff:ff:ff:ff` |
| Alleen ARP | Wireshark: `arp`; tcpdump: `arp` |
| Verkeer van één VLAN | Wireshark: `vlan.id == 10` |
| Grote frames | Wireshark: `frame.len > 1514` (een capture op de host kan door offloading grotere frames tonen dan de MTU) |
| MAC-adrestabel van een Linux-bridge | `bridge fdb show` |

## SOC use

- **MAC-flooding**: een aanvaller stuurt duizenden frames met verzonnen bron-MAC's tot de adrestabel van de switch vol is en de switch als hub gaat werken. Zie [Switching](/networking/switching-basics).
- **ARP-spoofing**: frames met een vals ARP-antwoord laten een slachtoffer het verkeer naar de aanvaller sturen. Je ziet in een capture twee verschillende MAC's voor hetzelfde IP-adres.
- **Rogue devices**: een onbekend bron-MAC op een poort of VLAN. Het eerste deel van het MAC (de OUI) noemt de fabrikant, zie [MAC address](/networking/mac-address).
- **Een MAC zegt niets buiten het eigen LAN**: in logs van een firewall of proxy staat het MAC van de router, niet van de afzender. Voor de echte host heb je DHCP- of switchlogs nodig.
- **Een capture begint bij layer 2**: IP-gegevens zijn dus pas te lezen als je de Ethernet-header kunt verklaren (VLAN-tag, tunnel).

## Related

- [MAC address](/networking/mac-address): de adressen in de frame-header.
- [Packet](/networking/packet) en [Segment](/networking/segment): de lagen erboven.
- [Encapsulation](/networking/encapsulation): hoe de lagen in elkaar passen.
- [OSI-model](/networking/osi-model) en [TCP/IP-model](/networking/tcp-ip-model).
- [Wireshark](/tools/wireshark-basics) en [Packet capture](/tools/packet-capture).

## References

- [Ethernet frame (Wikipedia)](https://en.wikipedia.org/wiki/Ethernet_frame): opbouw, groottes, EtherType en VLAN-tag.
- IEEE 802.3 (Ethernet) en IEEE 802.1Q (VLAN-tag): de standaarden zelf, betaald of na registratie te lezen op standards.ieee.org.
- [IANA EtherType-registry](https://www.iana.org/assignments/ieee-802-numbers/ieee-802-numbers.xhtml): de waarden van het EtherType-veld.
- [Wireshark display filter reference: Ethernet](https://www.wireshark.org/docs/dfref/e/eth.html) en [Frame](https://www.wireshark.org/docs/dfref/f/frame.html).
- [tcpdump man page](https://www.tcpdump.org/manpages/tcpdump.1.html): optie `-e` en filters op `ether`.

*[FCS]: Frame Check Sequence: controlegetal aan het eind van een Ethernet-frame
*[MAC]: Media Access Control: het hardware-adres van een netwerkkaart
*[MTU]: Maximum Transmission Unit: de maximale grootte van de inhoud van een frame
*[OUI]: Organizationally Unique Identifier: de eerste drie bytes van een MAC-adres, die de fabrikant aanduiden
*[PDU]: Protocol Data Unit: de naam van de data per laag: segment, packet, frame, bits
*[VLAN]: Virtual LAN: een logische scheiding van een netwerk op layer 2
