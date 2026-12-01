---
aside: false
---

# DNS: vraag, antwoord en fouten <Badge type="info" text="Networking" /> <Badge type="tip" text="Animatie" />

Hoe een naam een adres wordt, hoe je een DNS-vraag in `dig` en in een capture leest, en hoe je weigering van stilte onderscheidt.

## Concepts

### DNS in twee pakketten
Bijna elke verbinding begint met een DNS-vraag: welk adres hoort bij deze naam? Een vraag is meestal **één UDP-pakket** van een willekeurige poort naar poort 53 van de server, en het antwoord is één pakket terug. Beide dragen hetzelfde **ID**: zo koppelt de client een antwoord aan zijn vraag. Werkt DNS niet, dan lijkt "het netwerk" stuk, terwijl een ping naar een adres gewoon werkt.

### De status van een antwoord
Elk antwoord heeft een status. Lees die eerst.

| Status | Betekenis |
| :--- | :--- |
| `NOERROR` | De vraag is beantwoord. Staat er toch niets in de ANSWER SECTION, dan is het **NODATA**: de naam bestaat, het type niet. |
| `NXDOMAIN` | De naam bestaat niet. |
| `REFUSED` | De server wil niet antwoorden. |
| `SERVFAIL` | De server kon het antwoord niet uitzoeken. |

::: tip NODATA is geen eigen foutcode
NODATA is een antwoord met `NOERROR` en een lege ANSWER SECTION (RFC 2308). Een programma dat het als `NXDOMAIN` leest, denkt dat een host niet bestaat terwijl alleen het adrestype ontbreekt. Een host die eerst AAAA vraagt en NODATA krijgt, vraagt daarna gewoon A.
:::

### Een dig-antwoord lezen
```text
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 33282
;; flags: qr aa rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1
;; QUESTION SECTION:
;web.lab.test. IN A
;; ANSWER SECTION:
web.lab.test. 0 IN A 10.97.0.80
;; SERVER: 10.97.0.53#53(10.97.0.53) (UDP)
```

| Regel | Betekenis |
| :--- | :--- |
| `status: NOERROR` | De vraag is beantwoord. |
| `id: 33282` | Het nummer van de vraag. Het antwoord draagt hetzelfde nummer. |
| `flags: qr aa rd ra` | `qr`: dit is een antwoord. `aa`: authoritative, de server is de baas over deze naam. `rd`, `ra`: de client vroeg om recursie en de server biedt die aan. |
| `QUESTION SECTION` | De vraag: naam en type (`A` is een IPv4-adres). |
| `ANSWER SECTION` | Het antwoord. Het getal voor `IN` is de **TTL**: hoeveel seconden je het antwoord mag onthouden. |
| `SERVER: 10.97.0.53#53` | Welke server antwoordde, op welke poort en over UDP. |

### In tcpdump
```text
10.97.0.10.57818 > 10.97.0.53.53: 62979+ [1au] A? web.lab.test. (53)
10.97.0.53.53 > 10.97.0.10.57818: 62979* 1/0/1 A 10.97.0.80 (57)
```
`62979+` is het ID, met `+` voor "recursie gevraagd". `A? web.lab.test.` is de vraag. Het antwoord draagt hetzelfde ID, met `*` voor authoritative. `1/0/1` betekent: 1 antwoord, 0 records in AUTHORITY, 1 extra record. Zie je een vraag, zoek dan het antwoord met hetzelfde ID. Ontbreekt dat, dan heb je het begin van een storing gevonden.

### Recordtypen
| Type | Wat het zegt | Voorbeeld |
| :--- | :--- | :--- |
| `A` / `AAAA` | Naam naar IPv4- of IPv6-adres. | `web.lab.test. A 10.94.0.80` |
| `PTR` | Adres naar naam (omgekeerd opzoeken, `dig -x`). | `80.0.94.10.in-addr.arpa. PTR web.lab.test.` |
| `CNAME` | Een naam is een andere naam voor een tweede. | `www.lab.test. CNAME web.lab.test.` |
| `MX` | Welke server de mail voor het domein aanneemt. | |
| `TXT` | Vrije tekst: SPF, DKIM, verificatiecodes. | |
| `SRV` | Waar een dienst draait: server, poort, prioriteit. | |
| `NS` / `SOA` | De naamservers van een zone en de zone-eigenschappen. Alleen als de server gezaghebbend (*authoritative*) is. | |

In dnsmasq maakt `--host-record=web.lab.test,10.94.0.80` een A-record en vanzelf het PTR-record terug. `--address=/vast.lab.test/10.94.0.82` maakt alleen het A-record (en is bedoeld om een heel domein naar één adres te sturen). `--cname=www.lab.test,web.lab.test` maakt een CNAME, die samen met het A-record van `web` in één antwoord komt.

### Twee manieren waarop het misgaat
| Symptoom | Wat je in de capture ziet | Wat het betekent |
| :--- | :--- | :--- |
| `connection refused` | Een ICMP-melding `udp port 53 unreachable` | Het apparaat op dat adres bestaat en antwoordt, maar er draait geen DNS-dienst. De server is verkeerd ingesteld, of de dienst luistert op een ander adres. `dig` probeert het drie keer. |
| `timed out` | De vraag gaat de deur uit en er komt **niets** terug | Een firewall die DNS stil weggooit, of een weggevallen dienst. De vraag komt wel aan, de teller van de firewallregel loopt op en de server ziet niets. |

Weigering of stilte is het eerste wat je in een capture leest, en het wijst naar een andere plek om te zoeken. Een ping naar de server die wel slaagt, bewijst dat het pad in orde is.

## Animatie

Volg een DNS-vraag van begin tot einde, en zie weigering en time-out naast elkaar. De tabellen tonen de vragen van de client, de zone van de server, wie er op poort 53 luistert en de teller van de firewallregel.

<PacketWizard scenario="dns" />

## Commands

De commando's met parameters staan in de referenties:

- [DNS met dig](/scripting/bash#sh-dig) (Linux)
- [DNS-onderzoek](/scripting/powershell#ps-dns) (PowerShell: `Resolve-DnsName`)
- [nslookup & de DNS-cache](/scripting/cmd#cmd-dns) (CMD)

<<< @/snippets/bash/netdiag.sh#netdiag-dns{bash}

::: code-group

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-dns{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#netdiag-cmd-dns{cmd} [CMD]

:::

## SOC use

Dit deel is een aanvulling en niet gemeten: het gaat over detectie, niet over de werking.

- **Het DNS-log vertelt wat een host probeert te bereiken**, nog voor er een verbinding is. Een alert op een IP-adres is zwakker dan een alert op de naam die erachter zat.
- **Veel `NXDOMAIN`-antwoorden van één host** passen bij malware die willekeurig gegenereerde domeinnamen probeert (DGA) om haar C2-server te vinden.
- **Lange, willekeurige labels** of een hoog aantal unieke subdomeinen onder één domein wijzen op DNS-tunneling of exfiltratie. Let ook op ongewoon veel `TXT`-vragen en grote antwoorden.
- **Regelmatige vragen op vaste intervallen** naar dezelfde naam zijn *beaconing*.
- **Een host die een andere DNS-server gebruikt dan die uit DHCP** (bijvoorbeeld een publieke resolver) omzeilt jullie logging en filtering. Zie [DHCP](/networking/dhcp-basics): DHCP geeft de DNS-server door.
- **Weigering of stilte?** Bij een storing: eerst de status lezen, dan pas zoeken. `NXDOMAIN` is een antwoord; een time-out is geen antwoord.
- **Stappenplan:** [Netwerk ligt plat, stap 6](/guides/network-outage#stap-dns) bij een storing, [Verdacht netwerkverkeer, stap 5](/guides/pcap-analysis#stap-dns) bij een onderzoek.

## References

* **Interne referenties:** [DHCP](/networking/dhcp-basics), [Ports & protocols](/networking/ports-and-protocols), [Packet capture](/tools/packet-capture) en [Troubleshooting per laag](/networking/troubleshooting-by-layer).
* **Standaarden:** [RFC 1035: Domain Names](https://datatracker.ietf.org/doc/html/rfc1035) en [RFC 2308: negatieve caching, met NODATA](https://datatracker.ietf.org/doc/html/rfc2308).
* **Meetgegevens:** dnsmasq 2.91, dig 9.20, Debian 13, gemeten op 26 november 2026.

*[DGA]: Domain Generation Algorithm: malware die steeds nieuwe domeinnamen verzint om haar C2-server te vinden.

*[C2]: Command and Control: de server waarmee een aanvaller geïnfecteerde systemen aanstuurt
*[DHCP]: Dynamic Host Configuration Protocol: kent automatisch IP-adres, gateway en DNS-server toe
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[ICMP]: Internet Control Message Protocol: foutmeldingen en diagnose, onder andere ping
*[NODATA]: Een DNS-antwoord met status NOERROR en een lege ANSWER SECTION: de naam bestaat, het gevraagde type niet
*[PTR]: Een DNS-record dat een adres naar een naam omzet (omgekeerd opzoeken, dig -x)
*[TTL]: Time To Live: de teller in een IP-header die bij elke router met 1 daalt
