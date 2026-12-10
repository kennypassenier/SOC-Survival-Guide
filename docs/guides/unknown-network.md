# Een onbekend netwerk verkennen <Badge type="info" text="Gids" /> <Badge type="tip" text="Windows & Linux" />

Je zit op een netwerk dat je niet kent (een nieuwe locatie, een lab, een systeem dat je moet onderzoeken) en wilt snel weten: wat is mijn adres, wie is de gateway, wie zit er nog meer en wat draait er. Begin altijd **passief** en doe pas daarna actief onderzoek.

::: warning Alleen met toestemming
Een host- of poortscan op een netwerk dat je niet beheert, of waarvoor je geen schriftelijke toestemming hebt, kan een overtreding zijn en alarmen veroorzaken. Stap 1 tot 5 zijn passief of bevragen alleen je eigen configuratie; stap 6 en 7 scannen en vragen dus eerst akkoord.
:::

## Overview

| Stap | Vraag | Windows | Linux | Let op |
| :--- | :--- | :--- | :--- | :--- |
| [1. Eigen configuratie](#stap-configuratie) | Welk IP, masker, gateway, DNS? | `ipconfig /all` | `ip a`, `ip route` | Een adres van `169.254.x.x` betekent geen DHCP |
| [2. Bereikbaarheid](#stap-bereik) | Gateway, DNS en internet? | `ping`, `nslookup` | `ping`, `dig` | Eerst lokaal, dan buiten |
| [3. Buren](#stap-buren) | Wie heb ik net gezien? | `arp -a` | `ip neigh` | Alleen wie je al sprak |
| [4. Pad](#stap-pad) | Hoe ga ik naar buiten? | `tracert` | `traceroute` | Privé-adressen zijn interne routers |
| [5. Luisteren](#stap-luisteren) | Welk verkeer is er zonder dat ik iets stuur? | Wireshark | `tcpdump` | Broadcast, ARP, DHCP, LLDP |
| [6. Hosts zoeken](#stap-hosts) | Wie zit er in het subnet? | `nmap -sn` | `nmap -sn` | Alleen met toestemming |
| [7. Diensten](#stap-diensten) | Wat draait er op een host? | `nmap` | `nmap` | Alleen met toestemming |
| [8. Vastleggen](#stap-vastleggen) | Wat heb ik gevonden? | | | Tijdstip, bron, commando |

## Steps

### 1. Lees je eigen configuratie {#stap-configuratie}

| Wat | Windows | Linux |
| :--- | :--- | :--- |
| Adres, masker, gateway, DNS, DHCP-server | `ipconfig /all` | `ip a` en `ip route` |
| DNS-server | `ipconfig /all` | `resolvectl status` of `cat /etc/resolv.conf` |
| Routeringstabel | `route print` | `ip route` |
| Eigen MAC-adres | `ipconfig /all` (*Physical Address*) | `ip link` |

Uit de configuratie volgt het subnet. Bij `10.10.10.15/24` is het netwerk `10.10.10.0/24`: 254 mogelijke hosts. Zie [IP-adressering](/networking/ip-addressing-basics). Heeft de host `169.254.x.x`, dan kreeg hij geen antwoord van een DHCP-server. Zie [DHCP](/networking/dhcp-basics).

### 2. Test de bereikbaarheid {#stap-bereik}

Werk van dichtbij naar ver, zoals in [Netwerk ligt plat](/guides/network-outage):

1. De gateway: `ping <gateway>`
2. Een extern IP-adres: `ping 203.0.113.1` (gebruik een adres dat in jouw omgeving is toegestaan)
3. Een naam: `nslookup <naam>` of `dig <naam>`

Faalt stap 1, dan zit het probleem lokaal; faalt alleen stap 3, dan is het DNS. Zie [DNS](/networking/dns-basics).

### 3. Bekijk de buren {#stap-buren}

De ARP-cache bevat de hosts waarmee je zojuist verkeer had, met hun MAC-adres. Het zegt iets over wie er is, niet over alles.

| Windows | Linux |
| :--- | :--- |
| `arp -a` | `ip neigh` |

Zoek het MAC-adres van de gateway. Zie je daarvoor twee verschillende MAC's, dan is er mogelijk ARP-spoofing. Zie [MAC address](/networking/mac-address) en [Switching](/networking/switching-basics).

### 4. Volg het pad naar buiten {#stap-pad}

| Windows | Linux |
| :--- | :--- |
| `tracert 203.0.113.1` | `traceroute 203.0.113.1` |

Het eerste hop is de gateway. Adressen in `10.0.0.0/8`, `172.16.0.0/12` en `192.168.0.0/16` zijn interne routers, zie [NAT](/networking/nat). Een traceroute die na de gateway stopt, wijst op filtering.

### 5. Luister passief {#stap-luisteren}

Een capture zonder iets te sturen laat veel zien: wie broadcast, welke DHCP-server antwoordt, welke apparatuur zichzelf aankondigt.

| Doel | Commando of filter |
| :--- | :--- |
| ARP, DHCP en broadcast | `tcpdump -n -i eth0 'arp or udp port 67 or udp port 68'` |
| Naamdiensten (mDNS, NetBIOS, LLMNR) | `tcpdump -n -i eth0 'udp port 5353 or udp port 137 or udp port 5355'` |
| Switch- of apparaatinformatie (LLDP) | `tcpdump -n -i eth0 -e ether proto 0x88cc` |
| Alleen broadcast | Wireshark: `eth.dst == ff:ff:ff:ff:ff:ff` |

Een DHCP-offer toont de DHCP-server, de gateway en het DNS-adres. Twee verschillende DHCP-servers is een **rogue DHCP**. Zie [DHCP](/networking/dhcp-basics) en [Packet capture](/tools/packet-capture).

### 6. Zoek hosts (met toestemming) {#stap-hosts}

Een *host discovery* stuurt een ARP-verzoek of ping naar elk adres in het subnet en toont wie antwoordt.

```bash
nmap -sn 10.10.10.0/24
```

`-sn` voert alleen host discovery uit, geen poortscan. In het eigen subnet gebruikt Nmap ARP, wat betrouwbaarder is dan ping. Zie [Nmap](/tools/nmap-basics).

### 7. Zoek diensten (met toestemming) {#stap-diensten}

Scan één host of een kleine groep, niet het hele netwerk.

```bash
nmap -sV 10.10.10.20
```

`-sV` probeert de dienst en versie te herkennen. Vergelijk de uitkomst met wat je verwacht: een onverwachte open poort, zoals Telnet of RDP, is een bevinding. Zie [Ports & protocols](/networking/ports-and-protocols).

### 8. Leg vast wat je vond {#stap-vastleggen}

Noteer per bevinding: tijdstip (met tijdzone), vanaf welke host, welk commando en de uitkomst. Maak er een kaartje van: subnet, gateway, DNS, DHCP-server, gevonden hosts. Zie [Security ticketing](/soc/security-ticketing).

## Checklist

- [ ] Toestemming om te scannen is vastgelegd, of er is alleen passief gewerkt.
- [ ] Eigen IP, masker, gateway, DNS en DHCP-server zijn genoteerd.
- [ ] Gateway, DNS en een extern adres zijn getest.
- [ ] De ARP-cache is bekeken en het MAC van de gateway genoteerd.
- [ ] Er is een passieve capture gemaakt (ARP, DHCP, broadcast).
- [ ] Hosts en diensten zijn alleen binnen de afgesproken scope onderzocht.
- [ ] Onverwachte hosts, poorten of DHCP-servers zijn gemeld.
- [ ] Alles staat met tijdstip in het ticket.

## Related

- [Netwerk ligt plat](/guides/network-outage) en [Website of dienst onbereikbaar](/guides/service-unreachable).
- [IP-adressering](/networking/ip-addressing-basics), [DHCP](/networking/dhcp-basics), [DNS](/networking/dns-basics).
- [Nmap](/tools/nmap-basics) en [Packet capture](/tools/packet-capture).
- [Verdacht netwerkverkeer analyseren](/guides/pcap-analysis).

## References

- [Nmap Reference Guide: host discovery](https://nmap.org/book/man-host-discovery.html) en [`-sV`, service detection](https://nmap.org/book/man-version-detection.html).
- [tcpdump man page](https://www.tcpdump.org/manpages/tcpdump.1.html): filters en `-e`.
- [ip man page](https://man7.org/linux/man-pages/man8/ip.8.html), [ipconfig](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig) en [arp](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/arp) op Microsoft Learn.
- [RFC 3927, Link-Local addresses (169.254.0.0/16)](https://www.rfc-editor.org/rfc/rfc3927).
- [RFC 1918, Private address space](https://www.rfc-editor.org/rfc/rfc1918).

*[DHCP]: Dynamic Host Configuration Protocol: deelt automatisch IP-adressen uit
*[LLDP]: Link Layer Discovery Protocol: apparaten kondigen zichzelf aan op laag 2
