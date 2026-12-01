---
outline: [2, 3]
---

# VPN Fundamenten

Een Virtual Private Network (VPN) creëert een versleutelde tunnel over een onvertrouwd netwerk (zoals het internet) om veilig toegang te krijgen tot interne bronnen.

## Quick reference

| Begrip | Kort |
| :--- | :--- |
| **AH** | Authenticatie en integriteit, **geen** versleuteling |
| **ESP** | Versleuteling plus authenticatie (IP-protocol 50) |
| **Transport mode** | Beveiligt de payload, originele IP-header blijft. Peer-to-peer |
| **Tunnel mode** | Volledig pakket ingepakt met een nieuwe IP-header. Site-to-site |
| **IKE Phase 1 (P1)** | Authenticatie, traag en zwaar: de IKE SA |
| **IKE Phase 2 (P2)** | Snelle tunnel voor de data: de IPsec SA |
| **Interesting traffic** | Verkeer naar het externe subnet dat de tunnel opstart |

### pfSense site-to-site in één oogopslag

| Stap | Menu | Site-A (initiator) | Site-B (responder) |
| :--- | :--- | :--- | :--- |
| Bereikbaarheid | **Diagnostics > Ping** | Ping 203.0.113.5 | |
| Phase 1 | **VPN > IPsec > Add P1** | Remote Gateway 203.0.113.5, PSK, AES 256, Child SA Close Action *Restart/Reconnect* | Remote Gateway 198.51.100.3, PSK, AES 256, Life Time 31680, Child SA Start Action *None (Responder Only)*, Close Action *Close connection and clear SA* |
| Phase 2 | **Show Phase 2 Entries > Add P2** | Remote Network 10.10.10.0/24, AES192-GCM | Remote Network 192.168.1.0/24, AES192-GCM, Life Time 5400 |
| Firewallregel | **Firewall > Rules > IPsec > Add** | Any, bron 10.10.10.0/24, doel LAN net | Any, bron 192.168.1.0/24, doel LAN net |
| Activeren | **Status > IPsec > Connect P1 and P2s** | | |
| Test | Console Linux-A / Linux-B | `ping -c 8 10.10.10.10` | `ping -c 8 192.168.1.10` |

Na **Save** altijd **Apply Changes**.

### Labcommando's

<<< @/snippets/bash/vpn-lab.sh#vpn-lab{bash}

## VPN Protocollen

| Protocol | Poort | Veiligheid | Gebruik |
| :--- | :--- | :--- | :--- |
| **PPTP** | TCP 1723 | Zwak | Verouderd |
| **L2TP/IPsec** | UDP 500/4500 | Sterk | Veelzijdig |
| **SSTP** | TCP 443 | Sterk | Firewall-vriendelijk (HTTPS) |
| **OpenVPN** | UDP 1194 | Zeer Sterk | Open-source, flexibel |
| **IPsec** | UDP 500/4500 | Zeer Sterk | Site-to-Site standaard |

- **PPTP:** oud, vooral Windows. Onveilige authenticatie (MS-CHAP) en verouderde stream cipher (RC4). Nog te vinden omdat het gratis in Windows zit en eenvoudig is.
- **L2TP:** gebruikt UDP voor snelheid. L2TP zelf versleutelt **niet**, daarom bijna altijd in combinatie met IPsec.
- **SSTP:** tunnelt over TCP 443 en komt daardoor makkelijk door firewalls.
- **IPsec:** verzameling protocollen die authenticatie, versleuteling, integriteit en veilige sleuteluitwisseling toevoegt aan IP.
- **OpenVPN:** open source, gebruikt de OpenSSL-bibliotheek, authenticatie met certificaten of pre-shared keys.

VPN's ondersteunen authenticatie met wachtwoorden of certificaten en verbergen ook het echte IP-adres en de locatie van de gebruiker.

::: info SSTP en SSL 3.0
De cursus zegt dat SSTP SSL 3.0 gebruikt en daardoor kwetsbaar is voor POODLE. Huidige SSTP-implementaties gebruiken TLS; SSL 3.0 hoort uitgeschakeld te zijn.
:::

## Anatomie van IPsec

IPsec beveiligd verkeer via twee kernprotocollen:
- **ESP (Encapsulating Security Payload):** Biedt versleuteling en authenticatie (standaard).
- **AH (Authentication Header):** Biedt alleen authenticatie en integriteit (geen versleuteling).

IP alleen is niet veilig, maar kan ingepakt worden in protocollen die het wel veilig maken.

### Modi
- **Transport Mode:** Versleutelt alleen de payload (Host-to-Host).
- **Tunnel Mode:** Versleutelt het volledige pakket inclusief originele headers (Site-to-Site).

| Mode | Pakketopbouw |
| :--- | :--- |
| Gewoon IP | `[IP][TCP][Data]` |
| Transport, AH | `[IP][AH][TCP][Data]` |
| Transport, ESP | `[IP][ESP][TCP][Data][ESP trailer]` |
| Tunnel, AH | `[Nieuwe IP][AH][IP][TCP][Data]` |
| Tunnel, ESP | `[Nieuwe IP][ESP][IP][TCP][Data][ESP trailer]` |

## De 5 Stappen van IPsec (IKE)

```mermaid
sequenceDiagram
    participant A as Gateway A
    participant B as Gateway B
    Note over A: 1. Verkeer voor extern subnet gedetecteerd
    A->>B: 2. IKE Phase 1: authenticatie en veilig beheerkanaal
    B-->>A: Phase 1 voltooid (IKE SA)
    A->>B: 3. IKE Phase 2: parameters voor de datatunnel
    B-->>A: Phase 2 voltooid (IPsec SA)
    A->>B: 4. Versleuteld dataverkeer (ESP)
    B-->>A: Versleuteld antwoord
    Note over A,B: 5. Tunnel eindigt bij time-out of handmatig
```

1. **Trigger:** Verkeer voor een extern subnet wordt gedetecteerd.
2. **IKE Phase 1 (P1):** Authenticatie en opbouw van een veilig beheer-kanaal.
3. **IKE Phase 2 (P2):** Opbouw van de eigenlijke data-tunnel (Symmetrische encryptie).
4. **Data Transfer:** Versleuteld verkeer tussen de gateways.
5. **Termination:** De tunnel wordt verbroken bij inactiviteit of timeout.

- **Trigger:** een router, firewall, VPN-appliance of VPN-client ziet *interesting traffic*, bijvoorbeeld verkeer van 192.168.1.0/24 naar 10.10.10.0/24. Bij site-to-site start de beheerder de tunnel meestal manueel.
- **Twee tunnels:** Phase 1 is rekenintensief en gebeurt één keer; Phase 2 zit erin en doet de snelle versleuteling van de data. Beide heten **Security Associations (SA)**.
- **Time-out:** zolang de SA geldig is, gaan pakketten door. Verloopt ze, dan wordt de tunnel afgebroken. Connectiviteitsproblemen kunnen een SA laten verlopen; bewaak de status van tunnels.

::: tip Verdieping
Hoe WireGuard, IPsec en VXLAN er van buiten uitzien, wat ze kosten aan pakketgrootte en hoe je een handshake leest, staat op [Tunnels](/networking/tunnels-basics) en [MTU & MSS](/networking/mtu-and-mss).
:::

::: warning Fouten in de cursus
- IPsec staat voor *Internet Protocol Security*, niet "Internet Security Protocol". ESP is *Encapsulating Security Payload*, niet "Encapsulation Security Protocol".
- Het voorbeeldsubnet "192.168.1.0/10" moet 192.168.1.0/24 zijn.
- De vooruitblik noemt een OpenVPN remote-access-VPN "transport mode". Transport en tunnel mode zijn IPsec-begrippen; OpenVPN gebruikt ze niet.
:::

## Commands

### Connectiviteit testen
Gebruik `ping` om te verifiëren of een host in een extern subnet bereikbaar is over de tunnel.

<<< @/snippets/bash/network.sh#dns{bash}

<<< @/snippets/bash/vpn-lab.sh#vpn-lab{bash}

### VPN Status (Linux CLI)
Op servers zonder GUI (Debian, Ubuntu, Arch) gebruik je tools als `strongSwan` of `OpenVPN`.

<<< @/snippets/bash/firewall.sh#vpn{bash}

## Praktijk: pfSense Site-to-Site

Bij het configureren van een tunnel tussen twee locaties:
1. **Fase 1:** Stel remote gateway, PSK (Pre-Shared Key) en encryptie (bijv. AES-256) in.
2. **Fase 2:** Definieer lokale en externe subnetten.
3. **Firewall:** Voeg onder `Firewall -> Rules -> IPsec` een regel toe om verkeer toe te staan.

::: warning Firewall Regels
Zelfs als de tunnel op **Established** staat, zal verkeer falen als de IPsec-firewallregels op de firewall ontbreken.
:::

- Het lab heeft een WAN-regel die ICMP van overal toelaat, enkel om te testen of de andere site bereikbaar is. In productie schakel je die na het testen uit.
- Een korte PSK zoals in het lab is onveilig; laat pfSense een lange sleutel genereren of gebruik certificaten.
- De IPsec-regel met *Any* van het hele remote subnet is te ruim voor productie.
- Resultaat in **VPN > IPsec > Tunnels**: P1 met IKE V2, AES (256 bits), SHA256, DH-groep 14 (2048 bit); P2 in mode *tunnel* met protocol **ESP** en AES192-GCM.

## SOC use

- Een tunnel die blijft verbreken wijst op een SA die verloopt of op connectiviteitsproblemen; controleer **Status > IPsec**.
- PPTP of SSTP met SSL 3.0 in een omgeving is een bevinding.
- VPN-logins van ongebruikelijke locaties of tijdstippen zijn een klassiek signaal van gestolen credentials.

## Related

- [VPN-tunnel werkt niet](/guides/vpn-tunnel): stappenplan van de onderlaag tot de MTU.
- [Firewall](/security/firewall-basics)
- [Netwerkapparatuur](/networking/network-device-basics)

## References

- [pfSense IPsec documentatie](https://docs.netgate.com/pfsense/en/latest/vpn/ipsec/index.html)

*[AES]: Advanced Encryption Standard: het gangbare symmetrische versleutelingsalgoritme, meestal met een sleutel van 256 bit
*[IKE]: Internet Key Exchange: het protocol waarmee IPsec sleutels en parameters afspreekt
*[VPN]: Virtual Private Network: een versleutelde tunnel over een onvertrouwd netwerk
*[SA]: Security Association: de afspraak (sleutels, algoritmes, levensduur) voor één richting of fase van een IPsec-tunnel
*[PSK]: Pre-Shared Key: een gedeeld geheim voor authenticatie
*[AH]: Authentication Header: IPsec-protocol (IP-protocol 51) voor authenticatie en integriteit zonder versleuteling

*[ESP]: Encapsulating Security Payload: het IPsec-protocol (IP-protocol 50) dat de data versleutelt en authenticeert
*[MSS]: Maximum Segment Size: de grootste hoeveelheid TCP-data in één segment, meestal de MTU min 40
*[MTU]: Maximum Transmission Unit: de grootste pakketgrootte die een link kan dragen, op Ethernet 1500 bytes
*[VXLAN]: Virtual Extensible LAN: een tunnel die Ethernet-frames in UDP-pakketten (poort 4789) pakt, zonder versleuteling
