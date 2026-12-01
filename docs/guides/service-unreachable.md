# Website of dienst onbereikbaar <Badge type="info" text="Gids" />

Het netwerk werkt (een ping naar een extern adres lukt), maar één website of dienst niet. Test eerst vanaf de client, daarna op de server zelf.

## Overview

| Stap | Controle | Linux | Windows | Als het faalt |
| :--- | :--- | :--- | :--- | :--- |
| [1. Naam](#stap-naam) | Juist adres voor de naam? | `dig +short` | `Resolve-DnsName -Type A` | Record, cache of hosts-bestand |
| [2. Poort](#stap-poort) | Poort open vanaf de client? | `nc -zv` | `Test-NetConnection -Port` | Weigering: stap 3. Stilte: stap 4 |
| [3. Dienst](#stap-luistert) | Luistert de dienst, op welk adres? | `ss -tlnp` | `Get-NetTCPConnection -State Listen` | Dienst of configuratie |
| [4. Firewall](#stap-firewall) | Wordt het verkeer weggegooid? | `nft list ruleset` | | Regel aanpassen |
| [5. Grootte](#stap-mtu) | Hangen grote overdrachten? | `ping -M do -s 1472` | `ping -f -l 1472` | MTU black hole |
| [6. Applicatie](#stap-applicatie) | Antwoordt de applicatie? | `curl -I` | | Applicatielog |

## Steps

### 1. Naam en adres {#stap-naam}

Geeft de naam het adres dat je verwacht?

::: code-group

<<< @/snippets/bash/netdiag.sh#nd-dns-short{bash} [Linux]

<<< @/snippets/ps/network.ps1#net-ps-dns-a{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#nd-cmd-dns-query{cmd} [CMD]

:::

| Resultaat | Betekenis |
| :--- | :--- |
| Het verwachte adres | In orde. Ga naar [stap 2](#stap-poort). |
| Een ander adres | Een verkeerd record, een oud antwoord in de cache of een aangepast hosts-bestand. Controleer ze hieronder. |
| Geen antwoord of een fout | Een DNS-probleem: zie [Netwerk ligt plat, stap 6](/guides/network-outage#stap-dns). |

De cache en het hosts-bestand op Windows:

::: code-group

<<< @/snippets/ps/netdiag.ps1#nd-ps-dns-cache{powershell} [PowerShell: cache]

<<< @/snippets/cmd/netdiag.bat#nd-cmd-dns-cache{cmd} [CMD: cache]

<<< @/snippets/cmd/windows-file-system.bat#fs-type-c-windows-system32-drivers-etc-host{cmd} [CMD: hosts]

:::

::: warning Hosts-bestand
Een regel zonder `#` die een bekend domein naar een onbekend adres stuurt, is *hosts file hijacking*. Behandel dat als een incident: zie [Verdacht Windows-systeem](/guides/windows-triage#stap-hosts).
:::

### 2. Poort bereikbaar vanaf de client {#stap-poort}

Komt een verbinding naar de poort van de dienst tot stand?

::: code-group

<<< @/snippets/bash/network.sh#net-nc{bash} [Linux]

<<< @/snippets/ps/network.ps1#net-ps-port{powershell} [PowerShell]

:::

| Resultaat | Betekenis |
| :--- | :--- |
| `succeeded` of `TcpTestSucceeded : True` | De poort is open. Hangen grote overdrachten, ga naar [stap 5](#stap-mtu); anders naar [stap 6](#stap-applicatie). |
| `Connection refused` | De host antwoordt met een RST: hij is bereikbaar, maar er luistert niets op die poort. Ga naar [stap 3](#stap-luistert). |
| Time-out, geen antwoord | Een firewall gooit de SYN weg. Ga naar [stap 4](#stap-firewall). |

::: info TcpTestSucceeded : False
`Test-NetConnection` meldt alleen dat het mislukte, niet of het een weigering of een time-out was. `nc` of een capture toont het verschil: een SYN met `A·R` als antwoord is een gesloten poort, een SYN zonder antwoord een firewall.
:::

### 3. Luistert de dienst? {#stap-luistert}

Op de server zelf: draait de dienst en luistert hij op het juiste adres en de juiste poort?

::: code-group

<<< @/snippets/bash/netdiag.sh#nd-listen{bash} [Linux]

<<< @/snippets/ps/network.ps1#net-ps-listen{powershell} [PowerShell]

<<< @/snippets/cmd/network.bat#net-cmd-netstat{cmd} [CMD]

:::

| Resultaat | Betekenis |
| :--- | :--- |
| De poort staat er niet tussen | De dienst draait niet, of luistert op een andere poort. Bekijk de dienst: [systemctl](/scripting/bash#sh-processen) of [Get-Service](/scripting/powershell#ps-get-service). |
| Luistert op `127.0.0.1` of `::1` | Alleen bereikbaar vanaf de server zelf. Pas het luisteradres in de configuratie van de dienst aan. |
| Luistert op `0.0.0.0`, `::` of het adres van de server | In orde. Ga naar [stap 4](#stap-firewall). |

### 4. Firewall {#stap-firewall}

Gooit een firewall het verkeer weg? Test opnieuw zoals in stap 2 en kijk of de teller van een regel oploopt.

::: code-group

<<< @/snippets/bash/netdiag.sh#nd-nft-list{bash} [nftables]

<<< @/snippets/bash/firewall.sh#fw-iptables-list{bash} [iptables]

:::

- Een regel met een teller die oploopt terwijl je test, is de oorzaak.
- Denk ook aan de firewalls onderweg: een netwerkfirewall of de regels op een tunnel. Zie [Firewalls](/security/firewall-basics).
- Een capture aan de kant van de server toont of de SYN aankomt. `tcpdump` ziet een pakket voor de firewall het beoordeelt: aankomst in de capture bewijst nog niet dat de dienst het ontving.

### 5. Grote pakketten {#stap-mtu}

Alleen als de verbinding opkomt, maar een download, een webpagina of een bestandsoverdracht blijft hangen.

::: code-group

<<< @/snippets/bash/netdiag.sh#netdiag-mtu{bash} [Linux]

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-mtu{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#netdiag-cmd-mtu{cmd} [CMD]

:::

| Resultaat | Betekenis |
| :--- | :--- |
| Antwoord op 1472 bytes met DF | Het pad draagt 1500 bytes: geen MTU-probleem. |
| `Frag needed and DF set (mtu = 1400)` | Een smallere link onderweg, en de melding komt aan. De afzender past zich aan. |
| De grote ping verdwijnt zonder melding, een kleine werkt | Een MTU black hole: een firewall gooit de ICMP-melding weg. |

Oplossen: laat ICMP type 3 code 4 door, of zet MSS-clamping aan op de router voor de smalle link. Zie [MTU & MSS](/networking/mtu-and-mss).

### 6. De applicatie {#stap-applicatie}

Komt de verbinding tot stand en antwoordt de applicatie? Bij een website toont de HTTP-header het antwoord van de server.

<<< @/snippets/bash/network.sh#net-curl-head{bash}

Krijg je een HTTP-statuscode, dan werkt het netwerk en zit het probleem in de applicatie: configuratie, certificaat, login of een overbelaste server. Lees het log van de applicatie, en vang het verkeer als het log niets zegt (zie [Verdacht netwerkverkeer](/guides/pcap-analysis)).

## Checklist

- [ ] De naam geeft het verwachte adres; cache en hosts-bestand gecontroleerd
- [ ] Poorttest vanaf de client: open, geweigerd of stil
- [ ] Op de server: de dienst luistert op het juiste adres en de juiste poort
- [ ] Firewallregels en tellers gecontroleerd, ook onderweg
- [ ] Grote ping met DF getest (alleen als overdrachten hangen)
- [ ] Antwoord van de applicatie en haar log bekeken

## Related

- [Netwerk ligt plat](/guides/network-outage): als ook een ping naar een extern adres faalt.
- [VPN-tunnel werkt niet](/guides/vpn-tunnel): als de dienst achter een tunnel staat.
- [Poorten & protocollen](/networking/ports-and-protocols) om te weten op welke poort een dienst hoort te luisteren.

*[DF]: Don't Fragment: een IP-vlag die verbiedt dat een router een pakket knipt
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[ICMP]: Internet Control Message Protocol: foutmeldingen en diagnose, onder andere ping
*[MSS]: Maximum Segment Size: de grootste hoeveelheid TCP-data in één segment, meestal de MTU min 40
*[MTU]: Maximum Transmission Unit: de grootste pakketgrootte die een link kan dragen, op Ethernet 1500 bytes
