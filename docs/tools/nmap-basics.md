---
outline: [2, 3]
---

# Nmap

Nmap ontdekt hosts en open poorten en herkent diensten en besturingssystemen. Gebruik het alleen op systemen waarvoor je toestemming hebt.

## Quick reference

| Optie | Doet |
| :--- | :--- |
| *(geen)* | Top 1000 poorten. Zonder root `-sT`, met root `-sS` |
| `-sT` / `-sS` | TCP connect (full-open) / SYN (half-open) |
| `-sU` / `-sA` | UDP-scan / ACK-scan (firewalls in kaart brengen) |
| `-sn` | Alleen host discovery, geen poortscan |
| `-Pn` | Geen host discovery, behandel alle hosts als online |
| `--reason` | Toon waarom Nmap tot een resultaat kwam |
| `-p 21` / `-p 80,443` / `-p 1-100` / `-p-` | Eén poort, lijst, bereik, alle 65.535 |
| `--top-ports <n>` / `-F` | De n meest gebruikte poorten / top 100 |
| `-sV` | Dienst en versie op open poorten |
| `-O` / `--osscan-guess` | OS-detectie / agressiever gokken |
| `-T0` ... `-T5` | Paranoid, Sneaky, Polite, Normal (standaard), Aggressive, Insane |

| Status | Betekenis |
| :--- | :--- |
| `open` | Bereikbaar en een dienst luistert |
| `closed` | Bereikbaar, geen dienst (deur open, niemand thuis) |
| `filtered` | Niet bereikbaar, status onbekend (meestal een firewall) |

### Labcommando's

<<< @/snippets/bash/nmap-lab.sh#nmap-lab{bash}

## Concepts

- **Scanning:** een netwerk afzoeken naar actieve hosts, open poorten en het type dienst.
- **Enumeration:** details verzamelen over wat de scan vond: OS, softwareversie, en daaraan gekoppelde kwetsbaarheden.

Nmap (*Network Mapper*) werkt altijd hetzelfde: data sturen en het antwoord analyseren. Het vergelijkt antwoorden met een database van **fingerprints**. Hoe meer probes, hoe nauwkeuriger de identificatie: zoals je twee mensen die allebei "Hallo" zeggen pas uit elkaar houdt als je vraagt hoe het gaat.

Een Nmap-scan heeft [elf fasen](https://nmap.org/book/nmap-phases.html). De cursus behandelt er vier:

1. **Host discovery** (ping scan)
2. **Port scanning**
3. **OS detection**
4. **Service/version detection**

Poorten identificeren applicaties op een host: het IP-adres is het adres van het appartementsgebouw, de poort het busnummer. TCP-verbindingen starten met de [three-way handshake](/networking/tcp-ip-model) (SYN, SYN/ACK, ACK); daardoor antwoordt een open poort altijd op een SYN.

### Basisscans

| Scan | Optie | Werking |
| :--- | :--- | :--- |
| **TCP connect** | `-sT` | Voltooit de handshake, werkt zonder root-rechten |
| **SYN-scan** | `-sS` | Half-open, sneller en stiller, vereist root-rechten |
| **UDP-scan** | `-sU` | Traag, nodig voor DNS, SNMP en DHCP |
| **Ping-scan** | `-sn` | Alleen host discovery |

```mermaid
sequenceDiagram
    participant N as Nmap
    participant T as Doel (open poort)
    Note over N,T: -sT (connect, full-open)
    N->>T: SYN
    T->>N: SYN/ACK
    N->>T: ACK
    N->>T: RST
    Note over N,T: -sS (SYN, half-open)
    N->>T: SYN
    T->>N: SYN/ACK
    N->>T: RST
```

- "Stealth" bij `-sS` slaat op applicatielogging: een onvoltooide verbinding wordt vaak niet gelogd. Moderne firewalls en IDS/IPS zien het wel. Het voordeel is vooral snelheid en minder bandbreedte.
- `-sS` en `-sT` vinden meestal dezelfde poorten, maar verschillen komen voor. In het lab vond de SYN-scan een extra (filtered) poort.
- Volledige lijst scantypes: [Port Scanning Techniques](https://nmap.org/book/scan-methods.html).

### Poortstatussen

| Status | Betekenis | Reactie van de host |
| :--- | :--- | :--- |
| `open` | Een dienst luistert | SYN/ACK |
| `closed` | Poort bereikbaar, geen dienst | RST |
| `filtered` | Een firewall blokkeert | Geen antwoord |

Standaard scant Nmap de top 1000 poorten. Er bestaan nog drie andere statussen (`unfiltered`, `open|filtered`, `closed|filtered`), zie [Port Scanning Basics](https://nmap.org/book/man-port-scanning-basics.html).

### Host discovery

- Als root op een lokaal netwerk gebruikt Nmap **ARP** om hosts te vinden ("wie heeft dit IP?"). Met `--reason` zie je `arp-response`.
- Nmap scant geen poorten van een host die niet uit discovery kwam. Blokkeert een host ping-probes, gebruik dan `-Pn`.
- Nmap doet ook **reverse DNS**; hostnamen zoals `webserver` of `fileserver` verraden vaak de rol.

### Timing

`-T0` tot `-T5` stellen de snelheid in. `-T1` is traag en valt minder op bij detectiesystemen. `-T5` is snel en erg luid.

| Template | Naam |
| :--- | :--- |
| `-T0` | Paranoid |
| `-T1` | Sneaky |
| `-T2` | Polite |
| `-T3` | Normal (standaard) |
| `-T4` | Aggressive |
| `-T5` | Insane |

- Snelheid kan resultaten kosten. Gangbaar: eerst een snelle scan, daarna een uitgebreide op de achtergrond.
- Een filter dat bij snel of ongewoon verkeer pakketten dropt, geeft bij `-T5` een vertekend beeld. In het lab vond pas een trage connect-scan (`-T1`, zonder sudo) de drie open poorten.
- Combineer meerdere scans tot één profiel: de output lezen is belangrijker dan het commando.

::: warning Fouten in de cursus
- De cursus schrijft `osscan-guess` met een lang streepje ervoor; dat werkt niet bij copy-paste. Gebruik `--osscan-guess`. (`-reason` met één koppelteken werkt toevallig wel, Nmap aanvaardt lange opties met één streepje, maar `--reason` is de gedocumenteerde vorm.)
- De cursus noemt `-T1` "Polite"; `-T1` is **Sneaky**, Polite is `-T2`.
- Stap 8 noemt 192.168.0.2 de fileserver; het is de webserver (de fileserver is 192.168.0.20).
:::

## Commands

Parameters staan bij [nmap](/scripting/bash#sh-nmap).

::: code-group

<<< @/snippets/bash/recon.sh#nmap_basic{bash} [Discovery]

<<< @/snippets/bash/recon.sh#nmap_advanced{bash} [Poortselectie]

<<< @/snippets/bash/recon.sh#nmap_os{bash} [Versie en OS]

<<< @/snippets/bash/nmap-lab.sh#nmap-options{bash} [Opties]

<<< @/snippets/bash/nmap-lab.sh#nmap-lab{bash} [Lab]

:::

## SOC use

- Een reeks SYN-pakketten naar veel poorten van één bron in korte tijd is een port scan, zie [Wireshark](/tools/wireshark-basics).
- SYN gevolgd door RST zonder ACK wijst op een `-sS`-scan; volledige handshakes gevolgd door RST op een `-sT`-scan.
- ARP-requests voor elk adres van een subnet zijn host discovery van binnenuit.
- Vergelijk scanresultaten met de verwachte configuratie om onbekende diensten te vinden.
- Een scan herkennen in een capture: [Verdacht netwerkverkeer, stap 3](/guides/pcap-analysis#stap-scans).

## Related

- [Poorten & Protocollen](/networking/ports-and-protocols)
- [Vulnerability scanning](/security/vulnerability-scanning-basics)
- [Firewall](/security/firewall-basics)

## References

- [Nmap Reference Guide](https://nmap.org/book/man.html)
- [Nmap scan phases](https://nmap.org/book/nmap-phases.html)
- [Timing templates](https://nmap.org/book/performance-timing-templates.html)

*[DHCP]: Dynamic Host Configuration Protocol: kent automatisch IP-adres, gateway en DNS-server toe
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
