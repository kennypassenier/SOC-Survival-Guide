---
outline: [2, 3]
---

# Wireshark

Wireshark leest en decodeert pakketten uit een live capture of een `.pcap`-bestand. Het is het gereedschap om te zien wat er werkelijk over de lijn gaat.

## Quick reference

### Display filters uit de cursus

| Filter | Toont |
| :--- | :--- |
| `icmp` | Ping-verkeer |
| `icmp or arp` | ICMP **of** ARP (`and` zou niets tonen: een pakket is nooit beide) |
| `http or dns` | HTTP of DNS |
| `!(arp or icmp or dns)` | Alles behalve ARP, ICMP en DNS |
| `ip.src == 192.168.0.1` / `ip.dst == 192.168.0.1` | Verzonden door / naar dat adres |
| `ip.addr == 192.168.0.1` | Van **of** naar dat adres |
| `eth.addr == 00:01:02:03:04:05` | Van of naar dat MAC-adres |
| `tcp.port == 22` | Van of naar TCP-poort 22 |
| `telnet`, `ftp`, `ftp-data` | Telnet, FTP-commando's, FTP-bestandsinhoud |
| `http.cookie` | HTTP-pakketten met een Cookie-header |
| `ip.addr==192.168.1.1 && ip.addr==172.16.0.1 && http` | Conversation filter plus protocol |

### Waar vind je wat

| Actie | Menu |
| :--- | :--- |
| Interface kiezen en capture starten | **Capture > Options** > interface > Start |
| Capture stoppen | Rood vierkant in de werkbalk |
| Opslaan | **File > Save As...** |
| Eén sessie volgen | Rechtsklik > **Follow > TCP Stream** (of **HTTP Stream**) |
| Alle verkeer tussen twee hosts | Rechtsklik > **Conversation Filter > IPv4** |
| Bestanden uit HTTP-verkeer halen | **File > Export Objects > HTTP** |
| Kleurregels bekijken | **View > Coloring Rules...** |
| Pakket in eigen venster | Dubbelklik op het pakket |

### Labcommando's

::: code-group

<<< @/snippets/bash/wireshark-lab.sh#ws-setup{bash} [Setup]

<<< @/snippets/bash/wireshark-lab.sh#ws-traffic{bash} [Verkeer genereren]

:::

## Concepts

Wireshark is een *packet analyzer* (ook *traffic* of *protocol analyzer*): het onderschept pakketten en ontleedt ze om informatie te halen over de inhoud, de betrokken partijen of het netwerk zelf. Vergelijk het met een röntgentoestel voor netwerken. Protocollen zijn de taal: als pakketten de woorden zijn, zijn protocollen de grammatica.

| Rol | Gebruikt Wireshark om |
| :--- | :--- |
| Netwerkengineer | Prestatieproblemen op te lossen |
| Security analyst | Inbraakpogingen te bekijken en interne controles te valideren |
| Forensisch analist | Inbreuken en malwareverspreiding te reconstrueren |
| Pentester | Gevoelige info te vinden voor een eerste voet binnen |

Naast Ethernet kan Wireshark ook capturen op Bluetooth, USB, wifi en via SSH op remote apparaten. Overzicht per OS: [CaptureSetup/NetworkMedia](https://wiki.wireshark.org/CaptureSetup/NetworkMedia).

::: tip Waar capture je?
In de praktijk capture je zelden op een endpoint, maar op een switch of router met een **mirror port** (SPAN) die een kopie van alle doorgestuurde pakketten uitstuurt. Analyse gebeurt meestal achteraf op een opgeslagen capture, bijvoorbeeld na een IDS-alert.
:::

### Venster en lagen

Het pakketdetails-venster toont de lagen van een pakket van layer 1 naar boven, dus de applicatiedata staat onderaan. Zie het [TCP/IP-model](/networking/tcp-ip-model) en het [OSI-model](/networking/osi-model).

| Paneel | Inhoud |
| :--- | :--- |
| **Packet List** | Chronologische lijst, één rij per pakket. De kolom *Info* vat de rol van het pakket samen |
| **Packet Details** | Het geselecteerde pakket als boom van ingekapselde protocollen (zoals nesting dolls) |
| **Packet Bytes** | Ruwe data in hex en ASCII. Bij cleartext-verkeer vind je hier credentials en bestandsinhoud |

Een veld selecteren in Packet Details markeert de bytes, en omgekeerd.

### Display filters

Een *display filter* verbergt pakketten na de capture. Een *capture filter* (BPF, zoals in `tcpdump`) beperkt wat wordt vastgelegd.

| Filter | Doel |
| :--- | :--- |
| `icmp` | ICMP-verkeer, zoals ping |
| `arp` | ARP-verkeer |
| `http` | HTTP-verkeer |
| `dns` | DNS-queries en antwoorden |
| `ip.addr == 192.168.0.1` | Verkeer van of naar één adres |
| `tcp.port == 22` | SSH-verkeer |
| `tcp.flags.syn == 1 && tcp.flags.ack == 0` | Alleen eerste SYN-pakketten, handig bij scans |
| `http.request.method == "POST"` | HTTP POST-verzoeken |

- De **capture filter**-balk staat op het startscherm boven de lijst met interfaces; de **display filter**-balk staat onder de menubalk.
- Ook de kleuren in de Packet List zijn filterregels (**View > Coloring Rules...**). SYN- en FIN-pakketten zijn standaard **grijs**.
- Wireshark vult soms zelf de filterbalk in, bijvoorbeeld na *Follow Stream* (`tcp.stream eq 0`) of een *Conversation Filter*.

::: warning Fout in de cursus
De cursus schrijft `ether.addr` voor een MAC-filter en zegt dat het pakketten **naar** dat adres toont. Het veld heet `eth.addr` en matcht zowel bron als bestemming. Voor één richting gebruik je `eth.src` of `eth.dst`.
:::

### Streams en conversations

| | Stream | Conversation |
| :--- | :--- | :--- |
| Groepeert | Eén sessie (TCP: van SYN tot FIN of RST) | Al het verkeer tussen twee endpoints, ongeacht sessie of protocol |
| Gebruik | Eén login, één bestandsoverdracht reconstrueren | Startpunt bij protocollen zonder sessies, daarna filteren op protocol |
| Menu | Follow > TCP/HTTP Stream | Conversation Filter > IPv4 |

- In een Follow-venster is de **client rood** en de **server blauw**.
- Bij telnet zie je elke getypte letter twee keer (de server echoot ze terug), behalve het wachtwoord: `ttuusseerr`.
- FTP gebruikt een apart kanaal voor bestandsinhoud: `ftp` toont de commando's en credentials, `ftp-data` de inhoud van de bestanden.

::: info HTTP is stateless, niet connectionless
De cursus noemt HTTP "connection-less". HTTP draait over TCP en heeft dus wel verbindingen met SYN en FIN. HTTP is wel **stateless**: elke request staat op zichzelf, daarom gebruiken webapplicaties **cookies** om een sessie te herkennen.
:::

### Analyse

- **Follow TCP Stream:** voegt alle pakketten van een sessie samen (client in rood, server in blauw).
- **Export Objects:** haalt bestanden uit HTTP-verkeer.
- **Statistics:** *Conversations* en *Protocol Hierarchy* geven snel een overzicht van een capture.
- **ARP** toont alleen hosts in het eigen subnet en is handig om live hosts te vinden. Afwijkingen wijzen op MAC-spoofing, MITM of NAC-falen.

::: warning Gevoelige data
Onversleutelde protocollen (HTTP, FTP, Telnet) tonen wachtwoorden en inhoud in leesbare tekst. Behandel captures als vertrouwelijk.
:::

::: tip Op de opdrachtregel
Op een server of router zonder grafische omgeving gebruik je tcpdump en TShark. Zie [tcpdump & TShark](/tools/packet-capture).
:::

## Commands

Parameters staan bij [tcpdump, tshark, nc & Wireshark](/scripting/bash#sh-capture) en [Wireshark Basics](/scripting/bash#sh-wireshark-lab).

::: code-group

<<< @/snippets/bash/recon.sh#capture{bash} [Capture]

<<< @/snippets/bash/wireshark-lab.sh#ws-setup{bash} [Lab setup]

<<< @/snippets/bash/wireshark-lab.sh#ws-traffic{bash} [Lab verkeer]

:::

## SOC use

- Een patroon van gelijke pakketten op vaste intervallen kan *beaconing* naar een C2-server zijn.
- Ongebruikelijke DNS-queries (lange, willekeurige namen) wijzen op DNS-tunneling.
- Een gedownload en meteen verwijderd bestand is niet weg: met **Export Objects** haal je het uit de capture.
- Cookies die na logout blijven staan zijn trackers of een fout in de applicatie.
- Gebruik [Poorten & Protocollen](/networking/ports-and-protocols) om verkeer te duiden.
- Een capture in vaste volgorde doorlopen: [Verdacht netwerkverkeer](/guides/pcap-analysis).

## Related

- [tcpdump & TShark](/tools/packet-capture)
- [Snort](/tools/snort-basics)
- [Verdacht netwerkverkeer](/guides/pcap-analysis)

## References

- [Wireshark display filter reference (man page)](https://www.wireshark.org/docs/man-pages/wireshark-filter.html)
- [Wireshark User's Guide: Using Wireshark](https://www.wireshark.org/docs/wsug_html_chunked/ChapterUsing.html)
- [Wireshark cheat sheet (StationX)](https://www.stationx.net/wireshark-cheat-sheet)

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[BPF]: Berkeley Packet Filter: de syntax voor capture filters in tcpdump
*[C2]: Command and Control: de server waarmee een aanvaller geïnfecteerde systemen aanstuurt
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[ICMP]: Internet Control Message Protocol: foutmeldingen en diagnose, onder andere ping
*[MITM]: Man-in-the-Middle
*[NAC]: Network Access Control
*[SPAN]: Switched Port Analyzer: een mirror port op een switch
