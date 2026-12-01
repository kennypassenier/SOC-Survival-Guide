# Verdacht netwerkverkeer analyseren <Badge type="info" text="Gids" />

Je hebt een capture, of maakt er een, en zoekt wat er gebeurde. Begin breed met een overzicht en zoom dan in op de bekende patronen.

## Overview

| Stap | Vraag | Commando of filter | Verdacht |
| :--- | :--- | :--- | :--- |
| [1. Vangen](#stap-vangen) | Heb ik een capture? | `tcpdump -w`, `pktmon`, `netsh trace` | |
| [2. Overzicht](#stap-overzicht) | Wie praat met wie, hoeveel? | `tshark -q -z conv,tcp` | Onbekende bestemming, groot volume |
| [3. Scans](#stap-scans) | Opent één bron veel verbindingen? | `tcp.flags.syn == 1 && tcp.flags.ack == 0` | Veel poorten in korte tijd |
| [4. ARP](#stap-arp) | Liegt iemand over zijn MAC? | `arp.opcode == 2` | Reply zonder request |
| [5. DNS](#stap-dns) | Wat probeert een host te bereiken? | `dns`, `dns.flags.rcode != 0` | Veel NXDOMAIN, lange namen |
| [6. DHCP](#stap-dhcp) | Is er een tweede DHCP-server? | `udp port 67 or udp port 68` | Twee Server-ID's |
| [7. IDS](#stap-ids) | Wat zegt Snort? | `snort -r <bestand>.pcap` | Alerts |
| [8. Vastleggen](#stap-vastleggen) | Wat bewaar ik? | `sha256sum` | |

## Steps

### 1. Vangen en bewaren {#stap-vangen}

Vang op de plek waar je de vraag kunt beantwoorden en bewaar de capture in een bestand.

::: code-group

<<< @/snippets/bash/netdiag.sh#nd-capture-live{bash} [Linux]

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-capture{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#netdiag-cmd-capture{cmd} [CMD]

:::

- Vang liever te veel dan te weinig: een capture filter kun je achteraf niet terugdraaien.
- Werk op een kopie. De originele capture is bewijs en blijft onveranderd.
- `pktmon etl2pcap` zet een Windows-capture om voor Wireshark.

### 2. Overzicht {#stap-overzicht}

Wie praat met wie, hoeveel en hoe lang?

<<< @/snippets/bash/netdiag.sh#nd-capture-conv{bash}

In Wireshark geven **Statistics → Conversations** en **Statistics → Protocol Hierarchy** hetzelfde overzicht. Zoek naar de grootste gesprekken, bestemmingen die je niet kent en protocollen die je op dit netwerk niet verwacht.

### 3. Scans {#stap-scans}

Opent één bron in korte tijd verbindingen naar veel poorten of hosts?

<<< @/snippets/bash/netdiag.sh#nd-capture-syn{bash}

| Wat je ziet | Betekenis |
| :--- | :--- |
| Veel SYN's van één bron naar veel poorten in korte tijd | Een poortscan. Zie [Nmap](/tools/nmap-basics) voor hoe een scan eruitziet. |
| Een SYN met `A·R` als antwoord | De poort is dicht: er luistert niets. |
| Een SYN zonder antwoord | Een firewall gooit het pakket weg. |

### 4. ARP-spoofing {#stap-arp}

Stuurt iemand ARP-antwoorden waar niemand om vroeg?

<<< @/snippets/bash/netdiag.sh#nd-capture-arp{bash}

Filter in Wireshark of `tshark -Y` op `arp.opcode == 2` om alleen de replies te zien.

| Wat je ziet | Betekenis |
| :--- | :--- |
| ARP-replies zonder voorafgaande request | Ongevraagde antwoorden: zo vergiftigt een aanvaller een ARP-tabel. |
| Eén MAC-adres voor twee IP-adressen | Een host doet zich voor als een ander, vaak de gateway. |
| De gateway heeft plotseling een ander MAC | Man-in-the-middle via ARP-spoofing. |
| Duizenden nieuwe MAC-adressen op één poort | MAC-flooding. |

Zie [Switching & L2-aanvallen](/networking/switching-basics#l2-aanvallen).

### 5. DNS {#stap-dns}

DNS vertelt wat een host probeert te bereiken, nog voor er een verbinding is.

<<< @/snippets/bash/netdiag.sh#nd-capture-dns{bash}

Filter op `dns.flags.rcode != 0` voor alleen de fouten.

| Wat je ziet | Kan wijzen op |
| :--- | :--- |
| Veel `NXDOMAIN`-antwoorden voor één host | Malware die met een DGA haar C2-server zoekt. |
| Lange, willekeurige labels of veel unieke subdomeinen onder één domein | DNS-tunneling of exfiltratie. Let ook op veel `TXT`-vragen en grote antwoorden. |
| Vragen op vaste intervallen naar dezelfde naam | Beaconing. |
| Een host die een andere DNS-server gebruikt dan die uit DHCP | Omzeilen van logging en filtering. |

### 6. DHCP {#stap-dhcp}

Deelt er een tweede DHCP-server adressen uit?

<<< @/snippets/bash/netdiag.sh#nd-capture-dhcp{bash}

| Wat je ziet | Betekenis |
| :--- | :--- |
| Offers met twee verschillende Server-ID's (optie 54) | Een tweede DHCP-server, die een foute gateway of DNS-server kan uitdelen. |
| Een stroom Discovers vanaf steeds andere MAC-adressen | Een aanvaller die de pool leegtrekt (*starvation*). |

Zie [DHCP](/networking/dhcp-basics).

### 7. Snort over de capture {#stap-ids}

Laat Snort de capture beoordelen met de regels uit de configuratie.

<<< @/snippets/bash/ids.sh#snort-pcap{bash}

Parameters staan bij [Snort](/scripting/bash#sh-snort). Een alert is een startpunt: zoek het pakket erbij in de capture en lees wat er werkelijk gebeurde.

Hoeveel keer komt een alert voor? Tel ze per type:

<<< @/snippets/bash/ids.sh#snort-count{bash}

Regels lezen en zelf schrijven: [Snort](/tools/snort-basics#regelsyntax).

### 8. Vastleggen {#stap-vastleggen}

Noteer in het ticket:

- waar en wanneer je ving, en met welk filter;
- het tijdvenster van wat je vond;
- de betrokken adressen, poorten en domeinen;
- de alerts en het framenummer van de pakketten die ze bewijzen.

Bereken een hash van de capture, zodat je later kunt aantonen dat hij niet veranderd is:

<<< @/snippets/bash/security.sh#hashes{bash}

::: warning Vertrouwelijk
Onversleutelde protocollen (HTTP, FTP, Telnet, DNS) tonen wachtwoorden en inhoud in leesbare tekst. Bewaar en deel captures als vertrouwelijk.
:::

## Checklist

- [ ] Capture op het juiste punt gemaakt en het origineel bewaard
- [ ] Overzicht van gesprekken en protocollen bekeken
- [ ] Gezocht naar scans (SYN zonder ACK)
- [ ] ARP-replies zonder request gecontroleerd
- [ ] DNS-fouten, lange namen en intervallen bekeken
- [ ] Op een tweede DHCP-server gecontroleerd
- [ ] Snort over de capture gedraaid
- [ ] Bevindingen, tijdvenster en hash van de capture in het ticket gezet

## Related

- [Packet capture](/tools/packet-capture): capture en display filters, en hoe je een capture leest.
- [Wireshark](/tools/wireshark-basics): dezelfde analyse in de grafische omgeving.
- [Netwerk ligt plat](/guides/network-outage): als het om een storing gaat en niet om een aanval.

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[C2]: Command and Control: de server waarmee een aanvaller geïnfecteerde systemen aanstuurt
*[DGA]: Domain Generation Algorithm: malware die steeds nieuwe domeinnamen verzint om haar C2-server te vinden
*[DHCP]: Dynamic Host Configuration Protocol: kent automatisch IP-adres, gateway en DNS-server toe
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[IDS]: Intrusion Detection System: vergelijkt netwerkverkeer met regels en geeft een alert bij een overeenkomst
*[NXDOMAIN]: Een DNS-status: de gevraagde naam bestaat niet
