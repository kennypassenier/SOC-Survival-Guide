---
aside: false
---

# Het OSI-model

Het OSI-model (*Open Systems Interconnection*) verdeelt netwerkcommunicatie in zeven lagen. Het is het referentiekader voor troubleshooting en analyse: je benoemt op welke laag een probleem of aanval zich afspeelt en weet daarmee welk gereedschap past.

## De zeven lagen

| Layer | Naam | PDU | Functie | Adressering | Voorbeelden |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 7 | Application | Data | Interface voor applicaties en protocollen | URL, hostnaam | HTTP, DNS, SMTP, SSH |
| 6 | Presentation | Data | Formattering, encryptie, compressie | n.v.t. | TLS, JPEG, ASCII |
| 5 | Session | Data | Sessies opzetten, onderhouden en afsluiten | n.v.t. | RPC, NetBIOS-sessies |
| 4 | Transport | Segment (TCP) / datagram (UDP) | Betrouwbaarheid, flow control en poorten | Poortnummers | TCP, UDP |
| 3 | Network | Pakket | Routering tussen netwerken | IP-adres | IP, ICMP, IPsec |
| 2 | Data Link | Frame | Levering binnen het lokale netwerk | MAC-adres | Ethernet, ARP, 802.1Q |
| 1 | Physical | Bits | Overdracht van signalen | n.v.t. | Koper, glasvezel, Wi-Fi |

::: tip Ezelsbruggetjes
- **7 naar 1:** **A**lle **P**rima **S**ystemen **T**ransporteren **N**etjes **D**e **F**rames.
- **1 naar 7:** **P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way.
- Uit de cursus, 7 naar 1: **A**ll **P**eople **S**eem **T**o **N**eed **D**ata **P**rocessing.
- Uit de cursus, 1 naar 7: **P**eople **D**on't **N**eed **T**hose **S**tupid **P**ackets **A**nyway.
:::

## Wat gebeurt er per laag

### Layer 7: Application
De applicatie vertaalt een actie naar een protocolverzoek, bijvoorbeeld `GET /index.html HTTP/1.1`.

### Layer 6: Presentation
Zorgt dat data leesbaar en veilig is voor de ontvanger. Hier vallen encryptie (TLS), compressie en tekencodering onder.

### Layer 5: Session
Beheert de dialoog tussen twee systemen: opzetten, onderhouden en netjes afsluiten van een sessie.

### Layer 4: Transport
Knipt data in **segmenten** (TCP) of **datagrammen** (UDP) en voegt poortnummers toe, zoals 443 voor HTTPS. TCP zorgt voor volgorde en herhaling bij verlies.

### Layer 3: Network
Bepaalt de route door het netwerk. Data wordt een **pakket** met bron- en doel-IP-adres.

### Layer 2: Data Link
Levert frames tussen direct verbonden apparaten op het lokale netwerk. Hier worden MAC-adressen gebruikt.

### Layer 1: Physical
Zet bits om in elektrische signalen, lichtpulsen of radiogolven.

## Encapsulation en decapsulation

```mermaid
flowchart TB
    subgraph Z["Zender"]
        direction TB
        Z7["7 Application: data"] --> Z4["4 Transport: + TCP-header"] --> Z3["3 Network: + IP-header"] --> Z2["2 Data Link: + Ethernet-header en trailer"] --> Z1["1 Physical: bits"]
    end
    subgraph O["Ontvanger"]
        direction BT
        O1["1 Physical: bits"] --> O2["2 Data Link: Ethernet-header verwijderd"] --> O3["3 Network: IP-header verwijderd"] --> O4["4 Transport: TCP-header verwijderd"] --> O7["7 Application: data"]
    end
```

- **Encapsulation (zenden):** de data gaat van layer 7 naar layer 1. Elke laag voegt een eigen **header** toe, en layer 2 ook een **trailer**.
- **Decapsulation (ontvangen):** de data gaat van layer 1 naar layer 7. Elke laag leest zijn eigen header, verwijdert die en geeft de rest door.

### Het pakket van laptop tot webserver

<PacketWizard />

## OSI in de praktijk van een SOC

| Layer | Wat je daar onderzoekt | Typisch gereedschap |
| :--- | :--- | :--- |
| 7 | Verdachte URL's, DNS-queries, user-agents | Proxy-logs, SIEM, Wireshark |
| 6 | Certificaten, TLS-versies | `openssl`, Wireshark |
| 4 | Open poorten, scans, SYN-floods | Nmap, firewalllogs |
| 3 | IP-reputatie, routing, geo-afwijkingen | `ping`, `traceroute`, firewalls |
| 2 | ARP-spoofing, MAC-flooding, VLAN-hopping | Switchlogs, `arp`, Wireshark |
| 1 | Kabelbreuk, signaalverlies | Fysieke controle |

## Media- en hostlagen {#media-host}

| Groep | Lagen | Rol |
| :--- | :--- | :--- |
| **Host layers** | 5, 6, 7 | Communicatie tussen applicaties; Session regelt ook authenticatie en autorisatie van een sessie |
| **Media layers** | 1, 2, 3, 4 | Adressering, transport en levering van de data |

| Transport | Kenmerken | Gebruik |
| :--- | :--- | :--- |
| **TCP** | Segmenten, foutcontrole, volgorde, opnieuw verzenden bij verlies | Web, mail, bestanden: alles waar elke byte telt |
| **UDP** | Datagrammen, geen leveringsgarantie, sneller | Streaming, games, DNS |

## Apparaten per laag {#apparaten}

| Apparaat | Laag | Werkt met |
| :--- | :--- | :--- |
| **Switch** | 2 | Frames en MAC-adressen binnen het lokale netwerk |
| **Layer 3 switch** | 2 en 3 | Routeert ook tussen VLAN's |
| **Router** | 3 | Pakketten en IP-adressen tussen netwerken |
| **Packet filter** | 3 | Vroege firewalls: filteren op IP |
| **Stateful firewall** | 4 | Houdt TCP-verbindingen bij |
| **Next-generation firewall** | 7 | Filtert op applicatie en inhoud |

Zeg daarom altijd op welke laag een apparaat werkt: "een layer 3-switch" zegt meer dan "een switch".

## OSI in Wireshark {#wireshark}

Wireshark volgt geen van beide modellen precies: het voegt OSI-lagen 5 tot 7 samen tot één Application-laag, maar houdt Physical en Data Link apart. In het venster **Packet Details** staat de laagste laag bovenaan.

| Rij in Packet Details | Laag | Wat je er vindt |
| :--- | :--- | :--- |
| **Frame** | Geen: metadata van Wireshark | Encapsulation type, *Protocols in frame* (van laag naar hoog) |
| **Radiotap Header**, **802.11 radio information** | 1 (alleen bij een draadloze capture) | Datarate, signaalsterkte in dBm, kanaal, frequentie (2,4 of 5 GHz) |
| **IEEE 802.11** of **Ethernet II** | 2 | Bron- en doel-MAC; `ff:ff:ff:ff:ff:ff` is broadcast |
| **Internet Protocol Version 4** | 3 | Bron- en doel-IP, het ingepakte protocol (TCP) |
| **Transmission Control Protocol** | 4 | Bron- en doelpoort, sequence- en acknowledgement-nummers |
| **Hypertext Transfer Protocol** | 7 | Het verzoek (`GET / HTTP/1.1`) of het antwoord |
| **Line-based text data** | 7 | De inhoud die de server terugstuurde |

- Een capture op een kabel begint bij laag 2; alleen een draadloze capture heeft laag 1-informatie.
- Een **beacon** is een broadcast van een draadloos accesspoint dat zijn netwerk aankondigt; het bevat geen hogere lagen.
- Bij een HTTP-antwoord toont Wireshark een extra rij met de TCP-segmenten die samengevoegd werden.
- Wireshark noemt alles een "packet", ook als het technisch een frame is.

Filters en kolommen: [Wireshark](/tools/wireshark-basics).

## Further reading

- [TCP/IP-model](/networking/tcp-ip-model): het praktische model waarop het internet draait.
- [Packet Lifecycle](/networking/packet-lifecycle): één HTTP-verzoek van klik tot server, laag voor laag.
- [Network Troubleshooting](/networking/network-troubleshooting-basics): de lagen als diagnosemethode.

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[ICMP]: Internet Control Message Protocol: foutmeldingen en diagnose, onder andere ping
*[PDU]: Protocol Data Unit: de naam van de data per laag: segment, packet, frame, bits
*[SIEM]: Security Information and Event Management: platform dat logs verzamelt en correleert
*[TLS]: Transport Layer Security: versleutelt verkeer, onder meer voor HTTPS
*[VLAN]: Virtual LAN: een logische scheiding van een netwerk op layer 2
