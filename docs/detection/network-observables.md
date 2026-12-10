---
outline: [2, 3]
---

# Network Observables

Observables zijn aanwijzingen om een event te begrijpen en ongeautoriseerde activiteit te detecteren. Een observable die op kwaadaardige activiteit wijst, heet ook **Indicator of Compromise** (IOC) of kortweg indicator. Ze vormen de basis van cyber threat intelligence (CTI).

::: danger Raak verdachte infrastructuur niet aan
Ping, traceroute, surf of scan nooit naar IP-adressen of domeinen die je onderzoekt. Gebruik bronnen zoals VirusTotal die het voor je opzoeken.
:::

## Quick reference

### Adjudicatie: wat maakt een observable verdacht?

| Signaal | IP | Domein |
| :--- | :--- | :--- |
| Door derden gemarkeerd (leveranciers, overheden, experts) | ✓ | ✓ |
| Rechtstreeks gelinkt aan malware of kwaadaardig gedrag (bv. C2 in logs) | ✓ | ✓ (vaker: malware gebruikt meestal domeinen voor C2) |
| Buiten de verwachte geografie | ✓ | |
| Exit node van een anonimiseringsnetwerk (TOR, commerciële VPN) | ✓ | |
| Verdachte of onbekende registrant in Whois | | ✓ |
| Zeer recent geregistreerd | | ✓ |

| Tegenindicatie | Waarom |
| :--- | :--- |
| **Cloudhosting en CDN's** | Eén AWS- of Akamai-IP draagt veel applicaties van veel organisaties; één slechte klant laat het hele IP verdacht lijken |
| **Medewerkers met VPN of TOR** | Anonimiseringsdiensten hebben ook legitiem gebruik voor privacy |
| **IP's wisselen van eigenaar** | Domeinen bij een IP veranderen door herallocatie |

### VirusTotal

| Tab | Wat je noteert |
| :--- | :--- |
| **Detection** | Aantal *malicious*-verdicts |
| **Details** (IP) | *Basic Properties*: land en **Autonomous System Label** (vergelijkbaar met Whois) |
| **Details** (domein) | *Last DNS Records* (A-record) en *Whois* (Admin Organization, aanmaakdatum) |
| **Relations** | *Passive DNS Replication* (domeinen bij een IP) en *Communicating Files* |

VirusTotal (van Google) aanvaardt **gedefangde** waarden: `185.122.58[.]89` werkt gewoon.

Zonder browser: de DNS-dienst van **Team Cymru** geeft het AS, prefix en registerland van een IP. De vraag gaat naar Team Cymru, niet naar het verdachte IP. Zie [Van een IP-adres naar een AS](/networking/bgp-and-the-internet#van-een-ip-adres-naar-een-as).

<<< @/snippets/bash/netdiag.sh#netdiag-asn{bash}

### TLP en PAP

| Kleur | TLP: met wie mag je delen? | PAP: wat mag je doen? |
| :--- | :--- | :--- |
| **CLEAR** / WHITE | Iedereen | Geen beperkingen |
| **GREEN** | De community (deelnemende organisaties) | Actieve acties: pingen, verkeer blokkeren, honeypot |
| **AMBER** | Beperkt: deelnemers, organisatie, klanten | Passief en tools van derden: sniffen, VirusTotal, ANY.RUN |
| **AMBER+STRICT** | Alleen deelnemers en de eigen organisatie | |
| **RED** | Alleen de deelnemers zelf | Niet-detecteerbare acties: alleen logs lezen |

PAP houdt rekening met hoe diep een aanvaller zit en het risico dat hij merkt dat hij ontdekt is.

### Pyramid of Pain

```mermaid
flowchart TB
    T["TTPs: zeer moeilijk"] --- To["Tools: uitdagend"]
    To --- N["Network/Host artifacts: vervelend"]
    N --- D["Domain names: simpel"]
    D --- I["IP addresses: makkelijk"]
    I --- H["Hash values: triviaal"]
```

Hoe hoger, hoe moeilijker voor de aanvaller om de detectie te omzeilen en hoe breder bruikbaar de indicator. Een IP dat bij één aanval gebruikt werd, heeft weinig waarde voor detectie elders.

## Concepts

### Waarom delen werkt

1. Een aanvaller valt bedrijf A aan vanaf 123.123.123.123.
2. A blokkeert het niet, maar detecteert het en kent het IP.
3. A deelt het IP met B en C.
4. De aanvaller probeert later B vanaf hetzelfde IP.
5. B blokkeert de aanval dankzij de gedeelde informatie.

NIST definieert threat intelligence als dreigingsinformatie die verzameld, omgezet, geanalyseerd, geïnterpreteerd of verrijkt is om context te geven voor beslissingen.

### Soorten network observables

IP-adressen, domeinnamen, e-mailadressen, URL's, waarden van HTTP-headers en meer. Deze pagina focust op IP's en domeinen.

**Defangen**: waarden onschadelijk maken zodat niemand er per ongeluk op klikt of naartoe verbindt, zoals `microsoft[.]com` of `123[.]123[.]123[.]123`. Office maakt van een URL anders automatisch een klikbare link.

### IP-adressen

Een IP identificeert een toestel en kan bron of bestemming zijn van ongeautoriseerde toegang, malwareverspreiding, command and control of een botnet. Een IP waarvandaan kwaadaardig werd ingelogd, helpt om andere gecompromitteerde accounts te vinden: welke accounts logden in vanaf hetzelfde IP?

### Domeinnamen

DNS koppelt een naam aan IP-adressen: het **A-record** wijst naar de webserver, het **MX-record** naar de mailserver. Zie [DNS](/networking/dns-basics).

Verschillen met IP's:

1. Een domein kan naar meerdere IP's wijzen.
2. Aanvallers veranderen de IP's achter een domein vaak (A-record aanpassen).
3. Onder één domein bestaan meerdere hostnamen, zoals `box1.company.example` en `box2.company.example`.

Domeinen zijn vaker specifiek gelinkt aan een campagne, phishing of malware. Uit een advisory: zoek welke systemen dat domein proberen te resolven en onderzoek die eerst.

### Bronnen van observables

- Rapporten van eigen onderzoeken.
- Advisories van overheden, zoals [CISA](https://www.cisa.gov/topics/cyber-threats-and-advisories).
- Sharingorganisaties zoals [ISAC's](https://www.nationalisacs.org/).
- Securityleveranciers.
- Publieke threat feeds en databanken.

Uit IOC's leer je de TTP's van een dreiging; die kennis deel je zodat anderen proactief kunnen blokkeren.

### Observables in TheHive

| Taak | Hoe |
| :--- | :--- |
| Observables van een case | Tab **Observables** in de case |
| Bevindingen noteren | Klik op de observable > hover over **Description** > **Edit** > tekst > **Save** |
| Markeren als IOC | Schakelaar **IoC** in de observable |
| Delen en handelen | Velden **TLP** en **PAP** onder de beschrijving van de case |

De stap voor stap werkwijze staat in de gids [Observables onderzoeken](/guides/observable-research).

## SOC use

- Een IOC is een datapunt, geen bewijs: weeg verdicts, relaties en context samen.
- Noteer bij elke observable wat je vond en waar, zodat een collega je oordeel kan volgen.
- Kijk naar de TLP voor je iets deelt en naar de PAP voor je iets doet.
- Investeer in detecties hoger op de Pyramid of Pain; IP- en hashlijsten veranderen snel.

## Related

- [Observables onderzoeken](/guides/observable-research): stappenplan voor IP's en domeinen
- [Network Detection Basics](/detection/network-detection-basics)
- [Security Ticketing](/soc/security-ticketing): TheHive
- [Kill Chain & ATT&CK](/security/attack-frameworks): TTP's

## References

- [David Bianco: The Pyramid of Pain](https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html)
- [FIRST: Traffic Light Protocol 2.0](https://www.first.org/tlp/)
- [NIST CSRC Glossary: threat intelligence](https://csrc.nist.gov/glossary/term/threat_intelligence)
- [VirusTotal](https://www.virustotal.com)

*[IOC]: Indicator of Compromise: een spoor dat op een compromittering wijst, zoals een IP-adres of hash
*[CTI]: Cyber Threat Intelligence
*[TLP]: Traffic Light Protocol: regels voor het delen van informatie
*[PAP]: Permissible Actions Protocol: welke acties toegestaan zijn bij een onderzoek
*[CDN]: Content Delivery Network
*[C2]: Command and Control: de server waarmee een aanvaller geïnfecteerde systemen aanstuurt
*[TOR]: The Onion Router: een anonimiseringsnetwerk
*[ISAC]: Information Sharing and Analysis Center
*[CISA]: Cybersecurity and Infrastructure Security Agency (VS)
*[TTP]: Tactics, Techniques and Procedures: de werkwijze van een aanvaller
