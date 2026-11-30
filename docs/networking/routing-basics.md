---
aside: false
---

# Routering, OSPF & een redundante gateway <Badge type="info" text="Networking" /> <Badge type="tip" text="Animatie" />

Hoe een router bepaalt waar een pakket heen gaat, het verschil tussen statische routes en OSPF, en hoe een gateway redundant wordt met VRRP.

## Concepts

### Een routeringstabel lezen
Een router (of een host) kiest per pakket de **meest specifieke route** die bij het doeladres past. Staat er geen, dan geldt de **default route** (`0.0.0.0/0`), de gateway. Op Linux toont `ip route` de tabel en `ip route get <adres>` welke route en welk bronadres de kernel voor één bestemming kiest. Een route met `proto dhcp` komt uit DHCP, `proto static` is met de hand gezet, `proto ospf` of `proto bgp` komt van een routeringsprotocol.

### Statisch of dynamisch
| | Statische routes | Dynamisch routeren (OSPF) |
| :--- | :--- | :--- |
| Wie bepaalt de routes | De beheerder, per router | De routers leren van elkaar |
| Bij een uitgevallen kabel | Blijft verwijzen naar de uitgevallen weg | Verdwijnt, en een andere weg komt erbij als die er is |
| Onderhoud | Elke wijziging op elke router | Alleen nieuwe netwerken aanmelden |

Zonder routes kennen routers alleen hun eigen kabels (*directly connected*). Met statische routes of OSPF leren ze ook de netwerken erachter.

### OSPF in vijf stappen
OSPF is een *link-state*-protocol: elke router beschrijft zijn eigen kabels en kosten in een **LSA** (*link-state advertisement*), de routers wisselen die uit tot ze allemaal dezelfde database hebben, en elke router rekent daaruit zelf de kortste weg uit. Dit werkt in de cursus met FRR: `ospfd` rekent, `zebra` zet de routes in de kernel.

Een buur doorloopt vaste toestanden voor hij voor routes wordt gebruikt:

| Toestand | Wat er gebeurd is |
| :--- | :--- |
| `Down` | Nog niets van de buur gehoord, of niet meer (Dead Time verlopen). |
| `Init` | Een Hello van de buur ontvangen, maar daarin staat de eigen router-ID nog niet. |
| `2-Way` | De eigen router-ID staat in de Hello van de buur: ze horen elkaar in twee richtingen. |
| `ExStart` | De twee spreken af wie de uitwisseling leidt (de hoogste router-ID). |
| `Exchange` | Ze beschrijven elkaar hun database met DBD-berichten (alleen de koppen van de LSA's). |
| `Loading` | Ze vragen de LSA's op die ze missen (LSR) en krijgen die (LSU). |
| `Full` | De databases zijn gelijk. Pas nu gebruikt OSPF de buur voor zijn routes. |

De vijf berichten (veld *type* in elk OSPF-bericht): **1** Hello (elke 10 seconden), **2** Database Description, **3** Link State Request, **4** Link State Update, **5** Link State Acknowledgment.

::: tip Waar een buur blijft hangen, zegt waar het misgaat
Blijft een buur op `Init`, dan hoort de ander jouw Hello niet. Blijft hij op `ExStart` of `Exchange`, dan lukt het uitwisselen van de database niet, vaak door een verschil in MTU (zie [MTU & MSS](/networking/mtu-and-mss)). Een streepje na `Full` betekent dat er op een point-to-point-kabel geen designated router is.
:::

### Welke route wint?
Een router kan meerdere routes naar dezelfde bestemming kennen. Hij kiest de route met de laagste **administratieve afstand**; pas bij gelijke afstand telt de metriek (bij OSPF de kost).

| Bron | Administratieve afstand |
| :--- | :--- |
| Directly connected | 0 |
| Statische route | 1 |
| eBGP | 20 |
| OSPF | 110 |

Een statische route (afstand 1) wint dus van OSPF (110), ook als ze naar dezelfde buur wijst. De OSPF-route blijft in de RIB staan als reserve en komt terug in de kernel zodra de statische route weg is. Op Cisco gelden dezelfde getallen. In `show ip route` betekent `O>*` een OSPF-route die gekozen (`>`) en in de kernel gezet (`*`) is.

### Wat gebeurt er als een kabel breekt?
In de cursus stonden drie routers op een rij. Na een breuk verdwenen de routes naar de kabel en de loopback van de overkant uit de tabel van r1, met twee `Deleted`-regels in `ip monitor route`. Een andere weg was er niet. Na het herstel kwamen ze terug: de kabelroute na ongeveer 5 seconden, de loopback na ongeveer 15 seconden, omdat die pas telt als de buren weer op `Full` staan. Had het lab een ring gehad, dan was direct na de `Deleted`-regels de route via de andere weg verschenen.

## Redundante gateway: VRRP
Een host heeft één gateway. Valt die router uit, dan is het netwerk weg. Met VRRP (*Virtual Router Redundancy Protocol*) delen twee routers één **virtueel adres** en een **virtueel MAC-adres** (`00:00:5e:00:01:<groep>`). De router met de hoogste prioriteit is de **Master** en beantwoordt ARP voor dat adres. De andere is **Backup**. De Master stuurt elke seconde een advertisement naar `224.0.0.18`. Hoort de Backup 3,6 seconden niets (de *Master Down Interval*: drie maal het interval plus een stukje afhankelijk van de prioriteit), dan neemt hij over en stuurt een **gratuitous ARP** zodat de switch het virtuele MAC achter de nieuwe poort leert. De client hoeft niets te veranderen: zijn ARP-tabel bevat nog steeds hetzelfde MAC.

<PacketWizard scenario="vrrp" />

## Commands

De commando's met parameters staan in de referenties:

- [Switching, buurtabel & routes](/scripting/bash#sh-l2): `ip route`, `ip route get`
- [Tunnels & routering (FRR)](/scripting/bash#sh-tunnels): `vtysh -c 'show ip ospf neighbor'`, `show vrrp`
- [IP-configuratie, buurtabel & routes](/scripting/powershell#ps-l2) (PowerShell: `Get-NetRoute`) en [ipconfig, arp, route](/scripting/cmd#cmd-l2) (CMD: `route print`)

<<< @/snippets/bash/netdiag.sh#netdiag-frr{bash}

## SOC use

- **Een onverwachte route is een bevinding.** Vergelijk de tabel met wat je verwacht. Een nieuwe default route, een route met een ongebruikelijke next hop of een route die plotseling naar een andere router wijst, past bij omleiding van verkeer.
- **Een onverwachte OSPF-buur** (een host of apparaat dat meedoet in het protocol) kan routes injecteren. Beveilig OSPF met authenticatie en zet het alleen aan op de interfaces waar het hoort.
- **VRRP zonder authenticatie of een tweede Master** met een hogere prioriteit kan al het verkeer van een LAN overnemen. Een gratuitous ARP met het virtuele MAC vanaf een onbekende poort is verdacht.
- **Uitval van ongeveer 4 seconden** met een Master-overname in het log is normaal gedrag; herhaalde overnames wijzen op een instabiele link of een tweede apparaat dat meedoet.

## References

* **Interne referenties:** [BGP & het internet](/networking/bgp-and-the-internet), [MTU & MSS](/networking/mtu-and-mss), [Netwerkapparatuur](/networking/network-device-basics) en [IP-adressering](/networking/ip-addressing-basics).
* **Standaarden:** [RFC 2328: OSPF versie 2](https://datatracker.ietf.org/doc/html/rfc2328) en [RFC 5798: VRRP versie 3](https://datatracker.ietf.org/doc/html/rfc5798).
* **Bron van de metingen:** de cursus *Netwerken met Linux*, module 5 tot en met 7 (FRR 10.3, VRRPv3, Debian 13, gemeten op 26 november 2026).

*[RIB]: Routing Information Base: de tabel met alle routes die een router kent, ook de routes die hij niet kiest.
*[FIB]: Forwarding Information Base: de routes die de router daadwerkelijk gebruikt om pakketten door te sturen.
*[LSA]: Link-State Advertisement: een stuk OSPF-informatie over een router, zijn kabels en kosten.

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[BGP]: Border Gateway Protocol: het protocol waarmee netwerken van verschillende organisaties routes uitwisselen, over TCP-poort 179
*[DHCP]: Dynamic Host Configuration Protocol: kent automatisch IP-adres, gateway en DNS-server toe
*[MSS]: Maximum Segment Size: de grootste hoeveelheid TCP-data in één segment, meestal de MTU min 40
*[MTU]: Maximum Transmission Unit: de grootste pakketgrootte die een link kan dragen, op Ethernet 1500 bytes
*[OSPF]: Open Shortest Path First: een link-state routeringsprotocol binnen één netwerk
*[VRRP]: Virtual Router Redundancy Protocol: twee routers delen één virtueel gateway-adres, en de Backup neemt over als de Master uitvalt
