---
aside: false
---

# Switching & L2-aanvallen <Badge type="info" text="Networking" /> <Badge type="tip" text="Animatie" />

Hoe een switch leert en doorstuurt, hoe VLAN's, trunks, spanning tree en EtherChannel werken, en hoe aanvallers laag 2 misbruiken: ARP-spoofing, MAC-flooding en een lus.

## Concepts

### Een switch leert MAC-adressen
Een switch kijkt naar het **bron-MAC** van elk frame en onthoudt aan welke poort dat adres hangt (de MAC-adrestabel). Voor het **doel-MAC** zoekt hij de poort op:

- **Bekend:** het frame gaat alleen naar die poort.
- **Onbekend of broadcast:** het frame gaat naar alle andere poorten (*flooding*).

Zo leert een switch tijdens het verkeer en heeft een gebruiker er niets van door. Op Linux is een switch een **bridge**: `bridge fdb show` toont de MAC-adrestabel.

### VLAN's en trunks
Eén fysieke switch kan meerdere logische netwerken dragen.

| Begrip | Wat het is |
| :--- | :--- |
| **Access-poort** | Hoort bij één VLAN. De computer weet niets van VLAN's. |
| **Trunk** | Draagt meerdere VLAN's over één kabel. Elk frame krijgt een **tag** (802.1Q) met het VLAN-nummer. |
| **Router-on-a-stick** | Een router met één kabel naar de trunk en per VLAN een subinterface met een eigen adres. Wie tussen VLAN's wil, heeft een router nodig. |

Op een trunk zie je met `tcpdump -e` de tag, en dus welk pakket bij welk VLAN hoort. Een ping tussen twee VLAN's komt twee keer langs op de kabel naar de router: heen met de tag van het ene VLAN, terug met die van het andere. De TTL gaat er daarbij één af, doordat de router het doorstuurt (64 binnen het VLAN, 63 naar een ander).

### Spanning tree en lussen
Twee kabels tussen dezelfde switches geven een lus. Een Ethernet-frame heeft geen TTL, dus een broadcast blijft eindeloos rondgaan: een **broadcast storm** van honderdduizenden frames per seconde, door één ARP-vraag. Spanning tree (STP) snijdt de lus door op één plek.

- De bridge met de **laagste prioriteit** wordt de **root** (standaard 32768; bij gelijke prioriteit wint het laagste MAC-adres, dus willekeurig).
- Eén poort gaat op **blocking** en ligt als reserve klaar. `bridge link` toont de status per poort.
- Een nieuwe poort doorloopt klassiek STP (802.1D) eerst **listening** en dan **learning**, elk 15 seconden: ongeveer 30 seconden voor verkeer doorgaat. Echte switches gebruiken meestal RSTP en herstellen sneller.

### EtherChannel (link aggregation)
Met link aggregation (Cisco: EtherChannel, standaard: 802.3ad of LACP) worden twee kabels tussen dezelfde switches één logische link. Beide kabels dragen verkeer, en breekt er één, dan loopt het verkeer zonder onderbreking over de andere. Spanning tree ziet de bundel als één kabel en blokkeert niets. Op Linux heet dit **bonding** (`bond0`), en de bond blijft aan zolang er minstens één kabel werkt.

## Animatie: spanning tree
Een driehoek van drie switches, zonder en met STP. Je ziet de broadcast storm, de keuze van de root, de poortstatussen en wat er gebeurt als een kabel breekt.

<PacketWizard scenario="stp" />

## L2-aanvallen
Laag 2 heeft geen authenticatie. De twee bekendste aanvallen gaan over de tabellen die je net zag.

### ARP-spoofing
ARP vertrouwt elk antwoord, ook als niemand een vraag stelde. Een aanvaller stuurt ongevraagde ARP-replies (*gratuitous ARP*) en vergiftigt zo de ARP-tabel van een ander:

1. h3 vertelt h1: "de gateway (10.10.0.1) is cccc".
2. h3 vertelt de gateway: "10.10.0.11 is cccc".
3. Met `ip_forward = 1` stuurt h3 alles door. De gebruiker merkt niets, en h3 leest mee (*man-in-the-middle*).

### MAC-flooding
De MAC-adrestabel is eindig. Een aanvaller stuurt duizenden frames met verzonnen bron-MAC's, en de tabel loopt vol met nepregels. De echte regels vallen weg of worden niet ververst. Een frame voor een onbekend MAC gaat dan naar alle poorten: de switch gedraagt zich als een hub, en de aanvaller ziet verkeer dat niet voor hem bedoeld is.

<PacketWizard scenario="arp-spoof" />

::: warning Dit scenario is een eigen uitwerking
De ARP- en MAC-tabellen en de korte MAC-namen komen uit de cursus *Netwerken met Linux*. De aanvallen zelf staan nog niet in de cursus (Security S2 is gepland), dus deze animatie is een eigen uitwerking op protocolniveau, niet gemeten.
:::

### Wat je ziet en hoe je het stopt
| Aanval | Wat je ziet | Verdediging |
| :--- | :--- | :--- |
| **ARP-spoofing** | Eén MAC-adres voor twee IP-adressen in een ARP-tabel; ARP-replies zonder voorafgaande request; een gateway die plotseling een ander MAC heeft. | Dynamic ARP Inspection (Cisco), ARP-filter in de bridge (Linux), een statische ARP-regel voor de gateway, VLAN's om de schade te beperken. |
| **MAC-flooding** | Een MAC-adrestabel die vol zit, duizenden nieuwe MAC's op één poort, onbekend unicastverkeer dat naar alle poorten gaat. | Port security: een maximum aantal MAC-adressen per poort en de poort sluiten bij overtreding. |
| **Een lus** | Een storm van honderdduizenden frames per seconde op één poort, MAC's die tussen poorten blijven springen, switches op 100 procent CPU. | Spanning tree (met BPDU guard op toegangspoorten), geen lussen bouwen. |

## Commands

De commando's met parameters staan in de referenties:

- [Switching, buurtabel & routes](/scripting/bash#sh-l2) (Linux: `bridge fdb`, `bridge link`, `bridge vlan`, `ip neigh`)
- [Captures lezen](/scripting/bash#sh-capture-analyse) (`tcpdump -e` toont VLAN-tags en MAC's)
- [IP-configuratie, buurtabel & routes](/scripting/powershell#ps-l2) (PowerShell) en [ipconfig, arp, route](/scripting/cmd#cmd-l2) (CMD)

<<< @/snippets/bash/netdiag.sh#netdiag-l2{bash}

::: code-group

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-l2{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#netdiag-cmd-l2{cmd} [CMD]

:::

## SOC use

- **Een ARP-tabel is een detectiebron.** Controleer op duplicaten (één MAC, meerdere IP's) en op wijzigingen van het MAC-adres van de gateway. Een IDS of SIEM kan ARP-replies tellen.
- **Verkeer dat je niet verwacht te zien.** Als een host verkeer vangt dat niet voor hem is, is er flooding: een volle tabel of een aanvaller.
- **Plotselinge uitval van ongeveer 30 seconden** na een kabelwissel past bij klassiek STP. Een lus (storm) is het tegenovergestelde: alles loopt vast.
- **Logs van switches** (poort omhoog of omlaag, port-security-overtredingen, ARP-inspectie) zijn vaak de eerste aanwijzing. Zonder die logs zie je laag 2 niet.

## References

* **Interne referenties:** [Netwerkapparatuur](/networking/network-device-basics), [OSI-model](/networking/osi-model) en [Packet lifecycle](/networking/packet-lifecycle).
* **Bron:** de cursus *Netwerken met Linux*, module 1 tot en met 4 (switch, VLAN's, spanning tree, EtherChannel); de STP-tijden zijn gemeten op Debian 13 (klassiek STP, convergentie ongeveer 32 seconden).

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[BPDU]: Bridge Protocol Data Unit: het bericht waarmee switches spanning tree onderhandelen
*[SIEM]: Security Information and Event Management: platform dat logs verzamelt en correleert
*[STP]: Spanning Tree Protocol: snijdt lussen in een switchnetwerk door op één plek een poort te blokkeren
*[TTL]: Time To Live: de teller in een IP-header die bij elke router met 1 daalt
*[VLAN]: Virtual LAN: een logische scheiding van een netwerk op layer 2
