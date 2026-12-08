---
outline: [2, 3]
---

# Spearphishing with an Attachment

Een gerichte phishingmail met een bijlage kan code uitvoeren, maar ook zonder malware schade doen (bijvoorbeeld een nepfactuur). Deze pagina toont hoe je zo'n mail en bijlage triageert (headers, hash, CTI, sandbox) en hoe je daarna in je telemetrie vaststelt of iemand de bijlage opende.

De algemene stappen voor mailanalyse (rode vlaggen, headers, SPF/DKIM/DMARC) staan op [Spearphishing with a Link](./spearphishing-with-a-link). Deze pagina behandelt wat bij een bijlage anders is.

## Quick reference

### Waarom een bijlage schadelijk is

| Doel van de aanvaller | Hoe |
| :--- | :--- |
| Code uitvoeren | De gebruiker draait een bijgevoegd uitvoerbaar bestand |
| Code uitvoeren | Misbruik van een kwetsbaarheid of misconfiguratie in een clientapplicatie of het OS |
| Geld buitmaken | Nepfactuur die de gebruiker betaalt (geen malware nodig) |

Niet elke schadelijke bijlage bevat malware. Zonder malware-alert of verdachte processen kan de bijlage toch geopend zijn.

Directe `.exe`-bijlagen worden meestal door e-mailgateways en endpointbescherming tegengehouden. Daarom verbergen aanvallers code in gewone documenten (*carrier files*): PDF, Office of een ander bekend type. De gebruiker denkt een document te openen en voert onbewust code uit. De methode hangt af van de applicatie (voert die scripts uit?) en van beschikbare kwetsbaarheden.

### Kenmerken van spearphishing met bijlage

- Onderwerp en tekst afgestemd op de ontvanger.
- Minder taalfouten dan bij massaphishing.
- Minstens één bijlage.
- Een `Reply-To` die afwijkt van `From` komt vaak voor.
- Een belangrijk document in een ongebruikelijk formaat (bv. `.doc` waar je een PDF verwacht).

### Analyse in vier stappen

| Stap | Wat |
| :--- | :--- |
| 1 | Zichtbare velden: `From`, `To`, `CC`, onderwerp, body |
| 2 | Headers: `Date`, `Return-Path`, `Reply-To`, `Content-Type`, `Message-ID`, `Received`, SPF/DKIM/DMARC, `X-` |
| 3 | Triage van de bijlage: veilig hanteren, CTI-dienst, sandbox |
| 4 | Vaststellen of iemand de bijlage opende |

`Received` toont de servers onderweg. Gebruik dat om te zien wie nog meer de mail kreeg: ook als maar één gebruiker meldde, kunnen er andere ontvangers zijn.

### Een bijlage veilig hanteren

| Doe | Reden |
| :--- | :--- |
| Open de bijlage niet op je eigen systeem | Voorkomt infectie |
| Zet de bijlage in een met wachtwoord beveiligd zipbestand | Vooral om per ongeluk openen te voorkomen, niet voor vertrouwelijkheid |

### CTI-dienst (bv. VirusTotal)

Upload het bestand of, liever, alleen de **hash** (SHA256).

| Wat je leest | Gebruik |
| :--- | :--- |
| Aantal en soort kwaadaardige verdicten | Onderbouwt of het bestand schadelijk is en hoe je verder analyseert |
| Tags (bv. CVE's, `ole-autolink`) | Geeft aan welke kwetsbaarheid of techniek wordt misbruikt |
| Hashwaarden | Het bestand terugvinden (meestal via EDR) ongeacht naam of pad, en toekomstige kopieën blokkeren |
| Detections en Community | Verdict per antivirusleverancier en meldingen van onderzoekers |

::: warning Uploaden maakt een bestand openbaar
Wat je indient, kan voor iedereen zichtbaar worden, ook voor de aanvaller. Die ziet dan dat je zijn malware ontdekte en kan ontwijken of zijn tactiek aanpassen. Weeg voordeel tegen risico, overleg met ervaren collega's en volg het beleid van je organisatie. Zoek eerst op de hash: heeft iemand anders het bestand al ingediend, dan vind je de resultaten zonder zelf te uploaden.
:::

### Sandbox (detonatie)

Je voert het bestand uit in een afgeschermde omgeving en observeert het gedrag. Methoden: handmatig in een eigen omgeving, automatisch via een sandboxdienst, of handmatig met een debugger (alleen voor gevorderden).

| Uitvoer | Wat je ermee doet |
| :--- | :--- |
| **Alerts** | Verdicten van de sandbox als leidraad |
| **TTP's** | Acties die overeenkomen met ATT&CK-technieken (dat is geen bewijs dat de actie kwaadaardig is) |
| **Procesevents** | Gestarte, gestopte of gewijzigde processen, ook kindprocessen |
| **Bestandsevents** | Aangemaakte, verwijderde, gewijzigde of gelezen bestanden |
| **Netwerkevents** | DNS en verbindingen: IP's, poorten, URL's, parameters |
| **Registerevents** | Bv. een uitvoerbaar bestand in `ImagePath` onder Services: persistence |

Test met hetzelfde besturingssysteem en dezelfde versie als de gebruiker. Surf of verbind nooit zelf naar adressen uit een sandboxrapport van echte malware.

### Sandboxtabs en bijbehorende logbron

| Tab in de sandbox | Lijkt op | Zoek in |
| :--- | :--- | :--- |
| HTTP Requests | Applicatielaag | Webproxylogs |
| Connections | Netwerk- en transportlaag | Firewalllogs |
| DNS Requests | Applicatielaag | DNS-logs |
| Threats | IDS/IPS | IDS/IPS-logs |

### Stappen in de SIEM (Wazuh)

1. Open **Security Events**, kies index `wazuh-archives-*` en open het tabblad **Events**.
2. Stel een absoluut tijdvenster in rond de verzenddatum van de mail (UTC).
3. Zoek op het IP-adres van de kwaadaardige server (gedefangd: `159[.]65[.]249[.]205`).
4. Voeg kolommen toe uit de EDR-events: `data.win.eventdata.user`, `data.win.eventdata.destinationIp`, `data.win.eventdata.destinationPort`, `data.win.eventdata.image`, `data.win.system.message`.
5. Bevestig met de andere logbronnen: verwijder die kolommen en voeg `data.dstport`, `decoder.name`, `data.action` en `data.url` toe.
6. Lees uit `decoder.name` het type log (`squid-accesslog` voor de proxy, `kernel` voor de firewall) en bevestig de HTTP-status in `data.id`.
7. Open `full_log` om de oorspronkelijke regel te lezen.

| Wazuh-veld | Betekenis |
| :--- | :--- |
| `data.win.eventdata.user` | Account dat het proces draaide |
| `data.win.eventdata.destinationIp` en `destinationPort` | Waarmee het endpoint verbond |
| `data.win.eventdata.image` | Programma (`WINWORD.EXE`, `mshta.exe`, `powershell.exe`) |
| `data.win.system.message` | Type event (proces gemaakt, netwerkverbinding) |
| `data.dstport` | Doelpoort in proxy- en firewalllogs |
| `decoder.name` | Soort log |
| `data.action` | Actie, bv. `ALLOW` bij de firewall of `TCP_MISS` bij de proxy |
| `data.url` | Opgevraagde URL |
| `data.id` | HTTP-statuscode bij de proxy |

## SOC use

- De `From` van een bekend merk bewijst niets. Vergelijk met `Reply-To` en `Return-Path`.
- Een mail die van een groot bedrijf lijkt te komen maar een beveiligingsincident met een lijst van getroffen gebruikers in een `.doc` stuurt, is verdacht: een echte melding komt rechtstreeks en meestal als PDF of mededeling.
- SpamAssassin-score onder 5.0 betekent dat de mail waarschijnlijk door spamfilters komt. Een lage score zegt dus niets over de bijlage.
- Een tool kan een bestand als zonder OLE aanmerken terwijl andere diensten dat wel zien. Gebruik meerdere bronnen.
- Een hoog aantal antivirusverdicten (bv. 40 van 60) en meerdere sandboxen met een malwareverdict zijn voldoende om verder te zoeken in de SIEM.
- Een Word-document dat een HTA-bestand downloadt is een *dropper*: het eigenlijke payload is het gedownloade bestand. Alle impact hangt af van een geslaagde download. De payload zelf kan de aanvaller wijzigen, dus de IOC's die hij produceert zijn onbetrouwbaar; de download is het belangrijke event.
- Zoek in de SIEM naar dezelfde ketens als de sandbox liet zien: `WINWORD.EXE` verbindt naar het IP, daarna `mshta.exe` naar dezelfde bestemming, daarna `powershell.exe` naar een andere poort (reverse shell).
- Bevestig vondsten met meerdere logbronnen: EDR toont het proces, de proxy het verzoek en de URL, de firewall de verbinding. Zo bewijs je een gebeurtenis voorbij redelijke twijfel en weet je welke bron je nodig hebt voor het volgende detail.
- Een `200` in het proxylog en `ALLOW` in het firewalllog bij de verbinding naar het kwaadaardige IP bevestigen dat de verbinding gelukt is.
- Hoofdletters tellen bij veldnamen in Wazuh (zoeken op veldnaam is hoofdlettergevoelig).
- Zoek na een bevestigde besmetting ook de overige ontvangers (via `Received`) en zoek de hash in je EDR.

## Concepts

### Aanvalsketen met een OLE-dropper

De sandbox liet een bekende kwetsbaarheid in de verwerking van OLE-objecten door Office en WordPad zien (de Mandiant-analyse hoort bij CVE-2017-0199).

```mermaid
sequenceDiagram
    autonumber
    participant U as Gebruiker
    participant W as WINWORD.EXE
    participant A as Aanvallersserver
    participant M as mshta.exe
    participant P as powershell.exe
    U->>W: Opent het document (user execution)
    W->>A: HTTP-verzoek voor een HTA-bestand (poort 8080)
    A-->>W: Content-Type application/hta
    Note over W: Het register wijst mshta.exe aan als handler
    W->>M: Start mshta.exe
    M->>A: Zelfde verzoek voor het HTA-bestand
    M->>P: HTA-bestand draait PowerShell-commando's
    P->>A: Eén TCP-verbinding (reverse shell, poort 4242)
```

### Tags die je tegenkomt

| Tag | Betekenis |
| :--- | :--- |
| `ole-embedded`, `ole-autolink` | Het document bevat een ingebed of gekoppeld OLE-object |
| `macros` | Het document bevat macro's |
| `metasploit` | Offensief framework voor exploits |
| `meterpreter` | De reverse-shellpayload van Metasploit |

### Scenario: Adobe-mail met impactedusers.doc

Een gebruiker meldt een mail van "Adobe" over een beveiligingsincident met een Word-bijlage met getroffen gebruikers. Analyse:

1. De spamscore is goed (de mail komt door filters), `Reply-To` wijkt af van `From`.
2. De hash van de bijlage geeft op VirusTotal een groot aantal malwareverdicten en de tags `ole-autolink` en enkele CVE's.
3. Een eerdere sandboxrun (Windows 7, zoals de gebruiker) toont: `ole-embedded`, `metasploit`, `meterpreter`, een HTA-download en een reverse shell.
4. In Wazuh staan EDR-events van het endpoint met dezelfde verbindingen, plus proxy- en firewalllogs die de download bevestigen.

Conclusie: de gebruiker opende de bijlage en het systeem is gecompromitteerd.

## Related

- [Spearphishing with a Link](./spearphishing-with-a-link)
- [Web activity logs](./web-activity-logs)
- [Execution in Windows](./execution-in-windows)
- [Persistence in Windows](./persistence-in-windows)

## References

**Interne referenties**

- [Spearphishing with a Link](./spearphishing-with-a-link)
- [Web activity logs](./web-activity-logs)
- [Execution in Windows](./execution-in-windows)
- [Network observables](./network-observables)

**Officiële documentatie**

- [Mandiant: CVE-2017-0199 en de HTA-handler](https://www.mandiant.com/resources/blog/cve-2017-0199-hta-handler)
- [SpamAssassin](https://spamassassin.apache.org/)
- [VirusTotal](https://www.virustotal.com/)

**MITRE ATT&CK**

- [T1566.001: Spearphishing Attachment](https://attack.mitre.org/techniques/T1566/001/)
- [T1204: User Execution](https://attack.mitre.org/techniques/T1204/)
- [T1218.005: Mshta](https://attack.mitre.org/techniques/T1218/005/)
- [T1059.001: PowerShell](https://attack.mitre.org/techniques/T1059/001/)

*[OLE]: Object Linking and Embedding
*[HTA]: HTML Application
*[SHA256]: Secure Hash Algorithm 256-bit
