# VPN-tunnel werkt niet <Badge type="info" text="Gids" />

De tunnel komt niet op, of staat op "Established" en er gaat niets door. Werk op de router of de host waar de tunnel eindigt, van de onderlaag naar boven.

## Overview

| Stap | Controle | Commando (Linux) | Als het faalt |
| :--- | :--- | :--- | :--- |
| [1. Onderlaag](#stap-onderlaag) | Bereiken de tunnelpunten elkaar? | `ping <peer>` | Eerst het netwerk eronder herstellen |
| [2. Poorten](#stap-poorten) | Tunnelpoorten open, ook onderweg? | `ss -ulpn` | UDP 500, 4500, 51820 of ESP geblokkeerd |
| [3. SA's](#stap-sa) | Handshake, IKE SA en CHILD SA? | `wg show`, `swanctl --list-sas` | Sleutel, PSK, voorstellen |
| [4. Routes](#stap-routes) | Gaat het verkeer de tunnel in? | `ip route get`, `ip xfrm policy` | Route, AllowedIPs, selectors |
| [5. Firewall](#stap-firewall) | Regels voor het verkeer in de tunnel? | `nft list ruleset` | Regel toevoegen |
| [6. Grootte](#stap-mtu) | Hangen grote overdrachten? | `ping -M do -s` | MTU of MSS-clamping |

Op Windows tonen `Get-VpnConnection` en `Get-NetIPsecMainModeSA` de status, zie [stap 3](#stap-sa).

## Steps

### 1. Onderlaag {#stap-onderlaag}

Een tunnel werkt over een bestaand netwerk. Bereiken de twee tunnelpunten elkaar zonder tunnel? Ping vanaf de router zelf het publieke adres van de peer, zoals in [Netwerk ligt plat, stap 5](/guides/network-outage#stap-ping).

Lukt dat niet, dan zit de fout onder de tunnel: volg eerst [Netwerk ligt plat](/guides/network-outage).

### 2. Tunnelpoorten {#stap-poorten}

Luistert de tunnel op zijn poort, en laten alle firewalls onderweg het tunnelverkeer door?

<<< @/snippets/bash/netdiag.sh#nd-tunnel-ports{bash}

| Tunnel | Verkeer op de onderlaag |
| :--- | :--- |
| WireGuard | UDP 51820 |
| IPsec (IKEv2) | IKE op UDP 500. Data als ESP (IP-protocol 50), of over UDP 4500 als er een NAT tussen zit. |
| VXLAN | UDP 4789 |

::: warning IPsec achter een NAT
Een firewall die alleen UDP 500 en ESP toelaat, breekt IPsec achter een NAT: IKE_AUTH en ESP gaan dan over UDP 4500.
:::

In een capture op de onderlaag zie je het verkeer met de capture filter `udp port 500 or udp port 4500 or esp` (IPsec) of `udp port 51820` (WireGuard).

### 3. SA's en handshake {#stap-sa}

Is de tunnel echt opgebouwd?

::: code-group

<<< @/snippets/bash/netdiag.sh#nd-tunnel-status{bash} [WireGuard, swanctl]

<<< @/snippets/bash/firewall.sh#fw-ipsec-status{bash} [ipsec]

<<< @/snippets/ps/network.ps1#net-ps-vpn{powershell} [PowerShell]

:::

| Resultaat | Betekenis |
| :--- | :--- |
| IKE SA `ESTABLISHED` en CHILD SA `INSTALLED` | Phase 1 en Phase 2 zijn rond. Ga naar [stap 4](#stap-routes). |
| Een IKE SA, maar geen CHILD SA | Phase 2 mislukt: de traffic selectors of de voorstellen verschillen. Vergelijk de lokale en externe subnetten aan beide kanten. |
| Geen IKE SA | Phase 1 mislukt: de peer is niet bereikbaar (stap 1 en 2), of PSK of algoritmen verschillen. |
| WireGuard zonder `latest handshake` | Nog geen verkeer verstuurd, of de peer antwoordt niet: endpoint, sleutel of UDP 51820. |

::: tip WireGuard is stil zonder verkeer
WireGuard bouwt pas een handshake op bij het eerste pakket naar een netwerk achter de tunnel. Stuur eerst een ping door de tunnel en kijk dan opnieuw.
:::

### 4. Routes, AllowedIPs en selectors {#stap-routes}

De tunnel staat, maar gaat het verkeer er ook in?

::: code-group

<<< @/snippets/bash/netdiag.sh#nd-route-get{bash} [Route]

<<< @/snippets/bash/netdiag.sh#nd-xfrm{bash} [IPsec-policy]

:::

| Resultaat | Betekenis |
| :--- | :--- |
| De route wijst niet naar de tunnel | Een route naar het netwerk achter de tunnel ontbreekt. |
| WireGuard: het doeladres staat niet in `AllowedIPs` | Het pakket gaat de tunnel niet in; een programma ziet `Required key not available`. Route en `AllowedIPs` moeten kloppen met elkaar. |
| IPsec: geen policy voor het subnet in `ip xfrm policy` | De traffic selectors dekken het subnet niet. |

### 5. Firewallregels voor het tunnelverkeer {#stap-firewall}

Zelfs als de tunnel op Established staat, faalt het verkeer als de regels voor het verkeer in de tunnel ontbreken. Op pfSense staan die onder `Firewall -> Rules -> IPsec`. Op Linux toont de teller van een regel of er verkeer wordt weggegooid:

<<< @/snippets/bash/netdiag.sh#nd-nft-list{bash}

### 6. Grote pakketten door de tunnel {#stap-mtu}

Kleine pings door de tunnel lukken, grote overdrachten hangen: de tunnel maakt het pad smaller.

| Tunnel | Overhead | Gevolg |
| :--- | :--- | :--- |
| WireGuard | 60 bytes | MTU van `wg0`: 1420 |
| IPsec ESP, tunnelmodus, AES-GCM | 54 tot 57 bytes | Grootste binnenpakket 1446 bytes |
| VXLAN | 50 bytes | MTU 1450 |

Test met een grote ping met DF door de tunnel heen:

<<< @/snippets/bash/netdiag.sh#netdiag-mtu{bash}

Oplossen: MSS-clamping op de tunnelrouter, de MTU van de tunnelinterface verlagen, of ICMP type 3 code 4 doorlaten. Zie [MTU & MSS](/networking/mtu-and-mss).

## Checklist

- [ ] Tunnelpunten bereiken elkaar zonder tunnel
- [ ] Tunnelpoorten luisteren en zijn open op elke firewall onderweg
- [ ] WireGuard-handshake, of IKE SA en CHILD SA, aanwezig
- [ ] Route en `AllowedIPs` of traffic selectors dekken het netwerk
- [ ] Firewallregels voor het verkeer in de tunnel aanwezig
- [ ] Grote ping met DF door de tunnel getest

## Related

- [Tunnels](/networking/tunnels-basics): hoe WireGuard, IPsec en VXLAN werken.
- [VPN-basics](/networking/vpn-basics): Phase 1, Phase 2 en de opbouw op pfSense.
- [MTU & MSS](/networking/mtu-and-mss): het zwarte gat achter een tunnel.

*[AES]: Advanced Encryption Standard: het gangbare symmetrische versleutelingsalgoritme, meestal met een sleutel van 256 bit
*[DF]: Don't Fragment: een IP-vlag die verbiedt dat een router een pakket knipt
*[ESP]: Encapsulating Security Payload: het IPsec-protocol (IP-protocol 50) dat de data versleutelt en authenticeert
*[ICMP]: Internet Control Message Protocol: foutmeldingen en diagnose, onder andere ping
*[IKE]: Internet Key Exchange: het protocol waarmee IPsec sleutels en parameters afspreekt
*[MSS]: Maximum Segment Size: de grootste hoeveelheid TCP-data in één segment, meestal de MTU min 40
*[MTU]: Maximum Transmission Unit: de grootste pakketgrootte die een link kan dragen, op Ethernet 1500 bytes
*[NAT]: Network Address Translation: vervangt private adressen en poorten door een publiek adres
*[SA]: Security Association: de afgesproken sleutels en algoritmen voor één richting of één tunnel bij IPsec
*[VPN]: Virtual Private Network: een versleutelde tunnel over een onvertrouwd netwerk
*[VXLAN]: Virtual Extensible LAN: een tunnel die Ethernet-frames in UDP-pakketten (poort 4789) pakt, zonder versleuteling
