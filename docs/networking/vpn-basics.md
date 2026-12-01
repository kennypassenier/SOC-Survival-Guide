# VPN Fundamenten

Een Virtual Private Network (VPN) creëert een versleutelde tunnel over een onvertrouwd netwerk (zoals het internet) om veilig toegang te krijgen tot interne bronnen.

## VPN Protocollen

| Protocol | Poort | Veiligheid | Gebruik |
| :--- | :--- | :--- | :--- |
| **PPTP** | TCP 1723 | Zwak | Verouderd |
| **L2TP/IPsec** | UDP 500/4500 | Sterk | Veelzijdig |
| **SSTP** | TCP 443 | Sterk | Firewall-vriendelijk (HTTPS) |
| **OpenVPN** | UDP 1194 | Zeer Sterk | Open-source, flexibel |
| **IPsec** | UDP 500/4500 | Zeer Sterk | Site-to-Site standaard |

## Anatomie van IPsec

IPsec beveiligd verkeer via twee kernprotocollen:
- **ESP (Encapsulating Security Payload):** Biedt versleuteling en authenticatie (standaard).
- **AH (Authentication Header):** Biedt alleen authenticatie en integriteit (geen versleuteling).

### Modi
- **Transport Mode:** Versleutelt alleen de payload (Host-to-Host).
- **Tunnel Mode:** Versleutelt het volledige pakket inclusief originele headers (Site-to-Site).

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

::: tip Verdieping
Hoe WireGuard, IPsec en VXLAN er van buiten uitzien, wat ze kosten aan pakketgrootte en hoe je een handshake leest, staat op [Tunnels](/networking/tunnels-basics) en [MTU & MSS](/networking/mtu-and-mss).
:::

## Commands

### Connectiviteit testen
Gebruik `ping` om te verifiëren of een host in een extern subnet bereikbaar is over de tunnel.

<<< @/snippets/bash/network.sh#dns{bash}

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

## Related

- [VPN-tunnel werkt niet](/guides/vpn-tunnel): stappenplan van de onderlaag tot de MTU.

*[AES]: Advanced Encryption Standard: het gangbare symmetrische versleutelingsalgoritme, meestal met een sleutel van 256 bit
*[IKE]: Internet Key Exchange: het protocol waarmee IPsec sleutels en parameters afspreekt
*[VPN]: Virtual Private Network: een versleutelde tunnel over een onvertrouwd netwerk

*[ESP]: Encapsulating Security Payload: het IPsec-protocol (IP-protocol 50) dat de data versleutelt en authenticeert
*[MSS]: Maximum Segment Size: de grootste hoeveelheid TCP-data in één segment, meestal de MTU min 40
*[MTU]: Maximum Transmission Unit: de grootste pakketgrootte die een link kan dragen, op Ethernet 1500 bytes
*[VXLAN]: Virtual Extensible LAN: een tunnel die Ethernet-frames in UDP-pakketten (poort 4789) pakt, zonder versleuteling
