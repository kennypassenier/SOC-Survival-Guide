# OpenVAS

OpenVAS is de open source vulnerability scanner van Greenbone. Je bedient hem via de webinterface Greenbone Security Assistant (GSA). Het concept staat op [Vulnerability Scanning](/security/vulnerability-scanning-basics).

## Quick reference

| Taak | Waar in GSA |
| :--- | :--- |
| Overzicht van bevindingen en CVE's | Dashboard na aanmelden |
| Scans bekijken en starten | **Scans > Tasks** |
| Rapport openen | Link in de kolom **Last Report** van een task |
| Bevindingen op ernst | Tabblad **Results** in het rapport |
| Details en CVE van een bevinding | Klik op de naam, onderaan **References** |
| Nieuwe scan | Toverstaf-icoon > **Advanced Task Wizard** |
| CVSS-score berekenen | **Help > CVSS Calculator** |

### Kolommen in Results {#results}

| Kolom | Betekenis |
| :--- | :--- |
| **Vulnerability** | Naam van de bevinding; klik voor Summary, Insight, Impact, Solution en References |
| **Solution type** | Puzzelstukje: soort oplossing (bijvoorbeeld een update) |
| **Severity** | Ernst, op basis van CVSS of de eigen inschatting van de scanner |
| **QoD** | *Quality of Detection*: hoe betrouwbaar de detectiemethode is |
| **Host** | IP-adres en hostnaam van het doel |
| **Location** | Poort en protocol waarop de bevinding gedaan werd |
| **Created** | Wanneer de bevinding gevonden werd |

## Een scan opzetten {#scan}

Een **task** bestaat uit een naam, een **target** (een of meer hosts) en een **scan config** (welke tests er lopen). Je kunt een task met de hand starten of op een schema laten draaien.

1. **Scans > Tasks**, toverstaf-icoon, **Advanced Task Wizard**.
2. Vul in: **Task Name**, **Scan Config** `Full and fast`, **Target Host(s)** gescheiden door komma's (`<ip>,<ip>`).
3. **Create** start de scan meteen. Een volledige scan van twee hosts duurt ongeveer tien minuten.
4. Bij 100% open je het rapport via **Last Report** en het tabblad **Results**.

::: tip Targets groeperen
Groepeer targets per rol (webservers, fileservers) of per zone (DMZ, intern). Zo vergelijk je rapporten en plan je scans per groep.
:::

## Een rapport lezen {#rapport}

1. Begin bovenaan in **Results**: hoogste ernst eerst.
2. Open de bevinding en lees **Summary**, **Insight** en **Impact**: onder welke voorwaarden werkt het, en welke rechten heeft een aanvaller nodig?
3. Open de CVE onder **References** en lees de beschrijving in de NVD.
4. Weeg af: is de host vanaf internet bereikbaar, welke andere bevindingen op dezelfde host maken het erger?
5. Noteer de oplossing uit **Solution**, meestal een versie waarnaar je moet updaten.

## SOC use

- Bij een alert op een host: zoek de host op in het laatste rapport. Een open kwetsbaarheid die past bij de alert maakt die alert dringend.
- Een bevinding zonder CVE (standaardwachtwoord, anonieme FTP) krijgt een ernst van de scanner zelf. Controleer of de situatie bewust zo is.
- Hoge QoD betekent een betrouwbare detectie. Bij lage QoD bevestig je de bevinding eerst, bijvoorbeeld door de versie van de dienst na te kijken.

## Related

- [Vulnerability Scanning](/security/vulnerability-scanning-basics): risico, CVE, CVSS en soorten kwetsbaarheden.
- [Nmap](/tools/nmap-basics): welke poorten openstaan, voor je een volledige scan draait.
- [Patching](/security/patching-basics): de meest voorkomende oplossing.

## References

* **Interne referenties:** [Vulnerability Scanning](/security/vulnerability-scanning-basics) (concept)
* **Officiële documentatie:** [Greenbone Community Documentation](https://greenbone.github.io/docs/latest/)

*[CVE]: Common Vulnerabilities and Exposures: een publiek bekende kwetsbaarheid met een eigen ID, zoals CVE-2020-1938
*[CVSS]: Common Vulnerability Scoring System: score van 0.0 tot 10.0 voor de ernst van een kwetsbaarheid
*[DMZ]: Demilitarized Zone: een netwerksegment voor diensten die vanaf internet bereikbaar zijn
*[GSA]: Greenbone Security Assistant: de webinterface van OpenVAS
*[NVD]: National Vulnerability Database: de databank van NIST met alle CVE's en hun scores
*[QoD]: Quality of Detection: hoe betrouwbaar een detectie van OpenVAS is
