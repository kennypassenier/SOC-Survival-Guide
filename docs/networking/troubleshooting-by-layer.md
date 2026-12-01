# Troubleshooting per laag: de beslisboom <Badge type="info" text="Networking" /> <Badge type="tip" text="Interactief" />

Van een melding van een gebruiker naar de laag waar de fout zit. Een aanvulling op [Network troubleshooting](/networking/network-troubleshooting-basics), met een interactieve beslisboom.

## Werkwijze

In een lab weet je steeds wat er zou gebeuren. In het echt begin je bij een melding. De werkwijze is dan altijd dezelfde:

1. **Van beneden naar boven**, één laag tegelijk. Een hogere laag onderzoeken terwijl de kabel los zit, kost uren.
2. **Meten, niet raden.** Elke stap heeft een commando dat een antwoord geeft.
3. **Eerst bewijs, dan pas veranderen.** Verander nooit meerdere lagen tegelijk en niets voordat je kunt aanwijzen waar de fout zit.
4. **Een capture is de scheidsrechter.** Wat er werkelijk over de lijn gaat, zegt meer dan wat een programma meldt.

### De vragen per laag

| Laag | Vraag | Linux | PowerShell | Cisco |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Staat de link aan, en komen er fouten of drops? | `ip -s link show <poort>` | `Get-NetAdapterStatistics` | `show interfaces` |
| 2 | Kent de switch het MAC-adres, en het buuradres? | `bridge fdb show`, `ip neigh` | `Get-NetNeighbor` | `show mac address-table`, `show ip arp` |
| 3 | Welke route en welk bronadres kiest de kernel? | `ip route get <adres>` | `Get-NetRoute` | `show ip route` |
| 3 | Waar valt een pakket weg onderweg? | `traceroute -n`, `mtr -n` | `Test-NetConnection -TraceRoute` | `traceroute` |
| 4 | Luistert er iets op de poort? | `ss -tlnp` | `Get-NetTCPConnection -State Listen` | `show tcp brief` |
| alle | Wat gaat er werkelijk over de lijn? | `tcpdump -l -nn -i <poort>` | `pktmon` | `debug`, SPAN |

## De beslisboom

Beantwoord de vragen met ja of nee. Bij elke vraag staat het commando om het antwoord te vinden, in Linux, PowerShell en CMD. De uitkomst wijst naar de laag en naar de pagina met meer uitleg.

<DecisionTree />

## Van symptoom naar vermoeden

Sommige symptomen wijzen meteen naar een plek. Dit is een snelle gids; de beslisboom hierboven is de zorgvuldige manier.

| Symptoom | Eerste vermoeden | Meer lezen |
| :--- | :--- | :--- |
| Adres begint met `169.254` | Geen DHCP-antwoord | [DHCP](/networking/dhcp-basics) |
| Ping naar een IP werkt, naar een naam niet | DNS | [DNS](/networking/dns-basics) |
| `connection refused` op DNS | De verkeerde server of geen dienst | [DNS](/networking/dns-basics) |
| `timed out` op DNS | Een firewall of een weggevallen dienst | [DNS](/networking/dns-basics) |
| Kleine pakketten werken, grote overdrachten hangen | MTU black hole | [MTU & MSS](/networking/mtu-and-mss) |
| VPN staat op "Established" maar er gaat niets door | Routes, `AllowedIPs` of MTU | [Tunnels](/networking/tunnels-basics) |
| Alles loopt vast, switches op 100 procent CPU | Een lus (broadcast storm) | [Switching](/networking/switching-basics) |
| Ongeveer 30 seconden uitval na een kabelwissel | Klassiek spanning tree | [Switching](/networking/switching-basics) |
| Eén MAC-adres bij twee IP-adressen | ARP-spoofing | [Switching](/networking/switching-basics) |
| Ongeveer 4 seconden uitval met een Master-overname | VRRP | [Routering](/networking/routing-basics) |
| Een prefix van ons verschijnt bij een ander AS | Hijack of route leak | [BGP](/networking/bgp-and-the-internet) |

## SOC use

- **Eerst uitsluiten, dan escaleren.** Veel "incidenten" zijn een kabel, een lease of een MTU. Een snelle beslisboom spaart onderzoek, en laat zien welke laag je met zekerheid hebt uitgesloten.
- **Noteer wat je gemeten hebt.** Een ticket met "laag 1 en 2 gecontroleerd, DNS stil, vragen komen aan bij de server" is bruikbaar voor de volgende persoon.
- **Een onverklaarbare uitkomst is een signaal.** Past het patroon bij geen storing (bijvoorbeeld een gateway met een vervalst MAC-adres), dan is het geen storing meer.
- **Stappenplan:** [Netwerk ligt plat](/guides/network-outage) zet deze vragen in een vaste volgorde, met een afvinklijst voor het ticket.

## References

* **Interne referenties:** [Network troubleshooting](/networking/network-troubleshooting-basics), [OSI-model](/networking/osi-model), [Packet capture](/tools/packet-capture).
* **Werkwijze:** van beneden naar boven, één laag tegelijk, en alleen waarnemen tot je kunt aanwijzen waar de fout zit.

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[BGP]: Border Gateway Protocol: het protocol waarmee netwerken van verschillende organisaties routes uitwisselen, over TCP-poort 179
*[DHCP]: Dynamic Host Configuration Protocol: kent automatisch IP-adres, gateway en DNS-server toe
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[MSS]: Maximum Segment Size: de grootste hoeveelheid TCP-data in één segment, meestal de MTU min 40
*[MTU]: Maximum Transmission Unit: de grootste pakketgrootte die een link kan dragen, op Ethernet 1500 bytes
*[VPN]: Virtual Private Network: een versleutelde tunnel over een onvertrouwd netwerk
*[VRRP]: Virtual Router Redundancy Protocol: twee routers delen één virtueel gateway-adres, en de Backup neemt over als de Master uitvalt
