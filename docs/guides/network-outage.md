# Netwerk ligt plat <Badge type="info" text="Gids" />

Eén host heeft geen verbinding of geen internet. Werk van boven naar beneden en stop bij de eerste stap die faalt: daar zit de fout.

## Overview

| Stap | Controle | Linux | Windows | Als het faalt |
| :--- | :--- | :--- | :--- | :--- |
| [1. Link](#stap-link) | Link aan, geen fouten | `ip -s link show eth0` | `Get-NetAdapter` | Kabel, poort of adapter |
| [2. Adres](#stap-adres) | Adres, masker, gateway | `ip -4 addr`, `ip -4 route` | `Get-NetIPConfiguration` | `169.254`: stap 3 |
| [3. DHCP](#stap-dhcp) | Komt er een Offer? | `tcpdump` op poort 67 en 68 | `ipconfig /renew` | Geen server of volle pool |
| [4. ARP](#stap-arp) | Gateway in de ARP-tabel | `ip neigh show` | `Get-NetNeighbor`, `arp -a` | VLAN, poort, ARP-spoofing |
| [5. Ping](#stap-ping) | Gateway, extern IP, naam | `ping`, `mtr` | `Test-NetConnection` | Zie de tabel in stap 5 |
| [6. DNS](#stap-dns) | Status van het antwoord | `dig` | `Resolve-DnsName`, `nslookup` | Verkeerde server, firewall |
| [7. Capture](#stap-capture) | Wat gaat er over de lijn? | `tcpdump` | `pktmon`, `netsh trace` | Vang aan beide kanten |

Werkt alles en is alleen één dienst onbereikbaar? Ga naar [Website of dienst onbereikbaar](/guides/service-unreachable).

## Steps

### 1. Link en tellers {#stap-link}

Staat de link aan, en lopen de fout- en droptellers niet op?

::: code-group

<<< @/snippets/bash/netdiag.sh#nd-link-stats{bash} [Linux]

<<< @/snippets/ps/network.ps1#net-ps-adapter{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#nd-cmd-ipconfig{cmd} [CMD]

:::

| Resultaat | Betekenis |
| :--- | :--- |
| `state UP` of Status `Up`, tellers stabiel | In orde. Ga naar [stap 2](#stap-adres). |
| `NO-CARRIER`, `state DOWN`, `Disconnected` of `Media disconnected` | Geen link: kabel, switchpoort of adapter. |
| `errors` of `dropped` lopen op | Een slechte kabel of poort. |

### 2. Eigen adres en gateway {#stap-adres}

Heeft de host een adres dat bij het netwerk past, met masker en default gateway?

::: code-group

<<< @/snippets/bash/netdiag.sh#nd-dhcp-addr{bash} [Linux]

<<< @/snippets/ps/netdiag.ps1#nd-ps-ipconfig{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#nd-cmd-ipconfig{cmd} [CMD]

:::

| Resultaat | Betekenis |
| :--- | :--- |
| Adres in `169.254.0.0/16`, of geen adres | Geen DHCP-antwoord. Ga naar [stap 3](#stap-dhcp). |
| Vast adres dat niet bij het netwerk past | Masker te groot of te klein, gateway buiten het eigen subnet of een dubbel adres. Zie [IP-adressering](/networking/ip-addressing-basics). |
| Geen default route (`default via` of `0.0.0.0/0` ontbreekt) | De host weet niet waar hij buiten zijn subnet heen moet. |
| Adres en gateway kloppen | Ga naar [stap 4](#stap-arp). |

### 3. DHCP {#stap-dhcp}

Alleen nodig als stap 2 geen adres of een `169.254`-adres gaf.

::: code-group

<<< @/snippets/bash/netdiag.sh#netdiag-dhcp{bash} [Linux]

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-dhcp{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#netdiag-cmd-dhcp{cmd} [CMD]

:::

| Wat je ziet | Betekenis |
| :--- | :--- |
| Alleen Discovers, nooit een Offer | Geen server, een server in een ander netwerk zonder relay, of een volle pool. Alleen het log van de server (`no address available`) onderscheidt ze. |
| Twee Offers van verschillende servers | Een tweede DHCP-server, te herkennen aan optie 54. Dat is ook een bevinding voor het SOC. |
| Requests voor een oud adres zonder antwoord | Een oude lease uit een ander subnet. |
| Een reeks DHCPDECLINE's | Een adresconflict: een host met een vast adres binnen de pool. |

Alle vijf de storingen staan op [DHCP](/networking/dhcp-basics#vijf-storingen-herkennen).

### 4. Gateway in de ARP-tabel {#stap-arp}

Staat de gateway in de ARP-tabel, met het MAC-adres dat je verwacht?

::: code-group

<<< @/snippets/bash/netdiag.sh#nd-neigh{bash} [Linux]

<<< @/snippets/ps/netdiag.ps1#nd-ps-neigh{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#nd-cmd-arp{cmd} [CMD]

:::

| Resultaat | Betekenis |
| :--- | :--- |
| `REACHABLE` of `STALE`, met het bekende MAC | In orde. Ga naar [stap 5](#stap-ping). |
| `FAILED`, `INCOMPLETE`, `Unreachable` of de gateway ontbreekt | Geen ARP-antwoord: de host zit in het verkeerde VLAN, de switchpoort stuurt niet door of de gateway staat uit. |
| Een ander MAC dan normaal, of één MAC bij twee IP-adressen | Mogelijk ARP-spoofing. Dat is geen storing maar een incident: zie [Verdacht netwerkverkeer](/guides/pcap-analysis#stap-arp). |

### 5. Ping: gateway, extern adres, naam {#stap-ping}

Drie pings in vaste volgorde. De eerste die faalt, wijst de plek aan.

<<< @/snippets/bash/network.sh#net-ping-steps{bash}

::: tip Windows
`ping <adres>` werkt in PowerShell en CMD op dezelfde manier, zonder `-c`: Windows stuurt standaard vier pakketten.
:::

| Wat faalt | Waar zit het |
| :--- | :--- |
| De gateway | De gateway zelf, een filter dat ICMP weggooit, of bij VRRP een overname die nog bezig is. Zie [Routering](/networking/routing-basics). |
| Een extern adres, terwijl de gateway antwoordt | Achter de gateway: routering, NAT, een firewall of de provider. Meet het pad hieronder. |
| Een naam, terwijl het externe adres antwoordt | DNS. Ga naar [stap 6](#stap-dns). |
| Niets faalt, maar één dienst werkt niet | Ga naar [Website of dienst onbereikbaar](/guides/service-unreachable). |

Het pad meten: de eerste hop die niet meer antwoordt, of waar het verlies begint, is de plek.

::: code-group

<<< @/snippets/bash/network.sh#net-traceroute{bash} [traceroute]

<<< @/snippets/bash/netdiag.sh#nd-mtr{bash} [mtr]

<<< @/snippets/ps/network.ps1#net-ps-traceroute{powershell} [PowerShell]

<<< @/snippets/cmd/network.bat#net-cmd-tracert{cmd} [CMD]

:::

### 6. DNS {#stap-dns}

Lukt het om een naam om te zetten naar een adres? Lees eerst de status van het antwoord.

::: code-group

<<< @/snippets/bash/netdiag.sh#nd-dns-query{bash} [Linux]

<<< @/snippets/ps/netdiag.ps1#nd-ps-dns-query{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#nd-cmd-dns-query{cmd} [CMD]

:::

| Resultaat | Betekenis |
| :--- | :--- |
| `NOERROR` met een antwoord | DNS werkt. Klopt het adres niet, zie [Website of dienst onbereikbaar](/guides/service-unreachable#stap-naam). |
| `NOERROR` zonder antwoord | NODATA: de naam bestaat, het gevraagde type niet. |
| `NXDOMAIN` | De naam bestaat niet: een typefout of een ontbrekend record. |
| `SERVFAIL` | De server kon het antwoord niet uitzoeken. |
| `REFUSED` of `connection refused` | De verkeerde server, of geen DNS-dienst op dat adres. Controleer welke server de client uit DHCP kreeg. |
| `timed out` | Geen antwoord: een firewall of een weggevallen dienst. Vang aan de kant van de server, zie [stap 7](#stap-capture). |

### 7. Capture {#stap-capture}

Nog geen oorzaak? Kijk wat er werkelijk over de lijn gaat. Vang bij de client en, als het kan, bij de server: zie je een vraag zonder antwoord, dan weet je tussen welke twee punten het misgaat.

::: code-group

<<< @/snippets/bash/netdiag.sh#nd-capture-live{bash} [Linux]

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-capture{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#netdiag-cmd-capture{cmd} [CMD]

:::

Filters per protocol staan op [Packet capture](/tools/packet-capture#handige-filters-per-protocol).

## Checklist

- [ ] Link aan, tellers stabiel
- [ ] Adres, masker en gateway kloppen, geen `169.254`
- [ ] DHCP geeft een Offer en een ACK (alleen bij een adresprobleem)
- [ ] Gateway in de ARP-tabel met het bekende MAC
- [ ] Ping naar gateway, extern adres en naam
- [ ] Status van het DNS-antwoord gelezen
- [ ] Capture gemaakt en bewaard
- [ ] Gemeten resultaten in het ticket gezet, ook wat je hebt uitgesloten

## Related

- [Troubleshooting per laag](/networking/troubleshooting-by-layer): dezelfde vragen als interactieve beslisboom.
- [Website of dienst onbereikbaar](/guides/service-unreachable): als het netwerk werkt maar één dienst niet.
- [DHCP](/networking/dhcp-basics), [DNS](/networking/dns-basics) en [Switching](/networking/switching-basics) voor de achtergrond bij stap 3, 4 en 6.

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[DHCP]: Dynamic Host Configuration Protocol: kent automatisch IP-adres, gateway en DNS-server toe
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[ICMP]: Internet Control Message Protocol: foutmeldingen en diagnose, onder andere ping
*[NAT]: Network Address Translation: vervangt private adressen en poorten door een publiek adres
*[NODATA]: Een DNS-antwoord met status NOERROR en een lege ANSWER SECTION: de naam bestaat, het gevraagde type niet
*[NXDOMAIN]: Een DNS-status: de gevraagde naam bestaat niet
*[VLAN]: Virtual LAN: een logische scheiding van een netwerk op layer 2
*[VRRP]: Virtual Router Redundancy Protocol: twee routers delen één virtueel gateway-adres, en de Backup neemt over als de Master uitvalt
