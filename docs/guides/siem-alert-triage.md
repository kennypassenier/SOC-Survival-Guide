# Alert in de SIEM of EDR beoordelen <Badge type="info" text="Gids" /> <Badge type="tip" text="Wazuh" />

Er staat een alert in de queue. Zo lees je hem, vind je de context, filter je ruis weg en beslis je of het een echt incident is. Daarna volgt, indien nodig, een eigen detectieregel.

## Overview

| Stap | Vraag | Waar | Let op |
| :--- | :--- | :--- | :--- |
| [1. Agent en bron](#stap-agent) | Komt de data wel binnen? | Dashboard, `Get-Service wazuh` | Agent stil of verbroken |
| [2. Alert lezen](#stap-lezen) | Welke regel, welk level, welke techniek? | `rule.id`, `rule.level`, `rule.mitre.id` | Level zegt niet alles |
| [3. Tijdvenster](#stap-tijd) | Welke periode? | Absoluut venster in UTC | Tijdzone, `Expand your time range` |
| [4. Context](#stap-context) | Wat gebeurde er rond het alert? | Pivot op host, account en IP | Index `alerts` mist events zonder regel |
| [5. Ruis](#stap-ruis) | Wat kun je veilig wegfilteren? | `and not ...` | Noteer wat je wegfilterde |
| [6. Bevestigen](#stap-bevestigen) | Zie je het ook in een tweede bron? | EDR, proxy, firewall | Eén bron is nooit genoeg |
| [7. Beslissen](#stap-beslissen) | Echt, vals of onduidelijk? | Ticket | Leg je queries vast |
| [8. Regel](#stap-regel) | Moet dit voortaan een alert geven? | `local_rules.xml` | Test met een echte gebeurtenis |

## Steps

### 1. Controleer agent en bron {#stap-agent}

Voor je een dashboard vertrouwt: draait de agent en levert hij data? Op het dashboard staan *Total agents* en *Active agents*. Op de host zelf:

```powershell
Get-Service wazuh
```

De servicenaam is `wazuh`. Is de agent stil, dan betekent een leeg resultaat niets.

### 2. Lees het alert {#stap-lezen}

| Kolom | Betekenis |
| :--- | :--- |
| **Description** | Wat Wazuh detecteerde |
| **Rule ID** en **Level** | Welke regel, hoe ernstig (0 tot 15) |
| **Technique(s)** en **Tactic(s)** | ATT&CK-koppeling bij de regel |
| Agent | Welke host |

Een remote login (`4624`) kan een hoger level krijgen dan je verwacht: lees `rule.description` voor de reden. Een remote login is op zich geen incident, maar kan deel zijn van een kill chain. Zie [SIEM Basics](/detection/siem-basics#alertniveaus).

Wil je alleen alerts met een ATT&CK-id, filter dan op veld `rule.mitre.id` met operator **exists**.

### 3. Stel het tijdvenster in {#stap-tijd}

Gebruik een absoluut venster rond het alert, in UTC. Een SIEM toont soms UTC en Event Viewer lokale tijd. Staat er geen resultaat, dan is dat vaak *Expand your time range* en niet per se een foute query. Klik na elke wijziging aan query of tijd op **Update** of **Refresh**.

### 4. Zoek de context {#stap-context}

Pivot op wat het alert gemeen heeft: dezelfde host (`agent.name`), hetzelfde account (`data.win.eventdata.targetUserName`), hetzelfde bron-IP (`data.srcip`, `data.win.eventdata.ipAddress`).

| Index pattern | Bevat | Gebruik |
| :--- | :--- | :--- |
| `wazuh-alerts-*` | Alleen events waarvoor een regel afging | Wat de regels zagen |
| `wazuh-archives-*` | Alle gelogde events | Wat de regels misten |

Zet de belangrijke velden als kolommen via **Available fields** > **+**. Zo zie je patronen (zelfde IP, zelfde account) sneller. Zie [SIEM Search Expressions](/detection/siem-search-expressions).

### 5. Filter ruis weg {#stap-ruis}

Begin breed en verfijn met `and` en `not`.

```text
rule.level > 5
rule.level > 5 and not data.win.system.message:*terminated*
```

Zo verdween in het lab de ruis van een buggy Amazon SSM Agent, waarna veel `4625` met `AUDIT_FAILURE` overbleven. Noteer altijd wat je wegfilterde en waarom. Veel mislukte logins in korte tijd verdienen onderzoek: zie [Inlogpogingen onderzoeken](/guides/login-attempts).

### 6. Bevestig in een tweede bron {#stap-bevestigen}

Een alert is een vermoeden. Bevestig het met een andere logbron:

| Bron | Toont |
| :--- | :--- |
| EDR / Sysmon | Het proces en de verbinding |
| Webproxy | Het verzoek en de URL |
| Firewall | De verbinding |
| DNS | De lookup |

Zo bewijs je een gebeurtenis voorbij redelijke twijfel en weet je welke bron je nodig hebt voor het volgende detail.

### 7. Beslis en leg vast {#stap-beslissen}

| Uitkomst | Actie |
| :--- | :--- |
| Vals alert | Sluit met de onderbouwing. Weet je waarom, overweeg dan de regel af te stellen |
| Echt incident | Vervolg met de guide die bij het type past (zie hieronder) en escaleer |
| Onduidelijk | Verzamel meer data, vraag de host-eigenaar, en noteer wat nog open staat |

Zet je queries in het ticket, zodat iemand anders je resultaat kan controleren.

| Type alert | Vervolg |
| :--- | :--- |
| Aanmeldingen | [Inlogpogingen onderzoeken](/guides/login-attempts) |
| Nieuw account | [Nieuw of gewijzigd account](/guides/new-account) |
| Service, taak of Run-sleutel | [Nieuwe service of taak](/guides/new-persistence) |
| Proces | [Verdacht proces](/guides/suspicious-process) |
| URL of domein | [Webverkeer onderzoeken](/guides/web-activity-hunt) |
| Mail | [Verdachte mail onderzoeken](/guides/phishing-mail) |

### 8. Maak een eigen regel {#stap-regel}

Vertaal beleid naar detecties: wat niet mag, moet een alert geven. Voorbeeld: geen RDP met het ingebouwde `Administrator`-account.

| Wat | Waar |
| :--- | :--- |
| Ingebouwde regels | `/var/ossec/ruleset/rules/*` (niet aanpassen) |
| Eigen regels | `/var/ossec/etc/rules/local_rules.xml`, ID's vanaf `100000` |
| Ouderregel | `<if_sid>`, bijvoorbeeld `92653` voor RDP (level 3) |
| Activeren | `systemctl restart wazuh-manager.service` |

Test met een echte gebeurtenis en controleer dat andere gebruikers geen valse alerts geven. De volledige regel staat op [SIEM Detection & Alerting](/detection/siem-detection-and-alerting).

### Detectie testen met Atomic Red Team {#stap-atomic}

Of je EDR een techniek ziet, test je met een atomic op een testsysteem: een atomic die geen alert geeft is een gat in je dekking. Zie [EDR Basics](/detection/edr-basics#atomic-red-team-invoke-atomictest).

::: danger Alleen op een testsysteem
Voer atomics nooit uit op productie. Ze bootsen echte aanvallen na.
:::

## Checklist

- [ ] Agent draait en levert data
- [ ] Alert gelezen: regel, level, techniek, host
- [ ] Absoluut tijdvenster in UTC gezet
- [ ] Context gezocht op host, account en IP, ook in `wazuh-archives-*`
- [ ] Ruis weggefilterd en genoteerd
- [ ] Bevestigd in een tweede logbron
- [ ] Besluit en queries in het ticket
- [ ] Eventueel een eigen regel gemaakt en getest

## Related

- [SIEM Basics](/detection/siem-basics) en [SIEM Search Expressions](/detection/siem-search-expressions)
- [SIEM Detection & Alerting](/detection/siem-detection-and-alerting)
- [EDR Basics](/detection/edr-basics)
- [SIEM Dashboards](/detection/siem-dashboards)

## References

* **Wazuh:** [Custom rules](https://documentation.wazuh.com/current/user-manual/ruleset/rules/custom.html)
* **ATT&CK:** [T1548.002: Bypass User Account Control](https://attack.mitre.org/techniques/T1548/002/)

*[SIEM]: Security Information and Event Management
*[EDR]: Endpoint Detection and Response
*[RDP]: Remote Desktop Protocol, TCP 3389
*[UTC]: Coordinated Universal Time
