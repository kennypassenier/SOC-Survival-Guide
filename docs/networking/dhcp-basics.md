---
aside: false
---

# DHCP: een adres krijgen <Badge type="info" text="Networking" /> <Badge type="tip" text="Animatie" />

Hoe een host aan zijn adres, gateway en DNS-server komt, hoe een lease verloopt en wat je in een capture ziet als het misgaat.

## Concepts

### Waarom DHCP
Bijna elke laptop, telefoon en VM krijgt zijn adres van een DHCP-server (*Dynamic Host Configuration Protocol*). Werkt DHCP niet, dan heeft een host geen adres, of een adres in `169.254.0.0/16`, en lijkt "het netwerk" stuk. Wie de vier berichten en de lease kent, ziet in een capture of de client vraagt, of er een server antwoordt, en wie.

### DORA: vier berichten
| Bericht | Van → naar | Wat er gebeurt |
| :--- | :--- | :--- |
| **D**iscover | `0.0.0.0:68` → `255.255.255.255:67`, broadcast | De client heeft nog geen adres en roept het hele LAN toe. |
| **O**ffer | server → het nieuwe adres, unicast | Elke server die de Discover hoort, mag een adres aanbieden. |
| **R**equest | `0.0.0.0:68` → `255.255.255.255:67`, broadcast | De client kiest één aanbod en noemt de gekozen server in optie 54. Andere servers trekken hun aanbod in. |
| **A**CK | server → het nieuwe adres, unicast | De server bevestigt. De lease begint. |

Alle vier de berichten dragen dezelfde **xid**: een willekeurig getal waarmee de client een antwoord aan zijn vraag koppelt, zoals het ID bij DNS. Op de server luistert UDP-poort 67, op de client poort 68.

::: tip Eerst controleren, dan aanbieden
Een server hoort te controleren of een adres vrij is voor hij het aanbiedt (RFC 2131). dnsmasq doet dat met een ARP-vraag en een ping, wat ongeveer drie seconden kost. De client controleert daarna zelf met drie ARP-probes (`who-has <adres> tell 0.0.0.0`, RFC 5227). Antwoordt iemand, dan weigert hij het adres met een DHCPDECLINE.
:::

### Opties
| Optie | Naam | Wat er in staat |
| :--- | :--- | :--- |
| 53 | DHCP Message Type | Discover, Offer, Request, ACK (en NAK, Decline, Release). |
| 54 | Server Identifier | Welke server antwoordt, en welke de client kiest. |
| 51 | IP Address Lease Time | Hoe lang het adres geldt. |
| 58 / 59 | Renewal Time (T1) / Rebinding Time (T2) | Wanneer de client verlengt en herbindt. |
| 1 / 28 | Subnet Mask / Broadcast Address | Het netwerk waarin de client zit. |
| 3 | Router | De gateway (default route). |
| 6 | Domain Name Server | De DNS-server. |
| 12 / 61 | Hostname / Client Identifier | Naam en identiteit van de client. |
| 50 | Requested IP Address | Het adres dat de client wil, in de Request. |

### De lease: T1, T2 en het einde
Een DHCP-adres is geleend. De server geeft het voor een vaste tijd, de lease, en de client moet het op tijd verlengen.

| Moment | Wat de client doet | Standaard |
| :--- | :--- | :--- |
| **T1**, verlengen (*renewing*) | Een Request als **unicast** naar de server die de lease gaf. | 0,5 × de lease |
| **T2**, herbinden (*rebinding*) | Geen antwoord sinds T1: een Request als **broadcast**, zodat elke server kan antwoorden. | 0,875 × de lease |
| Einde van de lease | Nog steeds geen ACK: het adres vervalt en de client begint opnieuw met een Discover. | 1 × de lease |

De server kan T1 en T2 zelf meegeven met optie 58 en 59: dnsmasq deed dat bij een lease van 120 seconden met 60 en 105. T1 en T2 tellen volgens RFC 2132 vanaf het toekennen van het adres. In de meting telde dhcpcd 10.1.0 vanaf het moment dat hij het adres op de interface zette, na de ARP-probe, terwijl de server vanaf het ACK rekent: de server eindigt de lease dus vijf seconden eerder.

Krijgt de client na het einde nog steeds geen antwoord, dan geeft hij zichzelf na ongeveer tien seconden een **link-local adres** in `169.254.0.0/16` (IPv4LL). Op een laptop is dat de melding "beperkte verbinding". Een host zonder release (uitgezet, kabel eruit) houdt zijn adres bezet tot het einde van de lease; een verlopen lease valt bij dnsmasq pas weg bij het opnieuw inlezen van het leasebestand.

### DHCP-relay
Een Discover is een broadcast, en een router stuurt geen broadcasts door. Een bedrijf heeft één of twee DHCP-servers voor tientallen VLAN's en subnetten, dus draait de router een **relay** (op Cisco: `ip helper-address`). De relay vult het veld **giaddr** met zijn eigen adres in het klantnet en stuurt de vraag als unicast naar de server (`hops` wordt 1). De server kiest een adres uit de pool die bij giaddr hoort en antwoordt aan giaddr, poort 67: naar de relay, niet naar de client.

Een relay lost alleen het broadcastprobleem op. De verlenging bij T1 is een unicast van de client rechtstreeks naar de server en gaat dus niet via de relay: de router moet dat IP-verkeer doorsturen (forwarding), en de server heeft een route terug naar het klantnet nodig.

## Animatie

Volg een host van "geen adres" naar een werkende lease, zie wat er gebeurt als de server wegvalt, en wat er gebeurt met twee servers op één LAN. In het tweede scenario staat de server in een ander netwerk en doet de router de relay.

<PacketWizard scenario="dhcp" :tabs="['dhcp','dhcp-relay']" />

## Vijf storingen herkennen
Vijf storingen, en wat je waar ziet.

| Storing | Capture bij de client | Log van de server | Wat de client doet |
| :--- | :--- | :--- | :--- |
| **a. geen server** | alleen Discovers (na 0, 4, 13 en 28 s) | (geen server) | na ongeveer 10 s een adres in `169.254.0.0/16` |
| **b. twee servers** | twee Offers op één Discover | elke server logt zijn eigen Offer | neemt de eerste Offer; niet reproduceerbaar welke |
| **c. volle pool** | alleen Discovers, geen Offer en geen NAK | `no address available` | zoals bij a |
| **d. adresconflict** | ARP en ping van de server, het adres is bezet | `no address available`, of DHCPDECLINE en meteen weer een Offer | weigert het adres en begint na 1 s opnieuw |
| **e. oude lease, ander subnet** | Requests voor het oude adres zonder antwoord | niets; met `--dhcp-authoritative` een DHCPNAK (`wrong network`) | na 5 s een Discover; met NAK meteen |

::: warning Een volle pool lijkt op "geen server"
Een DHCPNAK hoort bij een Request, niet bij een Discover: op een Discover zonder vrij adres zegt de server niets. In de capture zie je dan alleen Discovers, precies als bij een afwezige server. Alleen het log van de server (`no address available`) vertelt wat er aan de hand is.
:::

Bij een adresconflict met `--no-ping` weigerde de client het adres 28 keer in 30 seconden (28 DHCPDECLINE's en 28 Offers voor hetzelfde adres). Zo'n storm zie je in een capture als een snel herhaald Request, ARP-probe en Decline.

## Commands

De commando's met parameters staan in de referenties:

- [DHCP controleren](/scripting/bash#sh-dhcp) (Linux)
- [DHCP-gegevens](/scripting/powershell#ps-dhcp) (PowerShell)
- [DHCP vernieuwen](/scripting/cmd#cmd-dhcp) (CMD)
- [tcpdump & tshark](/scripting/bash#sh-capture-analyse): filter op `udp port 67 or udp port 68`

<<< @/snippets/bash/netdiag.sh#netdiag-dhcp{bash}

::: code-group

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-dhcp{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#netdiag-cmd-dhcp{cmd} [CMD]

:::

## SOC use

- **Een tweede DHCP-server is een bevinding.** Een client kiest de eerste Offer en weet niet wie de juiste server is. Een nep-DHCP-server kan zo een foute gateway of DNS-server uitdelen en verkeer omleiden. Zie je in een capture twee verschillende Server-ID's (optie 54) op hetzelfde LAN, dan is er een tweede server.
- **Een uitgeputte pool** (starvation) is zichtbaar als `no address available` in het log en als clients met een `169.254`-adres. Een aanvaller kan de pool leegtrekken met Discovers vanaf verzonnen MAC-adressen en daarna zelf servers spelen.
- **Een DHCPDECLINE-storm** wijst op een adresconflict: een host met een vast adres binnen de pool.
- **Leases zijn bewijs.** Het leasebestand of het DHCP-log koppelt een IP-adres op een tijdstip aan een MAC-adres en een hostnaam. Zonder die koppeling kun je een alert op een IP-adres niet aan een apparaat hangen.
- **Verdediging:** DHCP-snooping op de switch (alleen aangewezen poorten mogen een server zijn) en een inventaris van DHCP-servers.
- **Stappenplan:** [Netwerk ligt plat, stap 3](/guides/network-outage#stap-dhcp) bij een host zonder adres, en [Verdacht netwerkverkeer, stap 6](/guides/pcap-analysis#stap-dhcp) bij een tweede server.

## References

* **Interne referenties:** [DNS-basics](/networking/dns-basics) (DHCP geeft de DNS-server door), [IP-adressering](/networking/ip-addressing-basics), [Switching & L2-aanvallen](/networking/switching-basics) en [Packet capture](/tools/packet-capture).
* **Standaarden:**
  * [RFC 2131: Dynamic Host Configuration Protocol](https://datatracker.ietf.org/doc/html/rfc2131) en [RFC 2132: DHCP-opties](https://datatracker.ietf.org/doc/html/rfc2132).
  * [RFC 1542: relay agents](https://datatracker.ietf.org/doc/html/rfc1542) en [RFC 5227: IPv4 Address Conflict Detection](https://datatracker.ietf.org/doc/html/rfc5227).
* **Meetgegevens:** dnsmasq 2.91 als server, dhcpcd 10.1.0 als client, Debian 13, gemeten op 26 november 2026.

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[DHCP]: Dynamic Host Configuration Protocol: kent automatisch IP-adres, gateway en DNS-server toe
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[DORA]: De vier berichten van DHCP: Discover, Offer, Request en ACK
*[VLAN]: Virtual LAN: een logische scheiding van een netwerk op layer 2
