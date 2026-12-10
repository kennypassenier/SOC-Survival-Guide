# Segment <Badge type="info" text="Networking" /> <Badge type="tip" text="Layer 4" />

Een **segment** is de data-eenheid van **TCP** op layer 4, de Transport-laag. Bij **UDP** heet dezelfde eenheid een **datagram**. De transport-header bevat de **poorten**: daarmee kiest het besturingssysteem welk programma de data krijgt. Het segment zit als payload in een [packet](/networking/packet).

## Quick reference

| Vraag | TCP-segment | UDP-datagram |
| :--- | :--- | :--- |
| Verbinding | Ja: eerst een [3-way handshake](/networking/three-way-handshake) | Nee |
| Betrouwbaar | Ja: volgnummers, bevestigingen, hersteld verlies | Nee: wat aankomt, komt aan |
| Header | 20 tot 60 bytes | 8 bytes |
| Typisch gebruik | Web, SSH, SMB, mail | DNS, DHCP, NTP, WireGuard, VoIP |
| Wireshark-filter | `tcp`, `tcp.port == 443` | `udp`, `udp.port == 53` |

## De TCP-header

| Veld | Betekenis |
| :--- | :--- |
| **Source port, destination port** | 16 bits elk. De clientpoort is tijdelijk (meestal 49152 en hoger of 32768 en hoger, afhankelijk van het OS), de serverpoort is de dienst (bijvoorbeeld 443) |
| **Sequence number** | Positie van de eerste byte van dit segment in de datastroom |
| **Acknowledgment number** | Het volgende volgnummer dat de ontvanger verwacht: bevestigt alles daarvoor |
| **Flags** | `SYN`, `ACK`, `FIN`, `RST`, `PSH`, `URG` en een paar zeldzamere. Zie [Poorten & protocollen](/networking/ports-and-protocols) |
| **Window size** | Hoeveel data de ontvanger nog kan aannemen (flow control) |
| **Checksum** | Controlegetal over header, payload en een deel van de IP-header |
| **Options** | Onder andere MSS, window scaling, SACK en timestamps |

## De UDP-header

| Veld | Grootte |
| :--- | :--- |
| Source port | 2 bytes |
| Destination port | 2 bytes |
| Length | 2 bytes (header plus data) |
| Checksum | 2 bytes |

UDP stuurt zonder te vragen of het aankomt. Het protocol erboven (DNS, QUIC, WireGuard) regelt zelf wat nodig is, zoals herhalen of versleutelen.

## Een stroom herkennen

Een verbinding wordt gedefinieerd door **vijf waarden**: protocol, bron-IP, bronpoort, doel-IP en doelpoort (de *5-tuple*). Een firewall, NAT en Wireshark gebruiken die om pakketten bij dezelfde conversatie te laten horen.

| Doel | Commando of filter |
| :--- | :--- |
| Een hele stroom in Wireshark volgen | Rechtermuisknop, *Follow, TCP Stream*; filter `tcp.stream eq 5` |
| Alleen het begin van verbindingen | `tcp.flags.syn == 1 and tcp.flags.ack == 0` |
| Afgebroken verbindingen | `tcp.flags.reset == 1` |
| Herhaalde segmenten (verlies of overbelasting) | `tcp.analysis.retransmission` |
| Open verbindingen op een Linux-host | `ss -tan` |
| Open verbindingen op een Windows-host | `netstat -ano` |
| Welk proces hoort bij een poort | `ss -tanp` (Linux, als root), `netstat -ano` met `tasklist /fi "pid eq <pid>"` (Windows) |

## Segmentatie en maximale grootte

Een applicatie schrijft een stuk data van willekeurige grootte. TCP knipt dat in segmenten die in één frame passen: de **MSS** (maximum segment size) is de MTU min de IP- en TCP-header, dus 1460 bytes bij een MTU van 1500. Wireshark plakt bij een groot antwoord de segmenten weer aan elkaar en toont dat als "reassembled PDU". Zie [MTU & MSS](/networking/mtu-and-mss).

## SOC use

- **Veel `SYN`-segmenten zonder vervolg**: een SYN-scan of een SYN-flood. Zie [3-way handshake](/networking/three-way-handshake) en [Nmap](/tools/nmap-basics).
- **Veel `RST`-antwoorden** op een reeks poorten: iemand scant gesloten poorten.
- **Ongebruikelijke poorten** voor een bekend protocol, of een bekende poort voor ander verkeer (bijvoorbeeld versleuteld verkeer op poort 53): zie [Ports & protocols](/networking/ports-and-protocols).
- **Regelmatige korte verbindingen** naar hetzelfde doel: mogelijke beaconing, zie [C2 en beaconing](/detection/c2-beaconing).
- **UDP is makkelijk te spoofen**, omdat er geen handshake is: reflectie- en amplificatieaanvallen gebruiken dit.

## Related

- [Packet](/networking/packet) en [Frame](/networking/frame): de lagen eronder.
- [Encapsulation](/networking/encapsulation).
- [3-way handshake](/networking/three-way-handshake).
- [TCP/IP-model](/networking/tcp-ip-model): TCP en UDP naast elkaar.
- [Wireshark](/tools/wireshark-basics).

## References

- [RFC 9293, Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293): header, flags, handshake, toestanden.
- [RFC 768, User Datagram Protocol](https://www.rfc-editor.org/rfc/rfc768): de UDP-header.
- [Wireshark display filter reference: TCP](https://www.wireshark.org/docs/dfref/t/tcp.html) en [UDP](https://www.wireshark.org/docs/dfref/u/udp.html).
- [ss man page](https://man7.org/linux/man-pages/man8/ss.8.html).
- [netstat, Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netstat).

*[MSS]: Maximum Segment Size: de maximale hoeveelheid data in één TCP-segment
*[MTU]: Maximum Transmission Unit: de maximale grootte van de inhoud van een frame
*[PDU]: Protocol Data Unit: de naam van de data per laag: segment, packet, frame, bits
