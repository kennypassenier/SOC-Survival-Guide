---
outline: [2, 3]
---

# SIEM Basics

Een SIEM verzamelt logs uit de hele omgeving, beoordeelt ze op securityrelevante events en maakt ze doorzoekbaar en visueel. Voorbeeldplatform: Wazuh.

## Quick reference

### Wazuh-queries uit het lab

```text
not rule.description : Apparmor*
full_log : "Failed password for root" AND rule.description : "sshd: authentication failed."
full_log : "Failed password for root from <IP-adres>"
rule.mitre.technique : Brute Force
```

| Syntax | Betekenis |
| :--- | :--- |
| `veld : waarde` | Key-value: zoekt in één veld |
| `AND`, `OR`, `NOT` / `not` | Booleaanse combinaties; `not` haalt ruis weg |
| `*` | Wildcard |
| `"..."` | Exacte zin |
| `login`, `"Fred" AND "Barney"` | Vrije trefwoorden zonder veld |

### Filters en navigatie

| Taak | Hoe |
| :--- | :--- |
| Security events openen | **Security Information Management** > **Security events** |
| Periode instellen | Date range > start (bv. *~ a day ago*) en einde (*now*) > tab **Absolute** > **Update**; of kalendericoon > *Last 15 minutes* |
| Filter toevoegen | **Add filter** > **Field**, **Operator**, **Value** > **Save** (bv. `rule.level` *is not* `3`) |
| Drilldown | Klik op een stuk van een grafiek; Wazuh voegt zelf de filter toe |
| Sorteren | Klik op een kolomkop; pijl bij **Time** keert om (standaard nieuwste eerst) |
| Details | **>** links van een event; tabs **Table**, **JSON**, **Rule** |

### Belangrijke velden

| Veld | Inhoud |
| :--- | :--- |
| `rule.level` | Ernst van de regel (0 tot 15, 16 voor eigen regels) |
| `rule.id` | Nummer van de Wazuh-regel |
| `rule.description` | Omschrijving, zoals *sshd: authentication failed.* |
| `rule.mitre.technique` | Gekoppelde ATT&CK-techniek |
| `rule.firedtimes` | Hoe vaak de regel al afging |
| `full_log` | Het oorspronkelijke logbericht |
| `location` | Logbestand of bron waar het event vandaan komt |
| `agent.name`, `agent.id`, `agent.ip` | Endpoint met de agent |

### Labcommando

<<< @/snippets/bash/soc-lab.sh#siem-attack{bash}

## Concepts

### Wat een SIEM doet

- Systemen sturen logs rechtstreeks of via een **log aggregator** naar de SIEM. De aggregator **normaliseert** de data vaak eerst (zelfde formaat).
- Een SIEM is meer dan een syslog-server: hij **beoordeelt** logs om waarschijnlijke security events te vinden.
- Analisten gebruiken hem om events over de hele omgeving te visualiseren en te zoeken naar IOC's of aanvallen.
- Bekende SIEM's: Splunk, IBM QRadar, LogRhythm, Microsoft Sentinel, Elastic Stack en Wazuh.

### Wazuh

Open-source XDR/SIEM, gebaseerd op OSSEC. Agents op endpoints leveren intrusion detection, file integrity monitoring, compliance checks, vulnerability detection en configuratiecontroles.

| Component | Taak |
| :--- | :--- |
| **Agent** (OSSEC) | Draait op endpoints en verzamelt data |
| **Server** | Analyseert de data van agents |
| **Indexer** | Slaat alerts op |
| **Dashboard** | Zoeken en visualiseren |

- Agentless apparaten (firewalls, routers, switches) sturen logs via **syslog**, **SSH** of een **API**.
- De interface heeft vier delen: *Security Information Management*, *Auditing and Policy Management*, *Threat Detection and Response* en *Regulatory Compliance*.
- Het **Security Events**-dashboard toont bovenaan zoekveld en periode, dan het aantal events, interactieve grafieken (zoals *Alert Level Evolution* en *Top MITRE ATT&CKS*) en onderaan de lijst met alerts.

::: info Elastic, OpenSearch en de querytaal
De cursus beschrijft Wazuh op Elastic Stack met Kibana, en het lab draait ook zo. Huidige Wazuh-versies gebruiken een indexer en dashboard op basis van **OpenSearch**. De cursus noemt de zoeksyntax Apache Lucene; de queries uit het lab (`veld : waarde`, kleine `not`) zijn de vereenvoudigde querytaal van het dashboard (KQL/DQL), die zelf op Lucene steunt.
:::

### Alertniveaus

| Level | Betekenis (Wazuh) |
| :--- | :--- |
| 0 | Genegeerd |
| 3 | Geslaagde of toegelaten events |
| 5 | Fouten door de gebruiker, zoals een verkeerd wachtwoord |
| 7 | "Bad word"-match, zoals *error* |
| 8 | Eerste keer gezien, zoals een eerste login of een sniffer die start |
| 10 | Meerdere fouten door de gebruiker, zoals herhaalde foute wachtwoorden |
| 12 tot 15 | Belangrijk tot zeer ernstig; 14 en 15 zijn meestal correlaties en echte aanvallen |

- Een hoog level is niet altijd het meest informatieve. In het lab zijn de level 10-alerts **aggregaties** (meerdere mislukte logins); de details zitten in de individuele level 5-events. Zie het als een wekker: je reageert op het alarm, maar het uur lees je af.
- Een nieuwe SIEM geeft veel events die eng ogen maar onschuldig zijn. Bekijk eerst de hoogste levels en werk naar beneden.
- Een koppeling aan een ATT&CK-techniek betekent niet dat het event kwaadaardig is. Pas in samenhang met andere events kan je intentie toeschrijven.

### Werkwijze uit het lab

1. Periode beperken tot het relevante tijdvak.
2. Ruis wegfilteren met `not` (bijvoorbeeld AppArmor-events) en filters op `rule.level`.
3. Wat overblijft bekijken: in het lab ging een netwerkkaart in **promiscuous mode** (sniffen). Dat kan Wireshark zijn, of iets ergers; hier was het Docker.
4. Na de aanval: via de grafiek *Top MITRE ATT&CKS* filteren op **Brute Force**.
5. Een individueel event openen voor `rule.id`, `location` en `full_log`.
6. Gericht zoeken op *Failed password for root* en sorteren op tijd: ongeveer 137 pogingen in minder dan 5 minuten wijst op een geautomatiseerde bruteforce.
7. Begin, einde, aantal pogingen en bron-IP noteren voor het rapport.

::: warning Fouten in de cursus
- SIEM staat voor *Security **Information** and Event Management*, niet "Security Incident and Event Management".
- Wazuh-levels lopen van 0 tot 15 (16 voor eigen regels), niet van 1 tot 13.
- "Aparmor" is **AppArmor**, een Linux-beveiligingsmodule.
:::

## SOC use

- Stel eerst de periode in; zonder tijdvenster zoek je in alles.
- Een reeks mislukte logins voor `root` gevolgd door een geslaagde login is een geslaagde bruteforce: escaleren.
- Neem het bron-IP op in je zoekopdracht zodra je het kent, om andere aanvallers te scheiden.
- Promiscuous mode op een server zonder reden is verdacht (sniffen van verkeer).

## Related

- [Log Analysis](/detection/log-analysis-basics): hetzelfde werk op de commandline
- [SOC Roles & Operations](/soc/soc-roles-and-operations): soorten alerts en adjudicatie
- [Kill Chain & ATT&CK](/security/attack-frameworks): Brute Force (T1110) en andere technieken

## References

- [Wazuh documentation](https://documentation.wazuh.com/current/)
- [Wazuh rules classification](https://documentation.wazuh.com/current/user-manual/ruleset/rules/rules-classification.html)
- [OpenSearch Dashboards Query Language (DQL)](https://opensearch.org/docs/dashboards/dql/)

*[SIEM]: Security Information and Event Management
*[XDR]: Extended Detection and Response
*[IOC]: Indicator of Compromise: een spoor dat op een compromittering wijst, zoals een IP-adres of hash
*[OSSEC]: Open Source HIDS SECurity: host-based intrusion detection waarop de Wazuh-agent gebaseerd is
*[KQL]: Kibana Query Language
*[DQL]: Dashboards Query Language van OpenSearch
