---
outline: [2, 3]
---

# Web Activity Logs

Bijna elke aanval raakt op een bepaald moment het web. Deze pagina toont waar je webactiviteit van clients terugvindt (proxy, DNS, firewall, IDS, EDR, pakketcapture) en hoe je in Wazuh met proxy- en DNS-logs een bekende dreigingsgroep opspoort.

## Quick reference

### Telemetrie voor webactiviteit

| Bron | Wat je ziet | Sterk | Zwak |
| :--- | :--- | :--- | :--- |
| **Webproxy** | Client-IP, methode, URL, responscode, doel-IP | Veel detail, ook authenticatie | HTTPS blijft verborgen zonder TLS-inspectie; alleen webprotocollen |
| **DNS** | Client-IP en poort, opgevraagd domein, querytype, DNS-server | Eerste signaal, nog voor de verbinding | Zegt niets over wat daarna volgt |
| **IDS/IPS** | Alertnaam, classificatie, prioriteit, IP's en poorten | Soms een kleine capture per alert | Veel valse positieven |
| **Firewall** | Tijdstip, IP's, poorten, protocol, allow of deny | Bijna overal aanwezig | Minste detail |
| **EDR** | Procescreatie, bestandspad, gebruiker, netwerkverbindingen | Koppelt verkeer aan proces en gebruiker | Agent nodig, kost resources |
| **Full packet capture** | Alle pakketten met inhoud | Meest compleet | Veel opslag, privacy; meestal achteraf, niet in de SIEM |

### Squid access log: zo lees je het

```text
1622551049.123 0.001 192.168.1.5 TCP_MISS/200 2000 GET http://www.example.com - DIRECT/93.184.216.34 text/html
```

| Veld | Voorbeeld | Betekenis |
| :--- | :--- | :--- |
| 1 | `1622551049.123` | Tijdstip (Unix-tijd) |
| 2 | `0.001` | Duur van het verzoek |
| 3 | `192.168.1.5` | Client-IP |
| 4 | `TCP_MISS/200` | Squid-actie en HTTP-status. `TCP_DENIED` = door Squid geblokkeerd |
| 5 | `2000` | Aantal bytes naar de client |
| 6 | `GET` | Methode. `CONNECT` = tunnel voor HTTPS |
| 7 | `http://www.example.com` | Opgevraagde URL |
| 8 | `-` | Gebruikersnaam (ident), meestal leeg |
| 9 | `DIRECT/93.184.216.34` | Hoe en waar de proxy het ophaalde (doel-IP) |
| 10 | `text/html` | Content type |

### DNS-log (named)

```text
03-Jul-2021 12:00:01.123 queries: info: client 192.168.1.10#53321 (www.example.com): query: www.example.com IN A +ED (192.168.1.1)
```

Client-IP en poort, opgevraagd domein, querytype (`A`, `MX`, `TXT`) en de DNS-server die antwoordde.

### Wazuh-velden voor webactiviteit

| Veld | Betekenis |
| :--- | :--- |
| `data.url` | Opgevraagde URL (Squid) of domein (named) |
| `data.srcip` | Client-IP van het verzoek |
| `data.action` | Squid-actie, bv. `TCP_DENIED` |
| `data.id` | HTTP-statuscode van het Squid-antwoord (let op: Squids eigen foutpagina is ook een `200`) |
| `decoder.name` | Welk log het is: `squid-accesslog` of `named-query` |
| `rule.description`, `rule.id` | Welke regel afging |
| `rule.mitre.id` | ATT&CK-techniek bij de regel |
| `full_log` | De volledige oorspronkelijke logregel |

| Index pattern | Bevat |
| :--- | :--- |
| `wazuh-alerts-*` | Alleen events waarvoor een regel afging |
| `wazuh-archives-*` | Alle gelogde events, ook zonder alert |

::: details Voorbeeldregels van de andere bronnen
IDS (Emerging Threats-regel):

```text
[**] [1:2010935:3] ET POLICY PE EXE or DLL Windows file download HTTP [**] [Classification: Potential Corporate Privacy Violation] [Priority: 1] 07/03-12:15:01.123456 192.168.1.100:50492 -> 93.184.216.34:80
```

Firewall (Cisco ASA, syslog):

```text
Jul 03 12:45:01.123 Firewall1 %ASA-6-302013: Built outbound TCP connection 4321 for outside:93.184.216.34/80 (93.184.216.34/80) to inside:192.168.1.5/51826 (192.168.1.5/51826)
```

EDR (procescreatie):

```text
Jul 3 12:30:01.123 Endpoint1 ProcessCreate: RuleName=malware_execution; UtcTime=2021-07-03 12:30:01.123; ProcessId=4567; Image=C:\Windows\malware.exe; User=DOMAIN\User1;
```

Packet capture (eerste pakket van een handshake):

```text
No. Time Source Destination Protocol Length Info
1 0.000000 192.168.1.5 93.184.216.34 TCP 74 51826 → 80 [SYN] Seq=0 Win=65535 Len=0 MSS=1460 WS=256 SACK_PERM=1
```
:::

## SOC use

- Een geblokkeerd verzoek (`TCP_DENIED`) bewijst dat de client het probeerde. Zoek daarna altijd naar andere verzoeken van dezelfde host: een blokkade zegt niets over de rest van het verkeer.
- Squid antwoordt bij een blokkade zelf met een foutpagina, vaak met status `200`. Een `200` in het log is dus geen bewijs van een geslaagde verbinding; kijk naar `data.action`.
- Het proxylog bevat de volledige URL (domein en pad), het DNS-log alleen het domein. Blokkeren op URL is daarom nodig voor schadelijke bestanden op populaire diensten zoals pastebin.com.
- Een `CONNECT` in het proxylog is een HTTPS-tunnel. Staat de volledige URL toch in het log, dan breekt de proxy TLS.
- DNS-lookups zonder bijbehorend proxyverzoek wijzen op een ander protocol of een ander pad naar buiten, bijvoorbeeld een `ftp.`-subdomein. Controleer dan firewall- en IDS-logs.
- De `wazuh-alerts-*` index toont wat de regels zagen. Wil je weten wat de regels missen, schakel dan naar `wazuh-archives-*`.
- Volg de aanvaller langs de kill chain met `rule.mitre.id`, en vul aan met de bekende URL's uit het dreigingsrapport.
- Een geblokkeerde C2-call gevolgd door een succesvol verzoek naar een tooling-URL (bij Sordid Spider: Pastebin) wijst op een geslaagde registratie via een andere route.
- Webmonitoring raakt privacy. Stem het af met de leiding en laat juridisch toetsen wat je mag bewaren en inzien.

## Concepts

### Server-based en client-based

| | Server-based | Client-based |
| :--- | :--- | :--- |
| Richting | Inkomende verzoeken aan servers die je beschermt | Uitgaande verzoeken van gebruikers in de browser |
| Techniek | [T1190: Exploit Public-Facing Application](https://attack.mitre.org/techniques/T1190/) voor Initial Access | [T1189: Drive-by Compromise](https://attack.mitre.org/techniques/T1189/) (IOA), C2-verkeer en beaconing (IOC) |
| Bronnen | Serverlogs, WAF | Proxy, DNS, firewall, IDS, EDR |

Het lab behandelt alleen client-based activiteit.

### Forward en reverse proxy

| | Forward proxy | Reverse proxy |
| :--- | :--- | :--- |
| Positie | Aan de uitgang van het netwerk | Aan de ingang van het netwerk |
| Doet | Logt uitgaande HTTP(S)-verzoeken, cachet optioneel | Verdeelt verzoeken over webservers of host meerdere sites op één server |
| Voorbeeld | Squid in het lab | De kant waar bezoekers je publieke webserver bereiken |

Een forward proxy doet ook de DNS-lookups voor de client. Blokkeert de proxy een verzoek, dan volgt er geen DNS-query en geen HTTP-verzoek meer.

### TLS breken op de proxy

Zonder inspectie zie je bij HTTPS alleen het IP en het domein van de bestemming. Het pad en het content type zijn versleuteld. Daardoor kun je een dienst als github.com niet blokkeren zonder ook legitiem gebruik te raken ([T1102: Web Service](https://attack.mitre.org/techniques/T1102/)).

De proxy lost dat op door TLS te breken: hij speelt voor de client de webserver en bouwt zelf een tweede tunnel naar de echte server. Dat is technisch een man-in-the-middle op je eigen gebruikers.

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant P as Proxy met TLS-inspectie
    participant S as Webserver
    C->>P: CONNECT domein:443 (tunnel 1)
    P->>S: Nieuwe TLS-verbinding (tunnel 2)
    C->>P: Versleuteld verzoek
    Note over P: Ontsleutelt, logt URL en pad
    P->>S: Verzoek door tunnel 2
    S-->>P: Antwoord
    P-->>C: Antwoord door tunnel 1
```

Voorwaarden en kosten: je beheert de configuratie van de endpoints (de proxy heeft een vertrouwd certificaat nodig) en het ontsleutelen kost rekenkracht.

### Wat zie je versleuteld en ontsleuteld

| | Versleuteld (geen inspectie) | Ontsleuteld (inspectie) |
| :--- | :--- | :--- |
| IP en domein | Ja | Ja |
| Pad en parameters | Nee | Ja |
| Content type en inhoud | Nee | Ja |

## Scenarios

### Sordid Spider (fictieve dreigingsgroep)

Een groep die webgebaseerde aanvallen doet: ze kapen populaire sites en verspreiden daar kwaadaardige URL's en bestanden. Een besmet systeem raadpleegt daarna een RSS-feed van de aanvaller voor opdrachten en Pastebin-URL's voor updates en nieuwe tooling.

| Tactiek | Techniek | Detail |
| :--- | :--- | :--- |
| Initial Access | [T1189: Drive-by Compromise](https://attack.mitre.org/techniques/T1189/) | Gebruiker bezoekt een site van de aanvaller |
| Execution | [T1204.001: Malicious Link](https://attack.mitre.org/techniques/T1204/001/) en [T1204.002: Malicious File](https://attack.mitre.org/techniques/T1204/002/) | Gebruiker opent de link of het bestand |
| Command and Control | [T1071.001: Web Protocols](https://attack.mitre.org/techniques/T1071/001/) | De RSS-feed wordt regelmatig opgevraagd |
| Command and Control | [T1105: Ingress Tool Transfer](https://attack.mitre.org/techniques/T1105/) | Extra tooling wordt gedownload |

| URL | Rol |
| :--- | :--- |
| `weyland-yutani.lol` | Initial Access |
| `rekt.systems/Opd4t3/legit.xml` | C2 (RSS-feed) |
| `pastebin.com/VWEnPrJZ` | Ingress Tool Transfer |

```mermaid
flowchart LR
    A["weyland-yutani.lol<br/>Initial Access (T1189)"] --> B["rekt.systems<br/>C2, TCP_DENIED"]
    B --> C["ftp.rekt.systems<br/>alleen een DNS-lookup"]
    C --> D["pastebin.com<br/>tooling-URL"]
```

### Stappen in Wazuh

De SIEM bevat alleen de logs van de proxy (Squid) en de naamserver (Named). Alerts komen onder meer van een regel op basis van de URLhaus-database, een lijst van door gebruikers gemelde kwaadaardige URL's.

1. Open **Security Events** en kies **Events**. Index pattern `wazuh-alerts-*`, tijdvenster **Last 24 hours**.
2. Klik links in de lijst met velden op `data.url`: de tooltip toont de unieke waarden. Hier staan `rekt.systems:443` en een Pastebin-URL uit het rapport.
3. Klik het plusje bij `rekt.systems:443` om op die URL te filteren. De regelomschrijving is *Adversary-controlled domain* (level 10).
4. Open de rij. `data.action` is `TCP_DENIED`, dus geblokkeerd. `data.id` is `200`: dat is Squids eigen foutpagina. Noteer `data.srcip` (de besmette host) en `rule.mitre.id`.
5. Wijzig het filter naar de Pastebin-URL. De regel is *URL found in URLhaus database* (level 10); ook geblokkeerd, met `data.id` `403`.
6. Wissel het index pattern naar `wazuh-archives-*`. Open **Events**.
7. Voeg twee filters toe: `data.srcip` **is** `<besmette host>` en `data.url` **exists**.
8. Voeg de kolommen `data.url`, `decoder.name`, `data.id` en `data.srcip` toe via het plusje bij elk veld. Je krijgt 11 treffers.
9. Een `200` naar `weyland-yutani.lol` vlak voor de C2-calls is de Initial Access. Noteer het pad dat de gebruiker bezocht.
10. Pas het `data.srcip`-filter aan naar **is one of**: de besmette host en `<proxy-ip>`. Zo zie je ook de DNS-lookups die de proxy deed.
11. Scrol naar onderen voor het begin van de aanval. Je ziet lookups naar `ftp.rekt.systems` (`named-query`) na de geblokkeerde call, zonder proxyverzoek. Mogelijk een omweg via FTP; bevestigen vraagt de logs van firewall of IDS.
12. Zoek een Pastebin-URL die na de eerste lookup naar `ftp.rekt.systems` succesvol bereikt is (`200`), of die zowel in het proxy- als in het DNS-log voorkomt.

::: tip Werkvolgorde
Eerst de alerts voor de bekende URL's, dan alle events van de verdachte host met een URL, en pas dan de DNS-lookups erbij. Zo bouw je de tijdlijn van binnenuit op.
:::

## Related

- [Network Observables](/detection/network-observables): IOC's beoordelen en TLP
- [Network Detection Basics](/detection/network-detection-basics#encryptie): encryptie en sensorpositie
- [SIEM Basics](/detection/siem-basics) en [SIEM Search Expressions](/detection/siem-search-expressions): Wazuh en DQL
- [SIEM Detection & Alerting](/detection/siem-detection-and-alerting): eigen regels
- [Observables onderzoeken](/guides/observable-research)

## References

- **Interne referenties:** [SIEM Basics](/detection/siem-basics) (voorkennis), [Network Observables](/detection/network-observables)
- **Officiële documentatie:** [Squid: log formats](https://wiki.squid-cache.org/Features/LogFormat), [URLhaus](https://urlhaus.abuse.ch/)
- **ATT&CK:** [T1189](https://attack.mitre.org/techniques/T1189/), [T1190](https://attack.mitre.org/techniques/T1190/), [T1204](https://attack.mitre.org/techniques/T1204/), [T1071.001](https://attack.mitre.org/techniques/T1071/001/), [T1105](https://attack.mitre.org/techniques/T1105/), [T1102](https://attack.mitre.org/techniques/T1102/)

*[IOA]: Indicator of Attack
*[IOC]: Indicator of Compromise
*[C2]: Command and Control
*[WAF]: Web Application Firewall
*[TLS]: Transport Layer Security
*[MITM]: Man-in-the-Middle
*[DNS]: Domain Name System
*[EDR]: Endpoint Detection and Response
*[IDS]: Intrusion Detection System
*[IPS]: Intrusion Prevention System
*[SIEM]: Security Information and Event Management
*[CTI]: Cyber Threat Intelligence
