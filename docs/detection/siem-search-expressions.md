---
outline: [2, 3]
---

# SIEM Search Expressions

Een SIEM bevat miljarden events; zelfs een smal tijdvenster is te veel om te lezen. Met een search expression (query) vraag je de SIEM alleen de records te tonen die aan je voorwaarden voldoen. Voorbeeld: DQL in Wazuh.

## Quick reference

### Querytalen

| Taal | SIEM | Scheiding veld/waarde | Voorbeeld |
| :--- | :--- | :--- | :--- |
| **KQL** (Kibana Query Language) | Elastic SIEM | `:` | `dest_ip:123.123.123.123` |
| **DQL** (Dashboards Query Language) | Wazuh, OpenSearch | `:` | `dest_ip:123.123.123.123` |
| **SPL** (Search Processing Language) | Splunk | `=` | `dest_ip=123.123.123.123` |
| **AQL** (Ariel Query Language) | IBM QRadar | | |

### DQL-syntax

| Onderdeel | Voorbeeld | Betekenis |
| :--- | :--- | :--- |
| `veld:waarde` | `data.win.system.eventID:4624` | Waarde in één veld |
| `and`, `or`, `not` | `... and not ...` | Booleaanse combinaties |
| `( )` | `(A or B) and C` | Groeperen |
| `*` | `data.win:*`, `*fail*` | Wildcard: veld bestaat, of tekst bevat |
| `>`, `<` | `rule.level > 5`, `@timestamp > "2023-11-21T00:00:00"` | Groter/kleiner dan, na/voor |
| Waarde zonder veld | `4624` | Zoekt overal; ook in velden die niets met het Event ID te maken hebben |
| `@veld` | `@timestamp` | Veld dat de SIEM zelf maakt bij het inlezen, niet uit het event |

### Queries uit het lab

```text
data.win.system.eventID:4624
data.win.system.eventID:4624 and data.win.eventdata.targetUserName:SYSTEM
(data.win.system.eventID:4624 or data.win.system.eventID:4625) and data.win.eventdata.targetUserName:SYSTEM
data.win:*
data.win.system.severityValue:ERROR
*fail*
*fail* and @timestamp > "2023-11-21T00:00:00"
data.win.system.eventID:4624 and data.win.eventdata.targetUserName:administrator
data.win.system.eventID:4624 and not data.win.eventdata.targetUserName:SYSTEM
data.win.system.eventID:4624 and data.win.eventdata.targetUserName:@@user@@
rule.level > 5
rule.level > 5 and not data.win.system.message:*terminated*
```

### Windows-velden in Wazuh

| Veld | Inhoud |
| :--- | :--- |
| `data.win.system.eventID` | Windows Event ID |
| `data.win.system.message` | Tekst van het event |
| `data.win.system.severityValue` | INFORMATION, WARNING, ERROR, AUDIT_SUCCESS, AUDIT_FAILURE |
| `data.win.system.channel` | Bronlog: Application, System, Security |
| `data.win.system.computer` | Servernaam |
| `data.win.eventdata.ipAddress` | IP van de remote server of client (bv. bij RDP) |
| `data.win.eventdata.workstationName` | Naam van de remote server of client |
| `data.win.eventdata.targetUserName` | Gebruikte account |

Niet elke alert heeft al deze velden.

### Labcommando's

::: code-group

<<< @/snippets/bash/soc-lab.sh#wel-wazuh-ip{bash} [Wazuh-server]

<<< @/snippets/ps/event-logs.ps1#wel-lab{powershell} [Windows: agent]

<<< @/snippets/ps/event-logs.ps1#siem-search-windows{powershell} [Windows: IP]

<<< @/snippets/bash/soc-lab.sh#siem-search-rdp{bash} [RDP-login]

:::

## Concepts

### Onderdelen van een query

- **Field name:** het veld waarin je zoekt. Velden ontstaan als de SIEM data inleest en analyseert; ze zijn labels voor de gegevens in een record. Namen verschillen per SIEM en organisatie, maar de manier om ze te vinden en te gebruiken is overal dezelfde.
- **Search term / value:** wat je zoekt.
- **Separator:** tussen veld en waarde, `:` in DQL en KQL, `=` in SPL.
- **Tijdvenster:** bijna altijd nodig.

Een veld opgeven geeft context: `4624` zonder veld vindt ook alerts waar dat getal toevallig in een ander veld staat.

### Discover in Wazuh

Menu (hamburger) > **Discover**. Onderdelen: zoekbalk, filters, datum en tijd, staafdiagram, datatabel, bronkeuze en de lijst **Available fields** (met zoekfunctie). De bron of *index pattern* is `wazuh-alerts-*`.

| Taak | Hoe |
| :--- | :--- |
| Agents controleren | Dashboard: *Total agents* en *Active agents* |
| Query uitvoeren | Zoekbalk > **Update** (groen) of **Refresh** (blauw), na elke wijziging aan query of tijd |
| Event openen | **>** links in de datatabel > *Expanded document* |
| Tabelweergave | **Available fields** > hover > **+** per veld; kolomkop > **X** om te verwijderen |
| Geen resultaat | *Expand your time range*: niets gevonden in deze periode, niet per se een foute query |

Wazuh markeert de gevonden term in de tabel. Controleer altijd of je SIEM hoofdlettergevoelig zoekt (probeer `ERROR` en `error`).

### Wat het lab laat zien

- **RDP-login:** een remote login (`4624`) krijgt een hoger `rule.level` dan je zou denken; de `rule.description` legt uit waarom. Een remote login is op zich geen incident, maar kan deel zijn van een kill chain. Correleer met andere events.
- **Ruis wegfilteren:** de hoogste levels kwamen van een buggy Amazon SSM Agent. `and not data.win.system.message:*terminated*` haalt die weg.
- **Wat overbleef:** veel `4625` met `AUDIT_FAILURE` en *An account failed to log on*. Veel mislukte logins in korte tijd verdienen altijd onderzoek.

Queries kunnen in veel SIEM's meer: data transformeren, statistieken maken of een specifieke *index* (bucket met data) kiezen. Dat komt later.

::: warning Fouten in de cursus
- In het voorbeeld met `=` staat "SQL"; bedoeld is **SPL** (Splunk).
- De index heet `wazuh-alerts-*`, niet "wazhu-alerts-*".
- Stap 10 noemt `data.win.system.targetUserName`; het veld is `data.win.eventdata.targetUserName`.
- Wazuh-levels lopen van 0 tot 15, niet van 1 tot 13. Zie [SIEM Basics](/detection/siem-basics#alertniveaus).
:::

## SOC use

- Begin breed met het tijdvenster en één veld, en verfijn met `and` en `not`.
- Gebruik `not` om bekende ruis weg te filteren, maar noteer wat je wegfilterde.
- Zet de belangrijke velden als kolommen: zo zie je patronen (zelfde IP, zelfde account) sneller.
- Leg je query vast in het ticket, zodat iemand anders je resultaat kan controleren.

## Related

- [SIEM Basics](/detection/siem-basics): Wazuh en alertniveaus
- [Windows Event Logs](/detection/windows-event-logs): de Event ID's achter `data.win.system.eventID`
- [Log Analysis](/detection/log-analysis-basics): zoektermen, literals en expressions

## References

- [OpenSearch Dashboards Query Language (DQL)](https://opensearch.org/docs/latest/dashboards/dql/)
- [Kibana Query Language (KQL)](https://www.elastic.co/guide/en/kibana/current/kuery-query.html)
- [Splunk Search Processing Language (SPL)](https://docs.splunk.com/Documentation/Splunk/latest/Search/Aboutthesearchlanguage)

*[SIEM]: Security Information and Event Management
*[DQL]: Dashboards Query Language van OpenSearch
*[KQL]: Kibana Query Language
*[SPL]: Search Processing Language van Splunk
*[AQL]: Ariel Query Language van IBM QRadar
*[RDP]: Remote Desktop Protocol, TCP 3389
