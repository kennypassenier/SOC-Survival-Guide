---
outline: [2, 3]
---

# VPN- en tunnelverkeer herkennen <Badge type="info" text="Detection" /> <Badge type="tip" text="Network" />

Een VPN versleutelt verkeer, maar de verpakking is herkenbaar: poorten, protocollen, handshakes en interfaces. Zo zie je dat er een tunnel is, ook als je niet ziet wat erin zit. Hoe tunnels werken staat op [Tunnels: WireGuard, IPsec & VXLAN](/networking/tunnels-basics) en [VPN Fundamenten](/networking/vpn-basics).

## Quick reference

### Herkenning per protocol

| Tunnel | Transport | Poort of protocol | Wat je ziet |
| :--- | :--- | :--- | :--- |
| **WireGuard** | UDP | 51820 (gebruikelijk, vrij te kiezen) | Korte handshake, daarna UDP met versleutelde data. Geen leesbare header |
| **IPsec IKE** | UDP | 500, en 4500 bij NAT-T | `isakmp`-berichten, daarna ESP |
| **IPsec ESP** | IP-protocol | 50 | Pakketten zonder poorten (geen TCP of UDP) |
| **IPsec AH** | IP-protocol | 51 | Authenticatie zonder versleuteling |
| **OpenVPN** | UDP of TCP | 1194, vaak ook 443 | `openvpn`-opcodes in de handshake |
| **L2TP** | UDP | 1701 | Meestal samen met IPsec |
| **PPTP** | TCP en GRE | TCP 1723 en IP-protocol 47 | Verouderd en onveilig |
| **SSTP** | TCP | 443 | Lijkt op HTTPS |
| **VXLAN** | UDP | 4789 | Ethernet in UDP; geen versleuteling |

De poorten zijn standaardwaarden. Een tunnel op een andere poort of binnen poort 443 herken je alleen aan het gedrag.

### Wireshark- en tshark-filters

| Doel | Filter |
| :--- | :--- |
| WireGuard | `wg` of `udp.port == 51820` |
| IKE | `isakmp` of `udp.port == 500 \|\| udp.port == 4500` |
| ESP | `esp` of `ip.proto == 50` |
| OpenVPN | `openvpn` |
| GRE | `gre` of `ip.proto == 47` |
| PPTP | `pptp` |
| L2TP | `l2tp` |
| VXLAN | `vxlan` |

```bash
# Show only IKE and ESP from a capture file (-r read, -Y display filter)
tshark -r capture.pcap -Y "isakmp || esp"
```

Over de pakketgroottes van de WireGuard-handshake: zie [Tunnels, pakketgrootte](/networking/tunnels-basics#pakketgrootte).

### Op een host

| Waar | Aanwijzing |
| :--- | :--- |
| Linux-interfaces | `wg0` (WireGuard), `tun0` of `tap0` (OpenVPN), `ipsec0`, `vxlan0` in `ip -br a` |
| Linux-diensten | `systemctl status wg-quick@wg0`, `strongswan`, `openvpn` |
| Windows | `Get-VpnConnection`, `ipconfig /all` toont een extra adapter |
| Routetabel | Een extra route of een standaardroute via de tunnel |

## Concepts

### Wat je wel en niet ziet

Een tunnel verbergt de inhoud, maar niet dat er verkeer is, hoeveel, hoe lang en waarheen. Dat zijn precies de observables die je nodig hebt: bestemming-IP, poort, volume, tijdstip en duur.

| Zichtbaar | Verborgen |
| :--- | :--- |
| Bron en bestemming van de tunnel, poort, protocol | De binnenste bestemming en inhoud |
| Hoeveelheid en duur | Welke dienst erin loopt |
| Handshake-patroon | Gebruikersnaam en wachtwoord |

### Een tunnel is niet automatisch kwaadaardig

Bedrijven gebruiken VPN's voor thuiswerk en site-to-site. Een tunnel is pas een bevinding als hij onverwacht is: een intern systeem dat een VPN naar een onbekend extern adres opzet, een tunnel buiten kantooruren, of een VPN-client op een server waar hij niet hoort. Aanvallers gebruiken ook tunnels om verkeer te verbergen en om door een firewall te komen.

## SOC use

- Een **onverwachte uitgaande tunnel** (WireGuard, OpenVPN, IKE) vanaf een intern systeem naar een onbekend extern adres is een signaal. Zoek het adres op en bekijk het volume. Zie [Observables onderzoeken](/guides/observable-research).
- **Veel uitgaande bytes door één tunnel** kan exfiltratie zijn. Vergelijk met een baseline, zie [Netwerk meten](/networking/network-measurement).
- **Tunnels over poort 443** (SSTP, OpenVPN) vallen niet op aan de poort. Zoek naar TLS-verbindingen die lang openstaan, met veel verkeer, naar een onbekend adres.
- **PPTP** (TCP 1723 met GRE) is verouderd en onveilig; het aantreffen ervan is op zich een bevinding.
- **VXLAN** is niet versleuteld. Zie je poort 4789 over het internet, dan is er een lek in de scheiding van netwerken.
- Bij een poort die hoort bij een tunnel maar waar geen handshake overheen gaat: controleer eerst of het geen andere dienst is. Een poort bewijst niets.
- Een tunnel die op staat maar waar niets doorgaat: [VPN-tunnel werkt niet](/guides/vpn-tunnel).

## Related

- [Tunnels: WireGuard, IPsec & VXLAN](/networking/tunnels-basics)
- [VPN Fundamenten](/networking/vpn-basics)
- [Network Observables](/detection/network-observables)
- [Wireshark Basics](/tools/wireshark-basics) en [Packet capture](/tools/packet-capture)
- [VPN-tunnel werkt niet](/guides/vpn-tunnel)

## References

* **Poortnummers:** [IANA Service Name and Transport Protocol Port Number Registry](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml) (IKE 500 en 4500, OpenVPN 1194, L2TP 1701, PPTP 1723, VXLAN 4789), [IANA Protocol Numbers](https://www.iana.org/assignments/protocol-numbers/protocol-numbers.xhtml) (GRE 47, ESP 50, AH 51). WireGuard heeft geen vaste poort: 51820 is de poort uit de voorbeelden van [WireGuard](https://www.wireguard.com/quickstart/).
* **Protocollen:** [RFC 2637 (PPTP)](https://www.rfc-editor.org/rfc/rfc2637), [RFC 3931 (L2TPv3)](https://www.rfc-editor.org/rfc/rfc3931), [MS-SSTP](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-sstp/) en [OpenVPN reference manual](https://openvpn.net/community-resources/reference-manual-for-openvpn-2-6/).
* **Documentatie:** [WireGuard](https://www.wireguard.com/protocol/), [RFC 7296 (IKEv2)](https://www.rfc-editor.org/rfc/rfc7296), [RFC 4303 (ESP)](https://www.rfc-editor.org/rfc/rfc4303), [RFC 7348 (VXLAN)](https://www.rfc-editor.org/rfc/rfc7348)
* **ATT&CK:** [T1572: Protocol Tunneling](https://attack.mitre.org/techniques/T1572/), [T1133: External Remote Services](https://attack.mitre.org/techniques/T1133/)

*[VPN]: Virtual Private Network
*[IKE]: Internet Key Exchange
*[ESP]: Encapsulating Security Payload: het IPsec-protocol (IP-protocol 50) dat de data versleutelt en authenticeert
*[GRE]: Generic Routing Encapsulation, IP-protocol 47
*[VXLAN]: Virtual Extensible LAN
*[NAT-T]: NAT Traversal: IPsec verpakt in UDP 4500 om door NAT te komen
