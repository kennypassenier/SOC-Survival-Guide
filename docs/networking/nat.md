# NAT <Badge type="info" text="Networking" /> <Badge type="tip" text="Linux" />

**NAT** (*Network Address Translation*, vaak samen met *connection tracking*) vervangt IP-adressen en poorten in pakketten tijdens het passeren van een router of firewall. Het meest voorkomend is dat een heel privé-netwerk via één publiek adres het internet op gaat. De router moet dan onthouden wie wat vroeg, zodat het antwoord bij de juiste host terechtkomt: dat is **connection tracking** (*conntrack*). Voor een SOC-analist is het belangrijkste gevolg: **het IP-adres in een log is niet altijd de echte afzender**.

## Quick reference

| Soort | Wat er wordt vervangen | Waarvoor |
| :--- | :--- | :--- |
| **Source NAT (SNAT), masquerade** | Bron-IP (en bronpoort) bij uitgaand verkeer | Een LAN via één publiek IP het internet op laten |
| **PAT** (*port address translation*, "NAT overload") | Bronpoort zodat veel hosts één IP delen | Wat thuisrouters standaard doen |
| **Destination NAT (DNAT), port forwarding** | Doel-IP en doelpoort bij binnenkomend verkeer | Een interne server bereikbaar maken van buiten |
| **1-op-1 NAT** | Een vast publiek IP voor een vast intern IP | Servers met een eigen publiek adres |

| Vraag | Antwoord |
| :--- | :--- |
| Welke adressen zijn privé (RFC 1918)? | `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` |
| Wordt NAT een firewall genoemd? | Nee: het verbergt adressen, maar de beveiliging komt van de firewallregels (stateful) |
| Waar leeft de koppeling? | In de conntrack-tabel van de router |

## Hoe de vertaling werkt

Een host `@@net1@@.10` verbindt met `203.0.113.80:443`. De router heeft publiek adres `198.51.100.1`.

| Stap | Bron | Doel |
| :--- | :--- | :--- |
| Client stuurt | `@@net1@@.10:51432` | `203.0.113.80:443` |
| Router stuurt door (SNAT) | `198.51.100.1:40001` | `203.0.113.80:443` |
| Server antwoordt | `203.0.113.80:443` | `198.51.100.1:40001` |
| Router zet terug (conntrack) | `203.0.113.80:443` | `@@net1@@.10:51432` |

De server ziet alleen `198.51.100.1`. Tien hosts achter de router zien er voor de buitenwereld identiek uit; alleen de bronpoort verschilt.

## Connection tracking

De conntrack-tabel op Linux bevat per verbinding de originele richting, de gewijzigde richting en een status.

| Status | Betekenis |
| :--- | :--- |
| `NEW` | Eerste pakket van een nieuwe verbinding |
| `ESTABLISHED` | Verkeer in beide richtingen gezien |
| `RELATED` | Hoort bij een bestaande verbinding (bijvoorbeeld een ICMP-fout) |
| `INVALID` | Past nergens bij; hoort vaak weggegooid te worden |

Een *stateful firewall* staat antwoorden alleen toe op verbindingen die van binnenuit werden gestart. Zie [Firewalls](/security/firewall-basics).

## Commando's (Linux)

| Doel | Commando |
| :--- | :--- |
| Alle verbindingen in de tabel | `conntrack -L` (pakket `conntrack`), of `cat /proc/net/nf_conntrack` |
| Aantal entries tegenover het maximum | `sysctl net.netfilter.nf_conntrack_count net.netfilter.nf_conntrack_max` |
| NAT-regels tonen | `iptables -t nat -L -n -v` of `nft list ruleset` |
| Masquerade instellen | `iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE` |
| Port forward instellen | `iptables -t nat -A PREROUTING -p tcp --dport 8080 -j DNAT --to-destination @@net1@@.20:80` |
| Doorsturen aanzetten | `sysctl -w net.ipv4.ip_forward=1` |
| Een verbinding in de tabel zoeken | `conntrack -L -s @@net1@@.10` |

## Commando's (Windows)

| Doel | Commando |
| :--- | :--- |
| Windows NAT (bijvoorbeeld Hyper-V of WSL) tonen | `Get-NetNat` |
| Port proxy-regels tonen | `netsh interface portproxy show all` |

## Invloed op je analyse

| Situatie | Gevolg |
| :--- | :--- |
| Capture **voor** de NAT-router | Je ziet de interne adressen |
| Capture **na** de NAT-router | Je ziet alleen het publieke adres, en de gewijzigde bronpoort |
| Logs van een webserver of proxy | Eén IP kan tientallen gebruikers zijn: koppel op tijdstip, poort en de NAT-log, niet op IP alleen |
| IP-blokkades | Een blokkade van één NAT-adres raakt iedereen erachter |
| Port forwarding | Een publiek IP en poort leiden naar een interne host. Controleer welke forwards bestaan; een vergeten forward is een open deur |

## SOC use

- **Identificeren achter NAT**: je hebt de NAT-log of conntrack-gegevens met tijdstip en bronpoort nodig om een extern gezien IP naar een intern IP te herleiden. Zonder die logs is het onmogelijk.
- **Conntrack-tabel vol** (`nf_conntrack: table full, dropping packet` in de kernel-log): door een scan, een flood of een kapotte applicatie. Nieuwe verbindingen worden dan geweigerd.
- **Ongebruikelijke DNAT-regels**: een aanvaller met toegang tot een router kan een forward toevoegen als persistence of om verkeer om te leiden.
- **NAT en tunnels**: IPsec heeft een aparte NAT-traversal (UDP 4500) nodig, omdat ESP geen poorten heeft. Zie [VPN-verkeer herkennen](/detection/vpn-traffic).
- **NAT is geen beveiliging**: een stateful firewall met default-deny is dat wel.

## Related

- [IP-adressering](/networking/ip-addressing-basics): privé- en publieke bereiken.
- [Packet Lifecycle](/networking/packet-lifecycle): NAT op de weg naar buiten.
- [Firewalls](/security/firewall-basics): stateful filtering en regels.
- [Segment](/networking/segment): de poort in de 5-tuple.
- [Network observables](/detection/network-observables).

## References

- [RFC 1918, Address Allocation for Private Internets](https://www.rfc-editor.org/rfc/rfc1918).
- [RFC 3022, Traditional IP Network Address Translator](https://www.rfc-editor.org/rfc/rfc3022) en [RFC 4787, NAT Behavioral Requirements for UDP](https://www.rfc-editor.org/rfc/rfc4787).
- [conntrack-tools manual](https://conntrack-tools.netfilter.org/manual.html): `conntrack -L` en de tabel.
- [Linux kernel: nf_conntrack sysctl](https://www.kernel.org/doc/html/latest/networking/nf_conntrack-sysctl.html): `nf_conntrack_max` en `nf_conntrack_count`.
- [iptables man page](https://man7.org/linux/man-pages/man8/iptables.8.html) en [iptables-extensions](https://man7.org/linux/man-pages/man8/iptables-extensions.8.html): `MASQUERADE`, `DNAT`.
- [Get-NetNat, Microsoft Learn](https://learn.microsoft.com/en-us/powershell/module/netnat/get-netnat).

*[DNAT]: Destination NAT: vervangt het doeladres, bijvoorbeeld voor een port forward
*[PAT]: Port Address Translation: NAT waarbij veel hosts één IP-adres delen via verschillende poorten
*[SNAT]: Source NAT: vervangt het bronadres bij uitgaand verkeer
