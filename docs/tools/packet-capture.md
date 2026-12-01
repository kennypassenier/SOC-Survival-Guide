# Packet capture met tcpdump & TShark <Badge type="info" text="Tools" />

Pakketten vangen, bewaren en teruglezen op de opdrachtregel. Aanvulling op [Wireshark](/tools/wireshark-basics), voor servers en routers zonder grafische omgeving.

## Concepts

### Vangen en lezen zijn twee stappen
Eerst vang je het verkeer en bewaar je het in een `.pcap`-bestand, daarna lees je het zo vaak terug als je wilt. Dat heeft drie voordelen: je kunt de capture later opnieuw bekijken met een andere vraag, een collega kan hem lezen, en lezen vraagt geen `sudo`.

| Stap | Gereedschap | Voorbeeld |
| :--- | :--- | :--- |
| **Vangen** | `tcpdump -w` | `sudo tcpdump -nn -i eth0 -w capture.pcap udp port 53` |
| **Kort teruglezen** | `tcpdump -r` | `tcpdump -nn -r capture.pcap` |
| **Veld voor veld** | `tshark -r` | `tshark -r capture.pcap -Y dns -T fields -e dns.qry.name` |
| **Grafisch** | Wireshark | Het bestand openen; zie [Wireshark](/tools/wireshark-basics). |

### Twee soorten filters
Het verschil is een veelgemaakte fout.

| | Capture filter (BPF) | Display filter |
| :--- | :--- | :--- |
| Wanneer | Tijdens het vangen | Na het vangen, bij het teruglezen |
| Wat het doet | Bepaalt wat er in het bestand komt. Wat je weglaat, kom je nooit meer tegen. | Verbergt pakketten. Het bestand blijft compleet. |
| Syntaxis | `udp port 53`, `host 10.0.0.1`, `arp` | `dns`, `ip.addr == 10.0.0.1`, `tcp.flags.syn == 1` |
| Gereedschap | `tcpdump`, `tshark -f` | `tshark -Y`, Wireshark |

::: tip Vang liever te veel dan te weinig
Een capture filter kun je niet terugdraaien. Zet het alleen aan als de hoeveelheid verkeer het afdwingt, en filter daarna met een display filter.
:::

### De weergave kiezen
| Vraag | Weergave |
| :--- | :--- |
| Wie praat met wie, en wanneer? | `tcpdump -nn -r`: één regel per pakket. |
| Welke opties en velden zitten erin? | `tcpdump -nn -v -r`: alle velden en opties (bij DHCP elke optie). |
| Wat zit er echt in de bytes? | `tcpdump -nn -X -r` of `-A`: hex met tekst, of alleen tekst. |
| Welke velden, om te tellen en te sorteren? | `tshark -r … -T fields -e <veld>`. |
| Wie praat met wie, hoeveel en hoe lang? | `tshark -r … -q -z conv,tcp`. |

Gebruik `-nn` altijd: het zoekt geen namen en poortnamen op, wat sneller is en niets aan de uitvoer verandert. Met `-e` komen de MAC-adressen mee, handig om VLAN-tags en ARP te lezen.

### Veldnamen opzoeken
Een displayfilter gebruikt veldnamen als `tcp.flags.syn` of `bgp.type`. Welke velden bestaan, vertelt `tshark -G fields`. Zoek met `grep`: `tshark -G fields | grep -i bgp`. Twijfel je over een veldnaam, controleer hem daar voor je een filter schrijft.

## Handige filters per protocol

| Protocol | Capture filter | Display filter |
| :--- | :--- | :--- |
| DHCP | `udp port 67 or udp port 68` | `dhcp` of `bootp` |
| ARP | `arp` | `arp`, `arp.opcode == 2` (replies) |
| DNS | `udp port 53` | `dns`, `dns.flags.rcode != 0` (fouten) |
| ICMP "need to frag" | `icmp` | `icmp.type == 3 && icmp.code == 4` |
| TCP-verbindingen openen | `tcp[tcpflags] & tcp-syn != 0` | `tcp.flags.syn == 1 && tcp.flags.ack == 0` |
| VLAN-tags | `vlan` | `vlan.id == 20` |
| BGP | `tcp port 179` | `bgp`, `bgp.type == 2` (UPDATE) |
| OSPF | `ip proto 89` | `ospf.msg == 1` (Hello) |
| VRRP | `ip proto 112` | `vrrp`, `vrrp.prio == 100` |
| WireGuard | `udp port 51820` | `udp.port == 51820` |
| IPsec | `udp port 500 or udp port 4500 or esp` | `isakmp`, `esp` |
| VXLAN | `udp port 4789` | `vxlan` |

### TCP-vlaggen lezen
In een `tshark`-regel staat `tcp.flags.str` als tekst: **S** = SYN, **A** = ACK, **R** = RST, **P** = PUSH (er zit data in), **F** = FIN. Een SYN die met `A·R` wordt beantwoord (ACK plus RST) is een poort waar niemand luistert. Een SYN zonder enig antwoord is een firewall die weggooit.

## Een capture lezen: het voorbeeld uit BGP
Het commando hieronder toont alleen de TCP-pakketten die een verbinding openen of weigeren, en de BGP-berichten. Gewone ACK's vallen weg.

```bash
tshark -r bgp-start.pcap -Y 'tcp.flags.syn == 1 || tcp.flags.reset == 1 || bgp' \
  -T fields -e frame.number -e frame.time_relative -e ip.src -e tcp.srcport -e tcp.dstport -e tcp.flags.str -e bgp.type
```

De uitvoer begon met een SYN naar poort 179 en een RST+ACK (er luisterde niemand), en 5 seconden later de TCP-opbouw, een OPEN (1), een KEEPALIVE (4) en een UPDATE (2). Zo lees je een protocol aan de kabel: eerst TCP, dan de berichten in hun volgorde. Wat een capture niet laat zien, zijn toestanden: die bestaan alleen in het programma (bij BGP in `bgpd`), niet op de kabel.

## Commands

De commando's met parameters staan in de referentie:

- [Captures lezen: tcpdump & tshark](/scripting/bash#sh-capture-analyse) (Linux)
- [Pakketten vangen met pktmon](/scripting/powershell#ps-capture) (PowerShell) en [netsh trace](/scripting/cmd#cmd-capture) (CMD)

<<< @/snippets/bash/netdiag.sh#netdiag-capture{bash}

::: code-group

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-capture{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#netdiag-cmd-capture{cmd} [CMD]

:::

## SOC use

- **Vang op het juiste punt.** Een capture op de server toont iets anders dan een capture op een switchpoort of een router. Vang waar je de vraag kunt beantwoorden: komt het pakket aan, en wat doet het ding ermee?
- **tcpdump ziet een pakket vóór de firewall het beoordeelt.** Aankomst in een capture bewijst dus nog niet dat de dienst het ontving. Combineer met de teller van de firewallregel (`nft list ruleset`).
- **Bewaar captures als bewijs.** Een `.pcap` is bewijsmateriaal van een incident: noteer waar en wanneer je ving, en bewaar hem onveranderd.
- **Behandel captures als vertrouwelijk.** Onversleutelde protocollen (HTTP, FTP, Telnet, DNS) tonen wachtwoorden en inhoud in leesbare tekst. Zie [Wireshark](/tools/wireshark-basics).
- **Beaconing en tunnelen:** gelijke pakketten op vaste intervallen, of lange willekeurige DNS-namen, zie je pas goed in een capture of als flow.
- **Stappenplan:** [Verdacht netwerkverkeer](/guides/pcap-analysis) loopt een capture in vaste volgorde door, van overzicht tot Snort.

## References

* **Interne referenties:** [Wireshark](/tools/wireshark-basics), [Nmap](/tools/nmap-basics), [DHCP](/networking/dhcp-basics), [DNS](/networking/dns-basics), [BGP](/networking/bgp-and-the-internet) en [Troubleshooting per laag](/networking/troubleshooting-by-layer).

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[BGP]: Border Gateway Protocol: het protocol waarmee netwerken van verschillende organisaties routes uitwisselen, over TCP-poort 179
*[BPF]: Berkeley Packet Filter: de syntax voor capture filters in tcpdump
*[DHCP]: Dynamic Host Configuration Protocol: kent automatisch IP-adres, gateway en DNS-server toe
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[ICMP]: Internet Control Message Protocol: foutmeldingen en diagnose, onder andere ping
*[OSPF]: Open Shortest Path First: een link-state routeringsprotocol binnen één netwerk
*[VLAN]: Virtual LAN: een logische scheiding van een netwerk op layer 2
*[VRRP]: Virtual Router Redundancy Protocol: twee routers delen één virtueel gateway-adres, en de Backup neemt over als de Master uitvalt
*[VXLAN]: Virtual Extensible LAN: een tunnel die Ethernet-frames in UDP-pakketten (poort 4789) pakt, zonder versleuteling
