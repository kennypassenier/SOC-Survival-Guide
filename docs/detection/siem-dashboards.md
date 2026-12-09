---
outline: [2, 3]
---

# SIEM Dashboards

Een dashboard toont de belangrijkste gegevens van een SIEM op één scherm, zodat je in één oogopslag ziet wat er gebeurt. Deze pagina toont de onderdelen van een dashboard, de gangbare grafiektypes, het ingebouwde Security Events-dashboard van Wazuh en hoe je zelf een visualisatie, een dashboard en een rapport maakt.

## Quick reference

### Onderdelen van een dashboard

| Onderdeel | Voorbeeld |
| :--- | :--- |
| **Visualisaties** | Taartdiagram, tabel, lijndiagram |
| **Invoer** | Zoekbalk, velden, menu's |
| **Tijdsbereik** | Bepaalt welke data de grafieken tonen. Technisch invoer, maar in vrijwel elk dashboard aanwezig |

### Visualisatietypes

| Type | Toont | Voorbeeld |
| :--- | :--- | :--- |
| **Bar chart** | Een maat per categorie | Systemen met de meeste security events |
| **Line chart** | Trend in de tijd | Aantal mislukte aanmeldingen per uur |
| **Pie chart** | Delen van een geheel | Verdeling van incidenttypes (malware, phishing, insider) |
| **Heat map** | Verband tussen twee variabelen | Tijdstip tegen aantal toegangspogingen |
| **Stacked area chart** | Trend plus het totaal in de tijd | Alertlevels per periode |
| **Scatter plot** | Correlatie tussen events | Mislukte aanmeldingen tegen geslaagde phishing |
| **Data table** | Filterbare log- en alertdetails | Lijst van alerts met velden |

### Use cases voor een dashboard

| Use case | Inhoud |
| :--- | :--- |
| **Overview panel** | Samenvatting van incidenten, ernst, open en gesloten |
| **Alert- of ticketqueue** | Realtime lijst met bron, ernst en aanbevolen actie |
| **Event timeline** | Events in tijdsvolgorde, om patronen en afwijkingen te zien |
| **Threat intelligence panel** | Bekende dreigingen, IOC's en malwaresignatures |
| **Threat actor profile** | Actoren, hun TTP's en hun geschiedenis |

### Security Events-dashboard in Wazuh

| Deel | Inhoud |
| :--- | :--- |
| **1. Search and Filter** | DQL-zoekbalk, filters en tijdsbereik |
| **2. Active visualizations** | Grafieken, waarop je kunt klikken om een filter te maken |
| **3. Alert details** | Tabel **Security Alerts** met alle alerts die aan de filters voldoen |

| Grafiek | Type | Toont |
| :--- | :--- | :--- |
| **Top 5 Agents** | Pie chart | Endpoints met de meeste alerts |
| **Alert level evolution** | Stacked area chart | Hoogste alertlevels per periode |

Het tabblad **Events** toont vooral de tabel plus een staafdiagram van het aantal events per tijdseenheid.

### Windows-velden voor de dashboards

| Veld | Inhoud |
| :--- | :--- |
| `@timestamp` | Tijdstip van de alert |
| `data.win.system.eventID` | Windows Event ID |
| `data.win.eventdata.param1` | Beschrijving of eerste parameter van het event |
| `data.win.system.computer` | Naam van de server |
| `data.win.system.message` | Volledig bericht van het event |

### Visualisatie en dashboard maken in Wazuh

| Stap | Instelling |
| :--- | :--- |
| Menu | Hamburgermenu > **Visualize** > **Create new visualization** |
| Type | **Pie**, bron `wazuh-alerts-*` |
| Bucket | **Buckets** > **Add** > **Split Slices** > aggregation **Terms** |
| Veld en grootte | `data.win.system.eventID`, size `10`; daarna **Update** en **Save** (naam *Windows Events*) |
| Dashboard | Hamburgermenu > **Dashboard** > **Create new dashboard** > **Add an existing** > *Windows Events* |

Voor een tabel met alert details: type **Data Table**, bron `wazuh-alerts-*`, en per kolom een bucket **Split rows** met aggregation **Terms**:

| Custom label | Veld | Size |
| :--- | :--- | :--- |
| Date | `@timestamp` | 100 |
| Event | `data.win.system.eventID` | 5 |
| Description | `data.win.eventdata.param1` | 5 |
| Server | `data.win.system.computer` | 5 |
| Message | `data.win.system.message` | 5 |

### Rapport

In het dashboard rechtsboven **Reporting** > **DOWNLOAD PNG**. Een rapport is niet hetzelfde als een dashboard: een dashboard gebruik je om te monitoren, een rapport om informatie later te bekijken.

### Labcommando's

::: code-group

<<< @/snippets/bash/soc-lab.sh#wel-wazuh-ip{bash} [Wazuh: IP]

<<< @/snippets/ps/event-logs.ps1#wazuh-hosts-file{powershell} [Windows: hosts]

<<< @/snippets/ps/event-logs.ps1#wazuh-agent-restart{powershell} [Windows: agent]

<<< @/snippets/bash/soc-lab.sh#dashboards-flag{bash} [Scorescript]

:::

Parameters en uitleg: [SIEM Dashboards (BASH)](/scripting/bash#sh-siem-dashboards-lab).

## SOC use

- De alert- of ticketqueue is het dashboard waar je het meest naar kijkt: daar haal je het volgende belangrijkste item vandaan. Zie [Security Ticketing](/soc/security-ticketing).
- Klik op een deel van een actieve grafiek om te filteren, bijvoorbeeld op de agent met de meeste alerts. Het filter verschijnt in de zoekbalk en past ook de tabel aan.
- Verwijder een filter na afloop (kruisje naast het filter), anders zie je niet meer dan een deel van de data.
- Kies eerst het tijdsbereik: de grafieken tonen alleen wat in dat bereik valt.
- Een dashboard geeft het overzicht, de tabel eronder het detail. Open een alert met `>` om alle velden te zien, bijvoorbeeld het volledige `data.win.system.message`.
- Bouw een eigen dashboard voor wat jouw organisatie gebruikt. In een Microsoft-omgeving zijn dat de meest voorkomende Windows Event ID's.
- Met een top-10 in een taartdiagram zie je niet wat buiten de top valt. Zet in de bucketopties **Group other values in separate bucket** en **Show missing values** aan om dat zichtbaar te maken.
- Een rapport gebruik je om iets later te bekijken of te delen, een dashboard om live te monitoren.

## Concepts

### Wat een dashboard is

Een dashboard is in de eerste plaats een communicatiemiddel: het moet belangrijke data snel en juist overbrengen aan de doelgroep. Het wordt vooral gebruikt om belangrijke data of gebeurtenissen te monitoren. Een SIEM verzamelt al data en heeft monitoring als hoofddoel, dus dashboards horen er standaard bij. Veel SIEM's leveren ingebouwde dashboards mee en laten je eigen dashboards maken.

Grafieken werken omdat mensen goed zijn in patroonherkenning met hun visuele waarneming.

### Pie chart of donut chart

Wazuh noemt het een pie chart, andere producten spreken van een donut chart. Beide tonen delen van een geheel. Een donut kan meerdere ringen bevatten als aparte lagen.

### Valkuil: top N als geheel

Een pie chart toont delen van een geheel. Filter je op de top 10, dan is het getoonde geen geheel meer, en een kijker die dat niet doorheeft denkt dat die tien de enige waarden in de periode zijn. De opties **Group other values in separate bucket** en **Show missing values** voegen een categorie *Other* of *Missing* toe. Zet ze in het lab weer uit voor je de visualisatie definitief opslaat, anders lukt de vraag naar de vlag niet.

## Scenarios

### Lab: eigen dashboard voor Windows-events

```mermaid
flowchart LR
    V["Visualisatie<br/>Windows Events (pie)"] --> D["Dashboard<br/>Windows Alerts"]
    T["Visualisatie<br/>Event Details (tabel)"] --> D
    D --> R["Rapport<br/>PNG"]
```

1. Zoek het IP van de Wazuh-server met `ip a`, vul het in het hosts-bestand op de Windows-server in, test met `ping wazuh` en herstart de agent met `net stop wazuh` en `net start wazuh`.
2. Open in Wazuh **Security Events**. Klik in de Top 5 Agents-grafiek op de Windows-server om alleen die alerts te zien.
3. Open een alert *Windows System error event* en lees `data.win.system.message`.
4. Verwijder het `agent.name`-filter.
5. Maak de pie chart *Windows Events* met `data.win.system.eventID`, size 10.
6. Maak het dashboard *Windows Alerts* en voeg de pie chart toe. Sla op.
7. Klik in het dashboard op **Edit**, kies **Create New** en maak de data table *Event Details* met de vijf buckets uit de tabel hierboven. Sla de visualisatie op met **Save and Return**.
8. Sleep de tabel onder de pie chart en maak hem groter. Sla het dashboard op.
9. Klik op een deel van de pie chart: de tabel filtert mee. Wis daarna de filters.
10. Kies **Reporting** > **DOWNLOAD PNG**, hernoem het rapport naar `grademe.png` en draai op de Wazuh-server `./lab-flag.sh` in `~/Desktop`.

## Related

- [SIEM Basics](/detection/siem-basics): Wazuh, alertniveaus en filters
- [SIEM Search Expressions](/detection/siem-search-expressions): DQL en de Windows-velden
- [Windows Event Logs](/detection/windows-event-logs): de Event ID's in de grafieken
- [Security Ticketing](/soc/security-ticketing): de ticket- en alertqueue
- [EDR Basics](/detection/edr-basics): de Wazuh-agent koppelen

## References

- **Interne referenties:** [SIEM Basics](/detection/siem-basics) (voorkennis), [Windows Event Logs](/detection/windows-event-logs)
- **Officiële documentatie:** [Wazuh dashboard](https://documentation.wazuh.com/current/getting-started/components/wazuh-dashboard.html)

*[SIEM]: Security Information and Event Management
*[DQL]: Dashboards Query Language van OpenSearch
*[IOC]: Indicator of Compromise
*[TTP]: Tactics, Techniques and Procedures
