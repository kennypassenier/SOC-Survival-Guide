# Verdachte mail onderzoeken <Badge type="info" text="Gids" /> <Badge type="tip" text="Phishing" />

Een gebruiker meldt een mail, of een filter geeft een alert. Zo bepaal je of de mail kwaadaardig is, of de gebruiker op de link klikte of de bijlage opende, en wie er nog meer ontving.

## Overview

| Stap | Vraag | Waar | Verdacht |
| :--- | :--- | :--- | :--- |
| [1. Zichtbaar](#stap-zichtbaar) | Wat valt op aan afzender, onderwerp en tekst? | De mail zelf | Urgentie, gezag, onbekende afzender |
| [2. Headers](#stap-headers) | Klopt de afzender? | `From`, `Reply-To`, `Return-Path`, SPF, DKIM, DMARC | `Reply-To` op een ander domein |
| [3. Link](#stap-link) | Waar gaat de link echt heen? | `href` in de HTML | Linktekst toont een ander domein dan de bestemming |
| [4. Bijlage](#stap-bijlage) | Is het bestand schadelijk? | Hash, CTI-dienst, sandbox | `.doc` waar je een PDF verwacht |
| [5. Telemetrie](#stap-telemetrie) | Klikte of opende iemand het? | Wazuh: proxy, DNS, firewall, EDR | Verzoek met `200` vanaf een client |
| [6. Omvang](#stap-omvang) | Wie ontving het nog meer? | `To`, `CC`, `Received` | Meer ontvangers dan gemeld |
| [7. Afhandelen](#stap-afhandelen) | Mail verwijderen of escaleren | Ticket | |

## Steps

### 1. Lees de zichtbare velden {#stap-zichtbaar}

| Teken | Wat je ziet |
| :--- | :--- |
| Verkeerd gespeld domein | `co1gate.com` in plaats van `colgate.com` |
| Urgentie of dreiging | Je moet nu handelen |
| Gezag | Naam van een bekend bedrijf |
| Vreemde vraag | Inloggen, gegevens bevestigen, een app installeren |
| Lege tekst of onderwerp | De schade zit in de bijlage |

Zie de volledige lijst in [Spearphishing with a Link](/detection/spearphishing-with-a-link#rode-vlaggen-in-een-mail).

### 2. Lees de headers {#stap-headers}

Open de `.eml` in het ticket (bijvoorbeeld in TheHive) of in een tool als EML Analyzer.

| Header | Controle |
| :--- | :--- |
| `From`, `Reply-To`, `Return-Path` | Een afwijkend `Reply-To` of `Return-Path` is een sterk signaal. `From` bewijst niets: het is te vervalsen |
| `Date` | Je zoekvenster in de SIEM. Controleer de offset en reken om naar UTC |
| `Received` | De servers onderweg, en wie nog meer de mail kreeg |
| SPF, DKIM, DMARC | Zoek `=pass`. Een `fail` is een rode vlag, maar `pass` bewijst niet dat de mail veilig is |

### 3. Onderzoek de link {#stap-link}

Is er geen link, ga naar [stap 4](#stap-bijlage).

1. Klik niet. Haal de echte URL uit de HTML of uit je analysetool.
2. Defang de URL voor je hem noteert: `http[:]//www.example[.]com`.
3. Onderzoek het **domein** apart van de **volledige link**.

| Wat | Bron |
| :--- | :--- |
| Domein | VirusTotal, Cisco Talos, Spamhaus, WHOIS (registratiedatum) |
| Volledige link | CTI-bronnen, een sandbox zoals AnyRun |

Een domein zonder treffer in reputatiebronnen is niet veilig. Combineer meerdere bronnen en laat een sandbox-verdict nooit alleen staan.

### 4. Onderzoek de bijlage {#stap-bijlage}

Open de bijlage nooit op je eigen systeem. Zet haar in een met wachtwoord beveiligd zipbestand om per ongeluk openen te voorkomen.

| Stap | Doen |
| :--- | :--- |
| Hash | Bereken de SHA256 en zoek op de hash in VirusTotal |
| Verdicten en tags | Aantal malwareverdicten, tags als `ole-autolink`, `macros` |
| Sandbox | Detoneer in dezelfde OS-versie als de gebruiker; lees proces-, bestands-, netwerk- en registerevents |

::: warning Uploaden maakt een bestand openbaar
Zoek eerst op de hash. Wat je uploadt, kan de aanvaller zien. Volg het beleid van je organisatie.
:::

Een document dat een uitvoerbaar bestand of HTA-bestand downloadt is een *dropper*: de download is het belangrijke event. Zie [Spearphishing with an Attachment](/detection/spearphishing-with-an-attachment).

### 5. Zoek de telemetrie {#stap-telemetrie}

Gebruik index pattern `wazuh-archives-*` (alle events, niet alleen alerts) en een absoluut tijdvenster rond `Date`, in UTC.

| Vraag | Zoek | Bron |
| :--- | :--- | :--- |
| Klikte iemand? | Het **domein** (niet de volledige URL), kolommen `data.srcip`, `data.url`, `data.id` | Proxy, DNS |
| Verbond een host? | Het IP-adres van de server | Firewall, EDR |
| Opende iemand de bijlage? | Het IP-adres van de server, kolommen `data.win.eventdata.image`, `destinationIp`, `destinationPort` | EDR |
| Welk proces? | `WINWORD.EXE`, dan `mshta.exe`, dan `powershell.exe` | EDR |

Een `200` in het proxylog en `ALLOW` in het firewalllog bij een verbinding naar het kwaadaardige IP bevestigen dat de verbinding gelukt is. Een `200` alleen is niet genoeg: de foutpagina van de proxy geeft ook `200`.

Je telemetrie kan het bezoek missen (mail buiten het netwerk geopend, geen URL-logging). Zoek daarom ook op DNS-queries en verbindingen naar het IP. Zie [Webverkeer onderzoeken](/guides/web-activity-hunt).

### 6. Bepaal de omvang {#stap-omvang}

Lees `To`, `CC` en `Received`: ook als maar één gebruiker meldde, kunnen er meer ontvangers zijn. Zoek het domein, het IP en de hash bij andere gebruikers en in je EDR. Campagnes bestaan meestal uit meer dan één poging, dus zoek ook verwante domeinen en subdomeinen.

### 7. Handel af {#stap-afhandelen}

| Uitkomst | Actie |
| :--- | :--- |
| Mail kwaadaardig, niemand klikte of opende | Verwijder de mail uit alle mailboxen, blokkeer domein en hash, sluit het ticket |
| Mail kwaadaardig, iemand klikte of opende | Onderzoek de impact: [Verdacht proces](/guides/suspicious-process), [Nieuwe service of taak](/guides/new-persistence), [Inlogpogingen](/guides/login-attempts); escaleer |
| Mail onschuldig | Sluit het ticket met de onderbouwing |

Noteer domein, URL, IP en hash als observables in het ticket (defanged).

## Checklist

- [ ] Zichtbare velden en rode vlaggen bekeken
- [ ] Headers gelezen (afzender, `Reply-To`, `Received`, SPF, DKIM, DMARC)
- [ ] Link echt bekeken zonder te klikken, en defanged genoteerd
- [ ] Domein en volledige link in meerdere bronnen gecontroleerd
- [ ] Bijlage op hash gezocht en eventueel in een sandbox gedetoneerd
- [ ] Telemetrie doorzocht: proxy, DNS, firewall en EDR
- [ ] Overige ontvangers gezocht
- [ ] Observables en conclusie in het ticket

## Related

- [Spearphishing with a Link](/detection/spearphishing-with-a-link) en [Spearphishing with an Attachment](/detection/spearphishing-with-an-attachment)
- [Observables onderzoeken](/guides/observable-research)
- [Webverkeer onderzoeken](/guides/web-activity-hunt)
- [SIEM Search Expressions](/detection/siem-search-expressions)

## References

* **ATT&CK:** [T1566: Phishing](https://attack.mitre.org/techniques/T1566/), [T1566.002: Spearphishing Link](https://attack.mitre.org/techniques/T1566/002/), [T1566.001: Spearphishing Attachment](https://attack.mitre.org/techniques/T1566/001/)

*[SPF]: Sender Policy Framework
*[DKIM]: DomainKeys Identified Mail
*[DMARC]: Domain-based Message Authentication, Reporting and Conformance
*[CTI]: Cyber Threat Intelligence
*[EDR]: Endpoint Detection and Response
