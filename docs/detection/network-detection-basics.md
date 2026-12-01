---
outline: [2, 3]
---

# Network Detection Basics

Bijna elke aanvalstechniek gebruikt het netwerk. Network-based detection inspecteert pakketten, apart of gegroepeerd per sessie, op verdachte of kwaadaardige inhoud.

## Quick reference

### Detectie per laag (TCP/IP)

| Laag | Bruikbare velden | Detectiemogelijkheden |
| :--- | :--- | :--- |
| **Internet** | Bron- en doel-IP | Bekende slechte IP's of netwerken uit threat intel; ruwe geolocatie naar ongewenste landen; interne IP's die niet over deze link horen te praten |
| **Transport** | Bron- en doelpoort, flags | Ongeautoriseerde poorten (bv. inkomend RDP op 3389); nieuwe, nooit eerder geziene uitgaande poorten |
| **Application** | Protocolvelden zoals HTTP-methode, URI, headers (`Host`, `User-Agent`) | Wat is normaal voor dit protocol en deze applicaties, en wat niet (bv. een Windows-commando in URL-parameters) |

### Visibility: kan je het verkeer zien?

| Factor | Vraag |
| :--- | :--- |
| **Positie** | Zit je sensor op de link waar het verkeer passeert? |
| **Toegang tot pakketdata** | Ziet het toestel de volledige inhoud of alleen bepaalde protocollen? |
| **Snelheid en capaciteit** | Kan het de snelheid en het volume aan, zonder *dropped packets* of vertraging (inline)? |
| **Protocolbegrip** | Begrijpt het toestel dit protocol? |
| **Encryptie** | Is de applicatielaag versleuteld (TLS)? |

### Drie emmers data in een pakket

| Emmer | Inhoud | Laag |
| :--- | :--- | :--- |
| 1 | De inhoud die een gebruiker verstuurt of ontvangt: mails, documenten, webpagina's, chats (vaak gewoon "data" genoemd) | Application |
| 2 | Het applicatieprotocol rond die inhoud, zoals HTTP | Application |
| 3 | Netwerkprotocollen om de inhoud in pakketten van A naar B te krijgen | Transport, Internet, Network Interface |

## Concepts

### Uitdagingen

- **Datavolume:** kwaadaardig verkeer vinden in enorme stromen, en hardware die dat op tijd verwerkt.
- **Encryptie:** veel verkeer is versleuteld, waardoor de inhoud niet te inspecteren valt.
- **Privacy:** werknetwerken dragen ook persoonlijk verkeer; detectie en privacy moeten in evenwicht blijven.

"Pakket" wordt hier algemeen gebruikt voor een stuk data onderweg; strikt genomen heet het per laag segment, datagram, enzovoort.

### TCP/IP-model

| Laag | Taak | Voorbeelden |
| :--- | :--- | :--- |
| **Application** | Ondersteunt specifieke applicaties | HTTP, DNS, SMTP |
| **Transport** | Levering tussen applicaties (TCP betrouwbaar, UDP niet) | TCP, UDP |
| **Internet** | Adressering en routering tussen netwerken | IP, ICMP |
| **Network Interface** | Fysieke verbinding tussen toestellen | Ethernet, MAC-adressen |

De cursus kiest dit model boven OSI omdat het beter aansluit bij wat je bij inspectie ziet. Een model blijft een hulpmiddel: *the map is not the territory*. Meer: [TCP/IP-model](/networking/tcp-ip-model) en [OSI-model](/networking/osi-model).

**Voorbeeldpakket** (een webverzoek):

```text
Application  GET /index.html HTTP/1.1
             Host: google.com
             User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)
             Accept: text/html,application/xhtml+xml,application/xml;q=0.9
             Connection: keep-alive
Transport    Source Port: 1288   Destination Port: 80   Seq: 1   Flags: SYN
Internet     Source IP: 122.117.188.39   Destination IP: 172.253.122.139
Network      Destination MAC: next hop/router   Source MAC: eigen toestel
```

::: info Vereenvoudigd voorbeeld
Het pakket van de cursus combineert een SYN-flag met een HTTP-verzoek. In werkelijkheid draagt de SYN van de handshake geen HTTP-data; het verzoek volgt na de handshake met flags zoals PSH en ACK.
:::

### Positie van de sensor

Een firewall op de rand van het bedrijfsnetwerk ziet al het verkeer tussen interne systemen en het internet, maar **niet** het verkeer van een thuiswerker rechtstreeks naar het internet. Oplossingen: host-based sensors op elk endpoint, of verplicht via de VPN naar het bedrijfsnetwerk en van daaruit surfen.

### Toegang en protocolbegrip

Een klassieke IDS legt de volledige inhoud van elk pakket op de link vast en beoordeelt die, ongeacht het protocol. Een webproxy bekijkt typisch alleen webprotocollen die hij kent.

### Encryptie

Bij HTTPS (HTTP over TLS) blijven de IP- en TCP-headers en de TLS-headers leesbaar, maar het applicatieprotocol niet. Sommige organisaties ontsleutelen TLS met een inspectietoestel, wat enkel lukt bij bepaalde soorten verkeer en als je de configuratie van de endpoints beheert.

### Een IP-adres opzoeken

Bij een verdacht IP is een reputatiecheck de eerste stap. In de cursus: [VirusTotal](https://www.virustotal.com) > **Search** > IP-adres invullen, bijvoorbeeld 122.117.188.39 uit het voorbeeldpakket.

### Application layer

Elk protocol vraagt eigen detectielogica. Stel jezelf de vragen:

1. Welk soort communicatie draagt dit protocol (bv. surfen)?
2. Welke applicaties zitten aan elke kant (bv. Chrome en Apache)?
3. Hoe ziet normaal verkeer eruit, en hoe kwaadaardig? "Normaal" verschilt per omgeving en applicatie.

## SOC use

- Weet waar je sensoren staan: een alert die je niet krijgt, kan liggen aan een blinde vlek, niet aan afwezige aanvallen.
- Een poort zegt iets over de applicatie, maar is geen bewijs: verkeer op 80 hoeft geen HTTP te zijn.
- Zoek de reputatie van externe IP's op, maar onthoud dat geolocatie ruw is en IP's van eigenaar wisselen.
- Gemiste pakketten (*dropped packets*) op een sensor betekenen gemiste detecties.

## Related

- [IDS & IPS](/security/ids-basics) en [Snort](/tools/snort-basics)
- [Wireshark](/tools/wireshark-basics) en [tcpdump & TShark](/tools/packet-capture)
- [Poorten & Protocollen](/networking/ports-and-protocols)
- [Verdacht netwerkverkeer](/guides/pcap-analysis)
- [Network Observables](/detection/network-observables)

## References

- [VirusTotal](https://www.virustotal.com)

*[TLS]: Transport Layer Security: versleuteling van onder meer HTTPS
*[RDP]: Remote Desktop Protocol, TCP 3389
*[IDS]: Intrusion Detection System
*[URI]: Uniform Resource Identifier: het pad en de parameters van een verzoek
