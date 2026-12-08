---
outline: [2, 3]
---

# Spearphishing with a Link

E-mail is nog steeds de meest gebruikte aanvalsroute. Deze pagina toont hoe je een gemelde phishingmail met een link analyseert (headers, domein, reputatie, sandbox) en hoe je daarna in je telemetrie vaststelt of de gebruiker de link heeft aangeklikt.

## Quick reference

### Soorten mailaanvallen

| Type | Doel | Gericht op |
| :--- | :--- | :--- |
| **Spam** | Reclame, malware of oplichting | Massa |
| **Phishing** | Gevoelige gegevens buitmaken (wachtwoorden, kaartnummers) | Massa, niet gericht |
| **Spearphishing** | Hetzelfde, maar afgestemd op specifieke personen of organisaties | Gericht |

Alle drie vallen onder [T1566: Phishing](https://attack.mitre.org/techniques/T1566/). De sub-techniek voor een link is [T1566.002: Spearphishing Link](https://attack.mitre.org/techniques/T1566/002/). Een mail die vraagt om inloggegevens te bevestigen is phishing, geen spam: het kan leiden tot verlies van toegang tot cloud-apps zoals Microsoft 365.

### Rode vlaggen in een mail

| Teken | Wat je ziet |
| :--- | :--- |
| Taalfouten | Meer fouten bij massaphishing; spearphishing is meestal netjes |
| Lege onderwerpregel of body | Haastig gemaakt, of de schade zit in een bijlage |
| Onbekende afzender | Geen eerder contact |
| Verkeerd gespeld domein | `googel.com` in plaats van `google.com`, of `co1gate.com` in plaats van `colgate.com` |
| Vreemde of onveilige vraag | Inloggen, gegevens bevestigen, een app installeren |
| Gezag | Naam van een bekend bedrijf of een officieel klinkende afzender |
| Urgentie | "URGENT", dreiging met gevolgen, zodat je niet nadenkt |
| SPF, DKIM of DMARC faalt | Afzender is niet geverifieerd |
| Waarschuwing van de e-mailgateway | Je beveiliging zag het ook |
| Specifiek voor spearphishing | Inhoud afgestemd op de ontvanger, minstens één link |

### Headers die je leest

| Header | Betekenis | Let op |
| :--- | :--- | :--- |
| `Date` | Wanneer de afzender verstuurde, met UTC-offset | Nodig voor je zoekvenster in de SIEM; controleer de tijdzone |
| `From` | Zichtbare afzender | Kan vervalst zijn |
| `To`, `CC` | Ontvangers | Wie is er nog meer getroffen? |
| `Subject` | Onderwerp | Urgentie, dreiging |
| `Return-Path` | Waar bounces naartoe gaan | Verschilt vaak van `From` |
| `Reply-To` | Waar een antwoord naartoe gaat | Een ander domein dan `From` is een sterk signaal |
| `Message-ID` | Unieke id van het bericht | Handig om dezelfde mail terug te vinden |
| `Received` | De servers onderweg | Laat het pad zien |
| `Content-Type` | Soort inhoud, bv. `text/plain` of `image/png` | Afbeeldingen zitten Base64-gecodeerd in de mail |
| `X-...` | Aangepaste velden van een mailprogramma of server | Inhoud verschilt per systeem |

Beveiligingsheaders (zoek `=pass`):

| Mechanisme | Controleert |
| :--- | :--- |
| **SPF** | Komt de mail van een IP-adres dat voor dat domein mag versturen? |
| **DKIM** | Klopt de digitale handtekening van het domein? |
| **DMARC** | Wat moet er gebeuren als SPF of DKIM faalt? |

```text
dkim=pass header.i=@gmail.com header.s=20230702
spf=pass (google.com: ... designates 209.85.220.41 as permitted sender)
dmarc=pass (p=NONE sp=QUARANTINE dis=NONE) header.from=gmail.com
```

::: tip Tijdnotatie
Een tool kan de datum anders tonen dan de ruwe header: `Tue, 24 Feb 2024 14:33:10 -0400` wordt dan `2024-02-24T18:33:10Z`. Reken altijd om naar de tijdzone van je telemetrie.
:::

### Delen van een link

Met "domein" bedoel je tweede-niveau plus topniveau, bijvoorbeeld `google.com`. Het domein is een losse observable die je apart onderzoekt (reputatie, registratiedatum). Zie [Network observables](./network-observables).

| Vorm van een link in een mail | Opmerking |
| :--- | :--- |
| Klikbare tekst | De zichtbare tekst kan een ander adres tonen dan de echte bestemming |
| Klikbare afbeelding | Idem |
| Platte URL | Meteen zichtbaar |

```html
<a href="https://google.com">bing.com</a>
```

De lezer ziet `bing.com`, maar de klik gaat naar `google.com`.

### Een verdachte link veilig behandelen

| Doe | Doe niet |
| :--- | :--- |
| Haal de echte URL uit de HTML of uit een mailanalysetool | Klik niet op de link |
| Markeer de tekst en kopieer die | Surf niet naar de link buiten een sandbox |
| Defang de URL voor je hem deelt of noteert | Plak de link niet onbeschermd in tickets of chat |
| Kopieer daarna iets anders om je klembord te wissen | Zet zelf geen sandbox op zonder training |

Defangen:

| Origineel | Gedefangd |
| :--- | :--- |
| `google.com` | `google[.]com` |
| `http://www.google.com` | `http[:]//www.google.com` |

### Welke telemetrie toont een klik

| Bron | Wat je zoekt |
| :--- | :--- |
| **EDR** | Meldt soms expliciet dat de gebruiker een link in een verdachte mail aanklikte; plus DNS, URL's en verbindingen |
| **Webproxy** | Bezoek aan de URL |
| **Firewall** | Verbinding met het IP van het domein (zelden de URL zelf) |
| **NIDS** | Alert als de URL bij een signatuur past |
| **SIEM** | Alles hierboven op één plek |

Zoek op meer dan de volledige URL:

- DNS-queries naar het domein, of domein plus subdomein.
- Netwerkverkeer naar het IP-adres van het domein.
- Bezoeken aan de URL zelf.
- Bezoeken aan een URL met hetzelfde pad en dezelfde parameters.

### Stappen in de SIEM (Wazuh)

1. Open **Security Events** en kies index pattern `wazuh-archives-*`. Alleen die index bevat alle events, niet alleen de alerts.
2. Open het tabblad **Events**.
3. Stel een absoluut tijdvenster in rond de verzenddatum van de mail (de `Date` header, in UTC).
4. Zoek op het verdachte **domein** (niet op de volledige URL).
5. Voeg de kolommen `data.srcip`, `data.url` en `data.id` toe.
6. Lees uit `data.srcip` welke machine contact had, en uit `data.id` de HTTP-statuscode.

## SOC use

- Begin met de zichtbare velden en de headers. Een `From` van het echte merk bewijst niets: `From` is te vervalsen. Vergelijk daarom `From`, `Reply-To` en `Return-Path`.
- Een afwijkend `Reply-To` en een linktekst die een ander domein toont dan de `href` zijn sterke aanwijzingen voor misleiding.
- Reputatie zonder treffer sluit een domein niet uit. Combineer meerdere bronnen: VirusTotal, Cisco Talos, Spamhaus (blocklists) en WHOIS (registratiedatum).
- Een recent geregistreerd domein is niet op zich verdacht, maar wel een punt in de afweging. Aanvallers kopen soms oude domeinen om spamfilters te omzeilen.
- Een sandbox laat zien wat de link doet. Test met hetzelfde besturingssysteem en dezelfde versie als je gebruikers.
- Eén bron is nooit genoeg. Een verdict van een sandbox kan op één commentaar in de broncode berusten.
- Geen klik: haal de mail uit de inbox en ga verder. Wel een klik: onderzoek de impact en escaleer indien nodig.
- Spearphishingcampagnes bestaan meestal uit meer dan één poging. Zoek ook naar verwante domeinen, subdomeinen en IP-adressen, niet alleen naar de URL uit deze ene mail.
- Je telemetrie kan het bezoek missen (geen URL-logging, mail buiten het netwerk geopend). Zoek daarom op DNS en verbindingen naast URL's.
- Een HTTP-status `200` in het proxylog is niet altijd een geslaagde verbinding: ook een foutpagina van de proxy geeft `200`. Controleer met extra telemetrie.
- Noteer domein, URL en bron-IP als observables in het ticket (TheHive).

## Concepts

### Waarom mail zo vaak wordt gebruikt

- Iedereen heeft een mailadres.
- Je spreekt een mens rechtstreeks aan en kunt vragen om een actie (social engineering).
- Zonder schadelijke bijlage ziet antivirus niets: de hele interactie verloopt in de browser.
- Het is eenvoudig te doen, ook zonder veel technische kennis.

### Analyse in vijf stappen

```mermaid
flowchart TD
    A[Gemeld ticket met .eml] --> B[1. Zichtbare velden lezen]
    B --> C[2. Headers analyseren]
    C --> D[3. Domein van de link onderzoeken]
    D --> E[4. Volledige link onderzoeken]
    E --> F{5. Heeft de gebruiker geklikt?}
    F -- Nee --> G[Mail verwijderen en sluiten]
    F -- Ja --> H[Impact onderzoeken en escaleren]
```

| Stap | Methode |
| :--- | :--- |
| 3. Domein | Reputatie (VirusTotal, Talos), blocklists (Spamhaus), WHOIS |
| 4. Volledige link | CTI-bronnen, een sandbox zoals AnyRun, of een eigen sandbox (alleen met training) |

### Hulpmiddelen in het lab

| Tool | Gebruik |
| :--- | :--- |
| TheHive | Ticketsysteem; bijlage `.eml` downloaden, observables vastleggen |
| EML Analyzer | Parseert de `.eml`: basisheaders, andere headers, body en geëxtraheerde URL's |
| VirusTotal | Reputatie van URL of domein |
| WHOIS | Registratiedatum en registrant |
| AnyRun | Sandboxrapport met verdict, tags en threats |
| Wazuh | Proxylogs doorzoeken op het domein |

### Scenario: toothbrush-mail

Een gebruiker meldt een mail van "support@colgate.com" over een besmette slimme tandenborstel in een botnet. De link leidt naar een nagemaakte site die om een app-download vraagt. In de analyse valt op:

- Het onderwerp is alarmerend en urgent.
- `Reply-To` wijst naar een ander domein dan `From`.
- De zichtbare linktekst toont het echte domein, de `href` een domein met één teken verschil (cijfer `1` in plaats van letter `l`).
- De sandbox taggt de site als phishing en meldt een threat op basis van een gespiegelde website (commentaar in de broncode).
- In `wazuh-archives-*` staat voor het verdachte domein een verzoek van één client-IP met status `200`.

Conclusie: de mail is kwaadaardig en de gebruiker heeft de link aangeklikt.

## Related

- [Network observables](./network-observables)
- [Web activity logs](./web-activity-logs)
- [SIEM search expressions](./siem-search-expressions)

## References

**Interne referenties**

- [Network observables](./network-observables)
- [Web activity logs](./web-activity-logs)
- [SIEM search expressions](./siem-search-expressions)

**Officiële documentatie**

- [IANA: Message Headers](https://www.iana.org/assignments/message-headers/message-headers.xhtml)
- [VirusTotal](https://www.virustotal.com/)
- [Cisco Talos Reputation Center](https://talosintelligence.com/reputation_center/)

**MITRE ATT&CK**

- [T1566: Phishing](https://attack.mitre.org/techniques/T1566/)
- [T1566.002: Spearphishing Link](https://attack.mitre.org/techniques/T1566/002/)
- [T1204: User Execution](https://attack.mitre.org/techniques/T1204/)

*[SPF]: Sender Policy Framework
*[DKIM]: DomainKeys Identified Mail
*[DMARC]: Domain-based Message Authentication, Reporting and Conformance
*[CTI]: Cyber Threat Intelligence
*[WHOIS]: Protocol voor registratiegegevens van domeinen
*[EML]: Bestandsformaat voor een opgeslagen e-mailbericht
