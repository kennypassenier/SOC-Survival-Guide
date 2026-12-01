---
aside: false
---

# MTU, MSS & het zwarte gat <Badge type="info" text="Networking" /> <Badge type="tip" text="Animatie" />

Waarom grote pakketten soms niet aankomen terwijl een ping slaagt, hoe Path MTU Discovery werkt en hoe je een MTU black hole herkent.

## Concepts

### MTU en MSS
De **MTU** (*Maximum Transmission Unit*) is de grootste IP-pakketgrootte die een link kan dragen: op Ethernet 1500 bytes. De **MSS** (*Maximum Segment Size*) is de grootste hoeveelheid TCP-data in één segment: de MTU min 40 bytes aan IP- en TCP-kop, dus 1460 op een link met MTU 1500.

| Begrip | Waarde | Wat het is |
| :--- | :--- | :--- |
| MTU | 1500 | Grootste pakket op de link. |
| IP- en ICMP-kop | 28 | 20 voor IP, 8 voor ICMP. Een `ping -s 1472` is 1500 bytes op de lijn. |
| MSS | 1460 | Grootste TCP-data per segment bij MTU 1500. |
| `DF` | vlag | *Don't Fragment*: een router mag het pakket niet knippen. |

### Path MTU Discovery
Een host weet niet hoe smal het pad is. Hij stuurt pakketten met de **DF-vlag** en laat de routers melden wanneer iets niet past. Een router die een te groot pakket niet kan doorsturen en het niet mag knippen, gooit het weg en stuurt de afzender een **ICMP-melding**: *destination unreachable, fragmentation needed* (type 3, code 4), met de MTU die wel past. In `ping` staat dat als `Frag needed and DF set (mtu = 1400)`, in `tcpdump` als `ICMP … unreachable - need to frag (mtu 1400)`.

De afzender onthoudt die MTU, in Linux tien minuten per bestemming (`ip route get` toont `cache expires … mtu 1400`). Een tweede ping met een te groot pakket weigert hij zelf: `Message too long`. TCP gebruikt hetzelfde mechanisme, daarom merk je van een smallere link meestal niets, zolang de melding aankomt.

### Het zwarte gat
Wat als de melding niet aankomt? Een te strenge firewall die ICMP weggooit, haalt de melding onderweg weg. De afzender hoort niets en blijft hetzelfde grote pakket sturen.

Het patroon is kenmerkend:

- **Ping** met kleine pakketten werkt (0 procent verlies).
- **Een verbinding komt tot stand**, want het opzetten gebruikt kleine pakketten.
- **Grote overdrachten blijven hangen**: in de meting 0,00 bits per seconde. De verbinding lijkt "goed" maar er gaat geen byte door.
- **Een grote ping verdwijnt** zonder foutmelding (100 procent verlies, geen `Frag needed`).
- **`tracepath` komt niet voorbij** de router vóór de smalle link.
- **De teller van de firewallregel loopt op**: bewijs dat er meldingen werden verstuurd en weggegooid.

Herstel je de regel, dan komt de melding weer aan, leert de afzender de MTU en loopt de overdracht weer (in de meting 72,6 Gbit/s). Meer dan de weggevallen melding hoefde niet te veranderen.

### Tunnels maken het pad smaller
Een tunnel voegt bytes toe en zo wordt de grootste pakketgrootte kleiner dan 1500.

| Tunnel | Overhead | Gemeten |
| :--- | :--- | :--- |
| WireGuard | 60 bytes aan het grootste pakket | `wg0` heeft MTU 1420; 1420 binnen wordt 1480 buiten (20 bytes marge tot 1500). |
| IPsec ESP (tunnelmodus, AES-GCM) | 54 tot 57 bytes, in stappen van 4 | De tunnelinterface heeft MTU 1500, maar de melding noemt 1446: zonder marge. |

Zie [Tunnels](/networking/tunnels-basics).

### MSS-clamping
Een alternatief voor het hopen op een ICMP-melding is **MSS-clamping**. h1 en h2 vragen allebei MSS 1460. Een router die de MTU van het pad kent, zet die waarde in de SYN op de MTU min 40: in de meting 1380 voor een pad met MTU 1420. Daarna sturen h1 en h2 segmenten van hoogstens 1380 bytes data, dus pakketten van 1420 bytes, die door de tunnel passen. De overdracht slaagt zonder dat een melding nodig is: de teller van de drop-regel bleef op 0. Klopt de MTU van de route niet, dan helpt de regel niet.

::: warning ICMP niet blind droppen
Een firewall die alle ICMP weggooit, breekt Path MTU Discovery. Laat in elk geval `destination unreachable` (type 3, code 4) en `time exceeded` door.
:::

## Animatie

Volg een ping van 1500 bytes door een pad met een smalle link, zie de ICMP-melding, het zwarte gat dat ontstaat als een firewall de melding wegvangt en de MSS-clamping als alternatief.

<PacketWizard scenario="mtu" />

## Commands

De commando's met parameters staan in de referenties:

- [MTU, pad & doorvoer](/scripting/bash#sh-mtu) (Linux: `ping -M do -s`, `tracepath`, `mtr`, `iperf3`)
- [MTU testen](/scripting/powershell#ps-mtu) (PowerShell) en [MTU testen & pad meten](/scripting/cmd#cmd-mtu) (CMD: `ping -f -l`)
- [nftables](/scripting/bash#sh-nft): een regel met een teller die laat zien of er verkeer wordt weggegooid

<<< @/snippets/bash/netdiag.sh#netdiag-mtu{bash}

::: code-group

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-mtu{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#netdiag-cmd-mtu{cmd} [CMD]

:::

## SOC use

- **"Het netwerk werkt, maar een bestandsoverdracht of webpagina hangt"** is vaak MTU, niet een aanval. Test eerst met een grote ping met DF. Dit voorkomt dat een SOC-analist uren een storing als een incident onderzoekt.
- **Een VPN-sessie die opkomt maar niet doorstuurt** past bij een MTU black hole door de tunnel. Test met `ping -M do -s` door de tunnel heen.
- **ICMP type 3 code 4 in een capture** is een gezonde melding. Ontbreken ervan terwijl er wel grote pakketten verdwijnen, wijst naar een firewall die ICMP weggooit.
- **Zeer grote ICMP-pakketten of een flood van fragmenten** horen niet bij een gezond netwerk; fragmentatie is ook een bekende manier om detectie te omzeilen.
- **Stappenplan:** [Website of dienst onbereikbaar, stap 5](/guides/service-unreachable#stap-mtu) en [VPN-tunnel werkt niet, stap 6](/guides/vpn-tunnel#stap-mtu).

## References

* **Interne referenties:** [Tunnels](/networking/tunnels-basics), [Network troubleshooting](/networking/network-troubleshooting-basics), [Troubleshooting per laag](/networking/troubleshooting-by-layer) en [Packet capture](/tools/packet-capture).
* **Standaarden:** [RFC 1191: Path MTU Discovery](https://datatracker.ietf.org/doc/html/rfc1191) en [RFC 4821: Packetization Layer PMTUD](https://datatracker.ietf.org/doc/html/rfc4821).
* **Meetgegevens:** Debian 13, gemeten op 25 en 26 november 2026.

*[MTU]: Maximum Transmission Unit: de grootste pakketgrootte die een link kan dragen.
*[MSS]: Maximum Segment Size: de grootste hoeveelheid TCP-data in één segment.
*[PMTUD]: Path MTU Discovery: het mechanisme waarmee een afzender de kleinste MTU op het pad leert.
*[DF]: Don't Fragment: een IP-vlag die verbiedt dat een router een pakket knipt.

*[AES]: Advanced Encryption Standard: het gangbare symmetrische versleutelingsalgoritme, meestal met een sleutel van 256 bit
*[ESP]: Encapsulating Security Payload: het IPsec-protocol (IP-protocol 50) dat de data versleutelt en authenticeert
*[ICMP]: Internet Control Message Protocol: foutmeldingen en diagnose, onder andere ping
*[VPN]: Virtual Private Network: een versleutelde tunnel over een onvertrouwd netwerk
