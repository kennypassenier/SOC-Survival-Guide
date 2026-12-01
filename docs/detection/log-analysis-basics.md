---
outline: [2, 3]
---

# Log Analysis

Logs zijn een van de belangrijkste bronnen voor een analist: als een aanvaller met een systeem interageert, laat dat vaak sporen na in een log. Deze pagina behandelt de opbouw van logs en een vaste aanpak om een onbekend log te profileren en te doorzoeken.

## Quick reference

### Een nieuw log profileren

| Stap | Vraag | Commando |
| :--- | :--- | :--- |
| 1. Doel | Wat moet ik vinden? Schrijf het op | |
| 2. Juiste log | Bevat dit bestand wat ik verwacht (bv. user, bron-IP, status)? | `file *`, `head <log>` |
| 3. Tijdsbereik | Welke tijdzone? Eerste en laatste record? | `head -n 2 <log>`, `tail <log>` |
| 4. Grootte | Lezen of automatisch doorzoeken? | `ls -lah <log>`, `wc -l <log>` |
| 5. Inhoud | Hoe zien de records eruit? | `head <log>`, `more <log>` |
| 6. Techniek | Lezen, zoeken, ...? | `egrep` |

::: tip De twee belangrijkste regels
- Ken **altijd** de tijdzone van de timestamps in het log dat je analyseert.
- Weet of je zoektool standaard hoofdlettergevoelig zoekt.
:::

### egrep

| Optie | Betekenis |
| :--- | :--- |
| `-i` | Hoofdletterongevoelig |
| `-v` | Omgekeerd: regels **zonder** de term |
| `-o` | Alleen het deel dat overeenkomt, niet de hele regel |
| `*.log` | Alle bestanden met die extensie |

<<< @/snippets/bash/log-analysis.sh#la-egrep{bash}

### Labcommando's

::: code-group

<<< @/snippets/bash/log-analysis.sh#la-practice{bash} [Oefenen]

<<< @/snippets/bash/log-analysis.sh#la-profile{bash} [Profileren]

<<< @/snippets/bash/log-analysis.sh#la-search{bash} [Zoeken]

<<< @/snippets/bash/log-analysis.sh#la-xxd{bash} [Hex]

:::

## Concepts

### Wat is een log?

NIST omschrijft een log als een verslag van de events die in de systemen en netwerken van een organisatie plaatsvinden. Een *computer log* is zo'n verslag dat software digitaal bijhoudt. Het kan alles bevatten wat een programma doet (**events**) of ziet (**observations**), inclusief interacties met andere programma's en dus ook met aanvallers.

Voorbeeld: Trina werkt thuis en logt in op de VPN-gateway. De gateway schrijft een record met datum en tijd, `udp`, bron-IP 45.123.123.123, gebruiker `tsmith` en `success`. Zonder documentatie raad je de betekenis: waarschijnlijk een geslaagde VPN-login.

### Bestandsformaten

| Soort | Kenmerk |
| :--- | :--- |
| **Text log** | Platte tekst, leesbaar met elke teksteditor (grote bestanden kunnen moeilijk zijn) |
| **Binary log** | Eigen formaat met niet-tekstuele inhoud; alleen leesbaar met een programma dat het formaat kent |

Toont `file` **ASCII** of **CSV**, dan is het platte tekst en werken `cat`, `more`, `less`, `head`, `tail` of een editor zoals `gedit`. ASCII is een manier om tekst te coderen; andere tekensets bestaan voor andere talen en symbolen.

### Records, velden en scheidingstekens

| Term | Betekenis |
| :--- | :--- |
| **Record** | Eén entry in een log, meestal één event of observatie |
| **Field** | Eén afzonderlijk gegeven in een record met een vaste betekenis, bepaald door de applicatie |
| **Field separator** | Teken tussen velden: komma, puntkomma, pipe, spatie of tab |
| **Record separator** | Wat records van elkaar scheidt: een regeleinde, of bijvoorbeeld een lege regel |
| **Header** | Eerste regel(s) met de veldnamen, vaak beginnend met `#` |

- **CSV** gebruikt komma's, **TSV** tabs.
- Waarden staan soms tussen aanhalingstekens: `"Alice","Smith","07-05-1982","Columbus","OH"`.
- Hetzelfde datatype in twee velden betekent niet hetzelfde: vaak is het ene IP de bron, het andere de bestemming.
- Records zijn **single-line**, **multi-line** of een binaire blob tussen vaste begrenzers.

**Header in een IIS-weblog** (spaties als scheidingsteken):

```text
#Fields: time c-ip cs-method cs-uri-stem sc-status cs-version
09:18:54 45.123.123.123 GET /index.htm 200 HTTP/1.1
```

`#Fields:` hoort bij geen enkel veld maar markeert de header. Volgens de IIS-documentatie is `c-ip` het IP-adres van de client.

**Multi-line records in een IDS-log**: vijf regels per alert, gescheiden door een lege regel.

```text
[**] [1:2001594:7] ET SCAN Suspicious inbound to mySQL port 3306 [**]
[Classification: Attempted Information Leak] [Priority: 2]
06/27-12:54:15.972971 192.168.1.8:49202 -> 192.168.1.10:3306
TCP TTL:64 TOS:0x0 ID:12345 IpLen:20 DgmLen:60 DF
******S* Seq: 0x14D5A3E3 Ack: 0x0 Win: 0x200 TcpLen: 40

[**] [1:2101411:5] GPL ICMP_INFO PING BSDtype [**]
...
```

Zie [Snort](/tools/snort-basics) voor de betekenis van deze velden.

### Waar eindigt een regel?

Een "regel" is tekst tussen **carriage return** en/of **line feed**, niet wat je editor op het scherm laat omlopen. Die tekens zijn onzichtbaar; met `xxd` of een hex-editor zie je ze: `0a` is een line feed, Windows gebruikt `0d 0a`. Herken single-line records aan herhaling (elke regel begint met hetzelfde veld, zoals een datum) of via de documentatie.

### Wat staat er meestal in een record?

| Element | Inhoud |
| :--- | :--- |
| **Date** / **Time** | Wanneer het event gebeurde, of wanneer het gelogd werd. Samen vaak *timestamp* |
| **Source** | Systeem, applicatie of account; anders af te leiden uit header, bestandsnaam of context |
| **Event type** | Soort event of observatie |
| **Success / failure** | Bij pogingen, zoals een login |
| **Message** | Verdere details |

Daarnaast bevat elk log eigen velden van de applicatie.

### Tijd: waargenomen versus gelogd

Een applicatie ontvangt informatie over een event niet altijd op het moment zelf, en een log kan onderweg naar een centrale server nog een tweede timestamp krijgen. Kleine verschillen (seconden, milliseconden) maken correlatie tussen bronnen lastig.

- Sommige applicaties loggen in **UTC**, andere in **lokale tijd**.
- Een organisatie verspreid over tijdzones heeft logs in meerdere lokale tijden.
- Een mix van UTC en lokale tijd kan zelfs binnen één systeem voorkomen.

Zoek de tijdzone in de header (bijvoorbeeld een veldnaam als `Timestamp (UTC)`) of in de documentatie.

### Zoektermen

| Term | Betekenis |
| :--- | :--- |
| **Search term** | Het gegeven waarnaar je zoekt, zoals een IP-adres |
| **Expression** | Vaak een bereik of patroon met meerdere mogelijke matches, zoals `192.168.1.0/24` |
| **Literal** | Een exacte waarde zonder variatie |
| **Character** | Eén cijfer, letter of symbool |
| **Query** | Verzoek met één of meer zoektermen plus instructies (combineren, presenteren); soms zelfs in gewone taal |
| **Case sensitive** | `Success` matcht niet `success`. **Case insensitive** matcht beide |
| **Regular expression** | Een syntax om zoekpatronen te bouwen |

Tools hebben soms eigen definities. Splunk definieert *expression* bijvoorbeeld op een specifieke manier: lees de handleiding van je tool.

::: warning egrep en de punt
- `egrep` is verouderd: recente GNU grep geeft een waarschuwing en raadt `grep -E` aan. Het werkt nog wel.
- In een regex betekent `.` "eender welk teken". `egrep "88.76.54.33"` matcht dus ook `88176054033`. Voor een letterlijk IP gebruik je `grep -F` of escape je de punten (`88\.76\.54\.33`). Op de kleine oefendata maakt het niet uit.
:::

### Log analysis is iteratief

Zoeken, resultaat bekijken, nieuwe zoekterm kiezen, opnieuw zoeken. In het lab: eerst `test` zoeken om de test-accounts te vinden, dan het bron-IP daarvan zoeken om andere accounts vanaf hetzelfde IP te vinden.

## SOC use

- Noteer je analysedoel voor je begint; in een rapport hoort het erbij.
- Controleer eerst of het log de juiste periode dekt. Een log van de verkeerde dag analyseren is een klassieke fout.
- Een aanvaller die meerdere accounts probeert vanaf één IP, zie je pas door op dat IP te zoeken.
- De grootte van een log telt bij het inladen in een SIEM met licenties op basis van datavolume.

## Related

- [grep, cut, sort & uniq](/scripting/bash#sh-log-analysis): verder filteren en tellen
- [cat, less & tail](/scripting/bash#sh-cat)
- [Linux File System](/linux/linux-file-system-basics): waar logs staan
- [Security Ticketing](/soc/security-ticketing): de 5 W's die je zoekwerk sturen

## References

- [NIST CSRC Glossary: log](https://csrc.nist.gov/glossary/term/log)
- [Microsoft: W3C logging fields in IIS](https://learn.microsoft.com/en-us/windows/win32/http/w3c-logging)
- [GNU grep manual](https://www.gnu.org/software/grep/manual/grep.html)

*[NIST]: National Institute of Standards and Technology
*[CSV]: Comma Separated Values
*[TSV]: Tab Separated Values
*[ASCII]: American Standard Code for Information Interchange: een tekencodering
*[UTC]: Coordinated Universal Time
*[IIS]: Internet Information Services: de webserver van Microsoft
*[SIEM]: Security Information and Event Management
