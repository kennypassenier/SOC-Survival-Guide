---
outline: [2, 3]
---

# SIEM Detection & Alerting

Een SIEM toont niet alleen alerts van andere tools, hij kan ook zelf detecteren op gewone telemetrie en die over bronnen heen correleren. Deze pagina toont hoe je in Wazuh een eigen regel maakt: een RDP-login met het ingebouwde Administrator-account wordt een alert van level 12.

## Quick reference

### Eigen regel in Wazuh

| Wat | Waar / waarde |
| :--- | :--- |
| Ingebouwde regels | `/var/ossec/ruleset/rules/*` (niet aanpassen) |
| Eigen regels | `/var/ossec/etc/rules/local_rules.xml` |
| ID's eigen regels | Vanaf **100000** |
| Ouderregel | `<if_sid>`: de eigen regel gaat alleen af als die regel eerst afging |
| Veld in een regel | Zonder `data.` ervoor: `win.eventdata.targetUserName` (in het dashboard `data.win.eventdata.targetUserName`) |
| Activeren | `systemctl restart wazuh-manager.service` |

```xml
<rule id="100002" level="12">
  <if_sid>92653</if_sid>
  <field name="win.eventdata.targetUserName" type="pcre2">Administrator</field>
  <description>User: $(win.eventdata.subjectDomainName)\$(win.eventdata.targetUserName) logged using Remote Desktop Connection (RDP) from ip:$(win.eventdata.ipAddress).</description>
  <mitre>
    <id>T1021.001</id>
    <id>T1078.002</id>
  </mitre>
</rule>
```

Gebaseerd op de ingebouwde regel **92653** (level 3) in `0840-win_event_channel.xml`, die afgaat op `win.eventdata.logonType` = `10`.

### Logon types (Event 4624)

| Type | Naam | Wanneer |
| :--- | :--- | :--- |
| **2** | Interactive | Aanmelden aan het toestel zelf |
| **3** | Network | Toegang via het netwerk, zoals een gedeelde map |
| 4 | Batch | Geplande taak |
| 5 | Service | Service die start |
| 7 | Unlock | Ontgrendelen |
| 8 | NetworkCleartext | Netwerkaanmelding met wachtwoord in leesbare vorm |
| 9 | NewCredentials | `runas /netonly` |
| **10** | RemoteInteractive | **RDP**, Remote Assistance, Terminal Services |
| 11 | CachedInteractive | Aanmelden met gecachte credentials zonder DC |

### Filters

| Waar | Filter |
| :--- | :--- |
| Event Viewer (XML) | Zie hieronder |
| Wazuh DQL | `data.win.eventdata.logonType: 10` |

```xml
<QueryList>
  <Query Id="0" Path="Security">
    <Select Path="Security">*[EventData[Data[@Name='LogonType']='10']]</Select>
  </Query>
</QueryList>
```

Event Viewer: rechtsklik op **Security** > **Filter Current Log** > tab **XML** > **Edit query manually**.

### Labcommando's

::: code-group

<<< @/snippets/bash/soc-lab.sh#wel-wazuh-ip{bash} [Wazuh: IP]

<<< @/snippets/ps/event-logs.ps1#wel-lab{powershell} [Windows: agent]

<<< @/snippets/ps/event-logs.ps1#siem-search-windows{powershell} [Windows: IP]

<<< @/snippets/bash/soc-lab.sh#siem-search-rdp{bash} [RDP-login]

<<< @/snippets/bash/soc-lab.sh#siem-rule{bash} [Regel maken]

:::

## Concepts

### Alerts van tools versus detectie in de SIEM

| | Alert van een securitytool | Detectie in de SIEM |
| :--- | :--- | :--- |
| Logica | Op het endpoint of toestel, beheerd door de leverancier (AV, NIDS, firewall) | In de SIEM, door de SOC zelf |
| Rol van de SIEM | Beslissen of de alert in de queue komt | Zelf beslissen wat verdacht is |
| Data | De alert | Ook telemetrie die geen alert is (gewone logs) |
| Sterkte | Snel, onderhouden door de leverancier | Vindt wat andere tools missen; correlatie over meerdere bronnen |

SOC's voegen eigen logica toe om bestaande detecties te verbeteren, nieuwe toe te voegen en alerts en telemetrie automatisch te correleren. Elke SIEM doet dat anders (formaat, opslag, editor); het principe is hetzelfde.

### Het scenario

Beleid: geen RDP met het ingebouwde **Administrator**-account; beheerders gebruiken eigen accounts met verhoogde rechten. Een RDP-login als Administrator is dus een beleidsovertreding of **lateral movement** door een aanvaller.

Wat je nodig hebt uit **Event 4624**:

- **Account Name** (in de sectie *New Logon*): wie meldde aan.
- **Logon Type**: hoe. Type 10 is RDP.

De SIEM bewaart dat als `data.win.eventdata.targetUserName` en `data.win.eventdata.logonType`. Zo kom je van een veld in Event Viewer naar een veld in de SIEM, en van daar naar een regel.

### Werkwijze in het lab

1. Logs wissen (Application, Security, System) zodat je alleen nieuwe events ziet.
2. RDP-login als Administrator met Remmina; in Event Viewer filteren op Logon Type 10.
3. In Wazuh filteren op `data.win.eventdata.logonType: 10`: standaard een alert van level 3.
4. Op het Rule ID (92653) klikken: de pagina **Rules** toont bestand en pad.
5. Regel 92653 kopiëren uit het ingebouwde bestand naar `local_rules.xml`.
6. ID op 100002, level op 12, `<if_sid>` op 92653 en een `<field>` voor de gebruikersnaam.
7. Wazuh-manager herstarten, opnieuw aanmelden als Administrator: nu een alert van level 12. Andere gebruikers blijven op level 3.

::: tip pcre2 matcht ook een deel
`type="pcre2"` is een reguliere expressie: `Administrator` matcht ook een naam die het woord bevat, zoals `NotAdministrator`. Wil je alleen de exacte naam, dan zijn `^` en `$` nodig, zoals Wazuh zelf doet in regels als `^5857$`.
:::

::: warning Log wissen
Het lab wist de event logs om overzicht te houden. Op een echt systeem doe je dat nooit: een gewist Security-log (Event 1102) is juist een sterk signaal van een aanvaller.
:::

## SOC use

- Vertaal beleid naar detecties: wat niet mag, moet een alert geven.
- Bouw eigen regels op een bestaande ouderregel; zo blijft de basisdetectie werken en voeg je alleen context toe.
- RDP met een gedeeld of ingebouwd adminaccount (T1021.001, T1078.002) is een klassiek teken van lateral movement.
- Test elke nieuwe regel met een echte gebeurtenis en controleer dat andere gebruikers geen valse alerts geven.

## Related

- [Windows Event Logs](/detection/windows-event-logs): Event 4624 en Event Viewer
- [SIEM Search Expressions](/detection/siem-search-expressions): DQL en de Windows-velden
- [SIEM Basics](/detection/siem-basics): alertniveaus
- [SOC Roles & Operations](/soc/soc-roles-and-operations#alerts-in-detail): signature-, anomaly- en correlation-alerts

## References

- [Wazuh: custom rules](https://documentation.wazuh.com/current/user-manual/ruleset/rules/custom.html)
- [Microsoft: 4624(S) An account was successfully logged on](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624)
- [MITRE ATT&CK T1021.001: Remote Desktop Protocol](https://attack.mitre.org/techniques/T1021/001/)

*[SIEM]: Security Information and Event Management
*[RDP]: Remote Desktop Protocol, TCP 3389
*[NIDS]: Network Intrusion Detection System
*[DQL]: Dashboards Query Language van OpenSearch
