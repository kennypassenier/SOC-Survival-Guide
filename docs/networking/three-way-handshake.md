# Three-way handshake <Badge type="info" text="Networking" /> <Badge type="tip" text="TCP" />

De **three-way handshake** is hoe TCP een verbinding opzet: drie [segmenten](/networking/segment) (`SYN`, `SYN-ACK`, `ACK`) waarmee beide kanten volgnummers afspreken. Pas daarna wordt er data uitgewisseld. De handshake bepaalt ook wat je ziet bij portscans, SYN-floods en geblokkeerde verbindingen.

## Quick reference

| Stap | Van | Flags | Betekenis |
| :--- | :--- | :--- | :--- |
| 1 | Client naar server | `SYN`, seq = x | "Ik wil verbinden, mijn volgnummer begint bij x" |
| 2 | Server naar client | `SYN` en `ACK`, seq = y, ack = x + 1 | "Akkoord, mijn volgnummer begint bij y" |
| 3 | Client naar server | `ACK`, ack = y + 1 | "Ontvangen": de verbinding is `ESTABLISHED` |

```text
Client                         Server
  | -------- SYN, seq=x --------> |   client: SYN-SENT
  | <--- SYN+ACK, seq=y, ack=x+1 -|   server: SYN-RECV
  | -------- ACK, ack=y+1 ------> |   beide: ESTABLISHED
```

## Wat je ziet bij een poort

| Poortstatus | Antwoord op `SYN` | In een capture |
| :--- | :--- | :--- |
| **Open** | `SYN-ACK` | Volledige handshake, daarna data |
| **Gesloten** | `RST` (soms met `ACK`) | Directe afwijzing |
| **Gefilterd** (firewall dropt) | Niets | `SYN` die zich herhaalt (retransmissions), geen antwoord |
| **Gefilterd** (firewall rejects) | ICMP *Destination unreachable* | Foutmelding in plaats van `RST` |

## Afsluiten

| Manier | Flags | Opmerking |
| :--- | :--- | :--- |
| Netjes | `FIN`, `ACK` in beide richtingen | Elke kant sluit zijn eigen richting af |
| Abrupt | `RST` | Onmiddellijk, zonder bevestiging: een afgebroken verbinding of een afwijzing |

## Commando's en filters

| Doel | Commando of filter |
| :--- | :--- |
| Handshakes in een capture | Wireshark: `tcp.flags.syn == 1 and tcp.flags.ack == 0` (alleen de eerste stap) |
| Succesvolle handshakes | Wireshark: `tcp.flags.syn == 1 and tcp.flags.ack == 1` |
| Handshake met tcpdump | `tcpdump -n 'tcp[tcpflags] & (tcp-syn) != 0'` |
| Halfopen verbindingen op Linux | `ss -tan state syn-recv` |
| Toestanden op Windows | `netstat -an` toont `SYN_SENT`, `SYN_RECEIVED`, `ESTABLISHED` |
| Verbinding testen zonder data | `nc -zv <host> <poort>` of `Test-NetConnection <host> -Port <poort>` |

## SOC use

- **SYN-scan** (`nmap -sS`): veel `SYN`'s naar veel poorten, de scanner stuurt geen derde `ACK` maar een `RST`. Een **connect-scan** (`-sT`) maakt de handshake wel af en laat dus sporen na in de applicatielogs. Zie [Nmap](/tools/nmap-basics).
- **SYN-flood**: een stroom `SYN`'s van (vaak gespoofde) bronnen laat de server wachten op een derde stap die niet komt. De tabel met halfopen verbindingen loopt vol. Verdediging: SYN-cookies, een firewall of een load balancer.
- **Veel `RST`'s** van een host naar buiten: een dienst die weigert of een firewall die verbindingen afbreekt.
- **Handshake slaagt, daarna niets**: een filter in het midden dat alleen de handshake doorlaat, of een [MTU-probleem](/networking/mtu-and-mss).
- **Handshake zonder DNS**: een client die direct met een IP-adres verbindt, past bij malware of handmatige tools.

## Related

- [Segment](/networking/segment): de TCP-header met de flags.
- [Ports & protocols](/networking/ports-and-protocols): de TCP-vlaggen op een rij.
- [Packet Lifecycle](/networking/packet-lifecycle): de handshake in een compleet verhaal.
- [Wireshark](/tools/wireshark-basics) en [Nmap](/tools/nmap-basics).

## References

- [RFC 9293, Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293): sectie "Establishing a connection" en het toestandsdiagram.
- [RFC 4987, TCP SYN Flooding Attacks and Common Mitigations](https://www.rfc-editor.org/rfc/rfc4987).
- [Nmap Reference Guide: port scanning techniques](https://nmap.org/book/man-port-scanning-techniques.html): `-sS` en `-sT`.
- [Wireshark display filter reference: TCP](https://www.wireshark.org/docs/dfref/t/tcp.html).
- [ss man page](https://man7.org/linux/man-pages/man8/ss.8.html): toestandsfilters.

*[ACK]: Acknowledgement: bevestiging van ontvangen data in een TCP-segment
*[RST]: Reset: een TCP-vlag die een verbinding abrupt afbreekt of weigert
*[SYN]: Synchronize: een TCP-vlag die een verbinding opent
