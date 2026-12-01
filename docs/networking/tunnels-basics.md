---
aside: false
---

# Tunnels: WireGuard, IPsec & VXLAN <Badge type="info" text="Networking" /> <Badge type="tip" text="Animatie" />

Hoe een tunnel een pakket in een pakket pakt, wat je er van buiten van ziet en wat het kost aan pakketgrootte. Een verdieping op de [VPN-basics](/networking/vpn-basics).

## Concepts

### Onderlaag en overlay
Een tunnel werkt over een bestaand netwerk.

- **Onderlaag:** het netwerk waar de tunnel overheen loopt. De twee routers moeten elkaar bereiken (hier `10.150.1.0/30` en `10.150.2.0/30`, met een router in het midden die zich gedraagt als het internet).
- **Overlay:** het netwerk dat je eroverheen legt, hier de tunnel `wg0` met `10.200.0.0/30`. Voor de hosts lijkt het of de twee LAN's één router verder liggen.

Zonder tunnel gaat een pakket naar een privé-adres verloren: het internet kent `10.102.0.0/24` niet en gooit het weg, zonder melding (een unreachable zou naar een privé-adres moeten). De onderlaag werkt dus wel, maar alleen tussen de routers zelf. Precies wat een tunnel nodig heeft.

### De drie tunnels naast elkaar
| | **WireGuard** | **IPsec (IKEv2)** | **VXLAN** |
| :--- | :--- | :--- | :--- |
| Wat het vervoert | IP-pakketten | IP-pakketten | Ethernet-frames (laag 2) |
| Versleuteld | Ja | Ja | Nee |
| Verkeer buiten | UDP 51820 | IKE: UDP 500 (en 4500); data: ESP, IP-protocol 50 | UDP 4789, met het VNI |
| Overhead | 60 bytes (MTU 1420) | 54 tot 57 bytes ESP | 50 bytes (MTU 1450) |
| Beheer | Sleutels, peers en `AllowedIPs` | IKE-onderhandeling, SA's, PSK of certificaten | Alleen de tunnelpunten en het VNI |
| Draait in | De kernel, zonder eigen proces | Kernel (xfrm) plus `charon` voor de afspraken | De kernel |

### WireGuard
WireGuard zit in de kernel en heeft geen eigen proces: de UDP-socket (poort 51820) opent in de namespace waar je `wg0` maakte. De tunnel is stil zolang er geen verkeer is: geen handshake, geen `latest handshake`. Het eerste pakket naar een netwerk achter de tunnel zet de handshake in gang: type 1 (190 bytes) en type 2 (134 bytes). Het verkeer zelf heeft type 4. Een ping van 84 bytes wordt zo 170 bytes UDP.

**AllowedIPs** werkt als filter in twee richtingen: WireGuard zoekt de peer bij het doeladres in de AllowedIPs en vindt hij die niet, dan gaat het pakket de tunnel niet in en krijgt de afzender een unreachable (op een programma: `Required key not available`). Route en AllowedIPs moeten dus kloppen met elkaar.

### IPsec met IKEv2
IPsec heeft twee delen: **IKE** onderhandelt, de **kernel** versleutelt.

1. **IKE_SA_INIT** (UDP 500, onversleuteld): r1 stelt algoritmen voor (SA), stuurt zijn Diffie-Hellman-waarde (KE) en een nonce; r2 kiest een voorstel. In de meting 966 en 322 bytes.
2. **IKE_AUTH** (versleuteld): beide kanten bewijzen met de PSK wie ze zijn en onderhandelen de eerste **CHILD SA** (voorstel plus *traffic selectors*, TSi en TSr).
3. **ESP:** het verkeer zelf, als IP-protocol 50. Elk pakket draagt een **SPI** die de ontvanger zegt welke SA hij moet gebruiken: één SPI per richting.

`swanctl --list-sas` toont de IKE SA (`ESTABLISHED`) en de CHILD SA (`INSTALLED`, `TUNNEL`, `ESP:AES_GCM_16-128`) met hun SPI's. `ip xfrm state` toont dezelfde SPI's in de kernel.

**NAT-T:** staat er een NAT tussen de twee routers, dan kan ESP niet over IP-protocol 50 omdat een NAT geen poorten kent. IKE_AUTH en ESP gaan dan over **UDP 4500**. IKE_SA_INIT blijft op 500, en bevat de NAT-detectie. Een firewall die alleen UDP 500 en ESP toelaat, breekt IPsec achter een NAT.

### VXLAN
VXLAN pakt een compleet Ethernet-frame in een UDP-pakket naar poort 4789, met het **VNI** (netwerknummer) erbij. Het is een laag-2-tunnel zonder versleuteling of authenticatie. Wie meekijkt op de onderlaag ziet het volledige binnenframe. Bouw VXLAN daarom over een vertrouwd netwerk, of binnen IPsec of WireGuard.

## Animatie

Volg een pakket van h1 naar h2 zonder tunnel en daarna door WireGuard, IPsec en VXLAN. De tabellen tonen de routes, de WireGuard-peer met zijn handshake en de IPsec-SA's met hun SPI's.

<PacketWizard scenario="tunnels" />

## Commands

De commando's met parameters staan in de referenties:

- [Tunnels & routering](/scripting/bash#sh-tunnels): `wg show`, `swanctl --list-sas`, `ip xfrm`
- [Captures lezen](/scripting/bash#sh-capture-analyse): `tcpdump` en `tshark` op de onderlaag en op de tunnelinterface
- [IP-configuratie, buurtabel & routes](/scripting/powershell#ps-l2) (PowerShell: `Get-VpnConnection`, `Get-NetIPsecMainModeSA` staan bij de [netwerkcmdlets](/scripting/powershell#ps-netwerkcmdlets))

<<< @/snippets/bash/netdiag.sh#netdiag-tunnels{bash}

## Pakketgrootte
Een tunnel voegt bytes toe, en zo wordt de grootste pakketgrootte kleiner dan 1500. Zie [MTU & MSS](/networking/mtu-and-mss) voor het gevolg (en voor het zwarte gat dat ontstaat als de ICMP-melding wegvalt).

| Tunnel | Overhead | Gevolg |
| :--- | :--- | :--- |
| WireGuard | 60 bytes aan het grootste pakket (1420 wordt 1480) | MTU van `wg0`: 1420, met 20 bytes marge |
| IPsec ESP, tunnelmodus, AES-GCM | 54 tot 57 bytes, in stappen van 4 | Het grootste binnenpakket is 1446 bytes, zonder marge |
| VXLAN | 50 bytes | MTU van de VXLAN-interface: 1450 |

## SOC use

- **Wat je van buiten ziet, is beperkt.** Op de onderlaag zie je alleen wie met wie praat, hoeveel en hoe vaak. Voor WireGuard is dat UDP 51820 tussen twee vaste adressen, voor IPsec UDP 500, 4500 en ESP, voor VXLAN UDP 4789. Gelijkmatige pakketten naar een vaste bestemming kunnen een tunnel zijn die niemand heeft aangemeld.
- **Een onverwachte tunnel is een bevinding.** Een host met een `wg0`-interface, een onbekende strongSwan-verbinding of VXLAN naar een extern adres kan data wegsluizen langs jullie inspectie.
- **Een tunnel versleutelt wat erin zit, niet wie praat.** Daarom werken de logs aan de rand (firewall, flows) ook met tunnels: je ziet het volume en de bestemming.
- **Controleer de endpoints.** Voor WireGuard de `AllowedIPs` (staat er `0.0.0.0/0`, dan gaat al het verkeer door de tunnel), voor IPsec de traffic selectors en de PSK-sterkte.
- **VXLAN zonder versleuteling** op een netwerk waar anderen meekijken, maakt het binnenverkeer leesbaar.
- **Stappenplan:** [VPN-tunnel werkt niet](/guides/vpn-tunnel) loopt van de onderlaag tot de MTU door een tunnel die niet werkt.

## References

* **Interne referenties:** [VPN-basics](/networking/vpn-basics), [MTU & MSS](/networking/mtu-and-mss), [Routering](/networking/routing-basics) en [Firewalls](/security/firewall-basics).
* **Standaarden:** [RFC 7296: IKEv2](https://datatracker.ietf.org/doc/html/rfc7296), [RFC 4303: ESP](https://datatracker.ietf.org/doc/html/rfc4303), [RFC 7348: VXLAN](https://datatracker.ietf.org/doc/html/rfc7348) en het [WireGuard-protocol](https://www.wireguard.com/protocol/).
* **Meetgegevens:** WireGuard, IPsec en VXLAN; strongSwan 6.0.1, Debian 13, gemeten op 25 en 26 november 2026.

*[SA]: Security Association: de afgesproken sleutels en algoritmen voor één richting of één tunnel.
*[SPI]: Security Parameter Index: een nummer op elk ESP-pakket dat zegt welke SA de ontvanger moet gebruiken.
*[ESP]: Encapsulating Security Payload: het IPsec-protocol dat de data versleutelt en authenticeert.
*[VNI]: VXLAN Network Identifier: het netwerknummer in een VXLAN-pakket.

*[AES]: Advanced Encryption Standard: het gangbare symmetrische versleutelingsalgoritme, meestal met een sleutel van 256 bit
*[ICMP]: Internet Control Message Protocol: foutmeldingen en diagnose, onder andere ping
*[IKE]: Internet Key Exchange: het protocol waarmee IPsec sleutels en parameters afspreekt
*[MSS]: Maximum Segment Size: de grootste hoeveelheid TCP-data in één segment, meestal de MTU min 40
*[MTU]: Maximum Transmission Unit: de grootste pakketgrootte die een link kan dragen, op Ethernet 1500 bytes
*[NAT]: Network Address Translation: vervangt private adressen en poorten door een publiek adres
*[VPN]: Virtual Private Network: een versleutelde tunnel over een onvertrouwd netwerk
*[VXLAN]: Virtual Extensible LAN: een tunnel die Ethernet-frames in UDP-pakketten (poort 4789) pakt, zonder versleuteling
