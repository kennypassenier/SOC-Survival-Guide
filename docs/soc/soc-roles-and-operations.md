---
outline: [2, 3]
---

# SOC Roles & Operations

Wat een Security Operations Center doet, wie er werkt, met welke technologie, en hoe een analist alerts afhandelt.

## Quick reference

### Monitoringcyclus

```mermaid
flowchart LR
    T["Triage<br/>belangrijkste alert kiezen"] --> A["Analyze<br/>alert en context"]
    A --> J{"Adjudicate<br/>ongeautoriseerd?"}
    J -- "OK" --> C["Close alert"]
    J -- "Not OK" --> X["Action"]
    X --> E1["Escalate"]
    X --> E2["Close alert"]
    X --> E3["Declare incident"]
    X --> E4["Contain asset"]
    X --> E5["Other"]
    C --> T
    E1 --> T
```

Doet een SOC dit 24x7x365, dan heet de monitoring *continuous*.

### Adjudicatie

```mermaid
flowchart TD
    EV["Event gebeurt"] --> P["Alert wordt gemaakt"]
    EV --> NP["Geen alert"]
    P --> TP["True positive"]
    P --> FP["False positive"]
    P --> UN["Unknown"]
    NP --> FN["False negative"]
    TP --> UA["Unauthorized activity"]
    TP --> BA["Benign activity"]
```

| Uitkomst | Betekenis volgens de cursus |
| :--- | :--- |
| **True positive** | De actie uit de alert is echt gebeurd. Kan kwaadaardig of onschuldig (*benign*) zijn |
| **False positive** | De actie uit de alert is **niet** gebeurd |
| **False negative** | Er is bewijs van een actie, maar er kwam geen alert |
| **Unknown** | Analyse kon het niet beslissen |

### Drie soorten alerts

| Type | Werkt met | Sterk | Zwak | Voorbeeld |
| :--- | :--- | :--- | :--- | :--- |
| **Signature** | Bekend patroon (tekst of binair) | Weinig false positives | Mist nieuwe of aangepaste dreigingen | `lsadump::` uit Mimikatz in een commandline |
| **Anomaly** | Afwijking van een baseline | Vindt onbekende dreigingen | Meer false positives | 50 GB uitgaand verkeer waar 5 GB normaal is |
| **Correlation** | Combinatie of volgorde van events | Context, multi-stage en *low and slow* aanvallen | Regels moeten goed onderhouden worden | *Impossible travel*: login uit de VS en vijf minuten later uit Mexico |

## Concepts

### Functies van een SOC

Defensive security operations draaien om **monitoren, detecteren, reageren en herstellen**. Proactieve activiteiten zoals compliance-audits of pentests vallen erbuiten. De SOC is het centrale punt, met 24/7 toezicht en snelle reactie.

| Functie | Inhoud |
| :--- | :--- |
| **Security awareness & training** | De organisatie leren over best practices, actuele dreigingen en veilig gedrag |
| **Vulnerability management** | Kwetsbaarheden in assets bijhouden en met IT laten oplossen (patch, configuratie, andere mitigatie) |
| **Continuous monitoring** | Alerts, netwerkverkeer, endpoints en gebruikersgedrag op patronen en afwijkingen bekijken |
| **Threat intelligence** | Informatie verzamelen over nieuwe dreigingen, kwetsbaarheden en werkwijzen van aanvallers |
| **Incident response** | Dreiging beoordelen en ingrijpen: systemen isoleren, accounts uitschakelen, terug naar normaal |

Geen SOC? Dan voeren IT-medewerkers of externe consultants dezelfde functies uit, bijvoorbeeld IT-beheerders die ook alerts bekijken. De kunst is zoveel security te betalen als nodig om het risico aanvaardbaar te houden.

### Rollen

| Rol | Taak |
| :--- | :--- |
| **Security Analyst** | Eerste lijn: alerts monitoren, triage, logs interpreteren, escaleren. Werkt met de SIEM |
| **SOC Manager / Lead** | Strategie, staffing, training, coördinatie, rapporteren aan het management |
| **Incident Responder** | Incidenten indammen, oorzaak verwijderen, herstellen, communicatie coördineren |
| **Security Engineer** | Beheer en tuning van SOC-tools: monitoring, firewalls, IDS/IPS |
| **Threat Intelligence Analyst** | Tactieken, technieken en tools (*tradecraft*) van aanvallers volgen en rapporteren |
| **SOC Architect** | Ontwerp van een schaalbare, robuuste SOC-infrastructuur |
| **Systems Engineer / Administrator** | SOC-apparatuur uitrollen, configureren en onderhouden |
| **Threat Hunter** | Proactief zoeken naar dreigingen die detectie mist, in historische logs, verkeer en endpointdata |

Kleine SOC's combineren rollen; grote hebben er hele teams voor. Een organisatie kan een rol ook deels invullen, zoals incident responders die tussen incidenten threat hunting doen. Wat telt: de functies worden uitgevoerd zoals de risicotolerantie vraagt.

### Klassieke verdedigingstechnologie

| Technologie | Wat | Voorbeelden |
| :--- | :--- | :--- |
| **Firewall** | Filtert verkeer tussen netwerken op IP-adressen en poorten; basisopstelling blokkeert alle inkomende sessies die niet van binnenuit gestart zijn | Zie [Firewalls](/security/firewall-basics) |
| **Netwerksegmentatie** | Firewalls verdelen het netwerk, bijvoorbeeld een kantoorsegment en een segment met publieke webservers (alleen 80 en 443 binnen) | |
| **Antivirus** | Detecteert, quarantaineert en verwijdert malware op basis van signatures | Microsoft Defender, McAfee. Zie [Antivirus](/security/antivirus-basics) |
| **EDR** | Evolutie van AV: signatures plus gedragsdetectie, automatische respons en remote toegang voor responders, via een agent | CrowdStrike Falcon, Microsoft Defender for Endpoint |
| **IDS / IPS** | Inspecteert verkeer in real time met signatures, heuristiek of anomalie; van alert tot TCP-reset en IP blokkeren | Zie [IDS & IPS](/security/ids-basics) |
| **VPN** | Versleutelde verbinding voor thuiswerkers en filialen; vaak op de firewall | Zie [VPN](/networking/vpn-basics) |
| **Email gateway** | Filtert phishing, malware en spam; ingebouwd bij grote mailproviders of apart | |

Host-based IDS heet tegenwoordig meestal EDR. Je ziet nog termen als **NIPS** (Network Intrusion Prevention System) en **HIDS** (Host Intrusion Detection System).

### Moderne SOC-technologie

| Technologie | Wat | Voorbeelden |
| :--- | :--- | :--- |
| **SIEM** | Verzamelt en correleert logs en events uit veel bronnen; alerts, rapporten | Splunk, Elastic, LogRhythm, QRadar |
| **TIP** | Threat intelligence platform: verzamelt en analyseert dreigingsdata | ThreatConnect, MISP |
| **SOAR** | Automatiseert respons: lage dreigingen afhandelen, alerts verrijken, playbooks | |
| **Sandbox** | Geïsoleerde omgeving om verdachte bestanden uit te voeren en gedrag te bekijken | Joe Sandbox, Hybrid Analysis, Cuckoo |
| **Vulnerability management** | Scant op bekende kwetsbaarheden (CVE) | Qualys, Nessus. Zie [Vulnerability Scanning](/security/vulnerability-scanning-basics) |
| **Patch management** | Updates uitrollen; vaak bij IT-beheer, overlapt met security | Zie [Patching](/security/patching-basics) |
| **NTA** | Network traffic analysis: uitgebreide captures en gedragsregels bovenop NIDS | |
| **DLP** | Voorkomt dat gevoelige data ongeoorloofd de organisatie verlaat | |
| **PAM** | Beheert en audit geprivilegieerde accounts en credentials | |

### Alerts in detail

Een **security alert** is een melding dat een of meer events plaatsvonden die op kwaadaardige of ongeautoriseerde activiteit kunnen wijzen. Niet-security-alerts (een defecte schijf) tellen hier niet mee.

**Signature-based.** De oudste en meest gebruikte methode in IDS en AV. Signatures bestaan als **tekst** (zoals `lsadump::`) of **binair** (bytereeksen in hex). Een Sigma-regel voor Mimikatz zoekt bijvoorbeeld naar zulke trefwoorden.

**Anomaly-based.** Bouwt een profiel van normaal gedrag op en meldt afwijkingen. Subtypes:

- **User behavioral:** Bob werkt van 9 tot 5, maar logde om 1 uur 's nachts in op de VPN.
- **Network time and volume:** een server die nooit naar buiten verbindt, doet het plots wel.
- **Process behavior:** een standaard Windows-proces laadt op één host een onbekende DLL.

**Correlation.** Events die apart onschuldig zijn, maar samen verdacht. Gebaseerd op TTP's, threat intel of machine learning. Subtypes:

- **Multiple alerts:** meerdere alerts voor hetzelfde subject (account, systeem, applicatie).
- **Multiple events:** meerdere gewone events die samen een securityprobleem vormen.
- **Risk aggregation:** een risicoscore die over een periode een drempel overschrijdt.

::: warning Fouten in de cursus
- BitLocker staat bij de antivirusvoorbeelden, maar is schijfversleuteling, geen antivirus.
- *Microsoft Defender ATP* heet sinds 2020 **Microsoft Defender for Endpoint**.
- De cursus zegt dat traditionele firewalls op "Layer 2 en 3" filteren met IP-adressen en poorten. Poorten zitten op layer 4.
:::

## SOC use

- Werk de queue op prioriteit, niet op volgorde van binnenkomst: triage is de eerste stap.
- Een true positive is niet automatisch een incident: bepaal ook of de activiteit geautoriseerd was.
- Geef false positives door aan wie de detectieregels onderhoudt, zodat ze getuned worden.
- Een false negative ontdekken (bijvoorbeeld tijdens hunting) is waardevol: er ontbreekt een detectie.

## Related

- [Security Ticketing](/soc/security-ticketing): hoe je een alert als ticket afhandelt
- [Defensive Security & Cyber Risk](/soc/defensive-security-and-risk)
- [IDS & IPS](/security/ids-basics) en [Snort](/tools/snort-basics): signature-detectie in de praktijk
- [Kill Chain & ATT&CK](/security/attack-frameworks): TTP's

## References

- [MITRE: 11 Strategies of a World-Class Cybersecurity Operations Center](https://www.mitre.org/news-insights/publication/11-strategies-world-class-cybersecurity-operations-center)
- [Sigma-regel: Mimikatz keywords](https://github.com/SigmaHQ/sigma/blob/master/rules/windows/builtin/win_alert_mimikatz_keywords.yml)

*[SOC]: Security Operations Center
*[SIEM]: Security Information and Event Management
*[EDR]: Endpoint Detection and Response
*[SOAR]: Security Orchestration, Automation and Response
*[TIP]: Threat Intelligence Platform
*[DLP]: Data Loss Prevention
*[PAM]: Privileged Access Management
*[NTA]: Network Traffic Analysis
*[TTP]: Tactics, Techniques and Procedures: de werkwijze van een aanvaller
*[CVE]: Common Vulnerabilities and Exposures: publieke lijst van gekende kwetsbaarheden
