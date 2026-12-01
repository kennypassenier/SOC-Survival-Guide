---
outline: [2, 3]
---

# Windows Event Logs

Het dagboek van een Windows-host: aanmeldingen, accounts, services, crashes en afsluiten. Lokaal te bekijken in Event Viewer, in een bedrijf meestal centraal in een SIEM.

## Quick reference

### Veelgebruikte Event ID's (Security log)

| Event ID | Betekenis |
| :--- | :--- |
| **4624** | Geslaagde aanmelding |
| **4625** | Mislukte aanmelding |
| **4634** | Afgemeld |
| **4720** | Gebruikersaccount aangemaakt |
| **4722** | Gebruikersaccount ingeschakeld |
| **4738** | Gebruikersaccount gewijzigd |
| **4740** | Gebruikersaccount vergrendeld |
| **4767** | Gebruikersaccount ontgrendeld |
| **6005** | *(System log)* Event Log-service gestart, meestal bij het opstarten |

Meer ID's voor een onderzoek: [Verdacht Windows-systeem, aanmeldingen](/guides/windows-triage#stap-aanmeldingen).

### Waar en hoe

| Wat | Waar |
| :--- | :--- |
| Bestanden | `C:\Windows\System32\winevt\Logs\*.evtx` |
| Event Viewer | Zoek *Event Viewer*, of Control Panel > Administrative Tools > Event Viewer |
| Standaardlogs | **Windows Logs**: Application, Security, Setup, System, Forwarded Events |
| Overige logs | **Applications and Services Logs** |
| Sorteren op ID | Rechtsklik op kolom **Event ID** > *Sort events by this column* |
| Details | Tab **General** (leesbaar) en **Details** > *System* (o.a. SID, tijd in 24-uursformaat) |
| CLI | [Get-WinEvent](/scripting/powershell#ps-get-winevent), [wevtutil](/scripting/cmd#cmd-wevtutil) |

### Labcommando's

::: code-group

<<< @/snippets/bash/soc-lab.sh#wel-wazuh-ip{bash} [Wazuh-server]

<<< @/snippets/ps/event-logs.ps1#wel-lab{powershell} [Windows-server]

:::

## Concepts

### Formaat en toegang

- Sinds Windows NT (1993); toen alleen Application, System en Security. Nu veel meer categorieën, ook van derden.
- **EVTX** is binair: niet te lezen met Kladblok, anders dan een syslog-tekstbestand. Het oudere **.evt**-formaat zie je alleen nog op oude Windows-versies.
- Standaard worden de **oudste events overschreven** als het log vol is.
- De Event Log-service start automatisch bij het opstarten.
- Application en System zijn voor alle gebruikers leesbaar, **Security** vraagt administratorrechten.
- Event Viewer kan zoeken en filteren, maar is niet het beste analysegereedschap. Forensische tools zetten de logs om naar CSV, tekst of JSON voor analyse of import.
- Niet alles wordt standaard gelogd: sommige events vragen een extra auditbeleid.

### De vijf Windows Logs

| Log | Inhoud |
| :--- | :--- |
| **Application** | Gebeurtenissen van geïnstalleerde software, zoals een crash met de naam van de applicatie en de reden |
| **Security** | Volgens het auditbeleid: aanmeldpogingen, toegang tot resources |
| **Setup** | Installatie van onderdelen en updates |
| **System** | Windows zelf, zoals de status van drivers en services |
| **Forwarded Events** | Events die andere machines naar een verzamelcomputer sturen |

Application, Security en System bevatten standaard data; Setup en Forwarded Events zijn vaak leeg.

### Attributen van een event

| Attribuut | Inhoud |
| :--- | :--- |
| **Log Name** | Security, System, Application, ... |
| **Logged** (datum/tijd) | Wanneer het event plaatsvond, in Event Viewer in lokale tijd |
| **Level** | Information, Warning, Error, Critical (Application/System); **Audit Success** of **Audit Failure** (Security) |
| **Task Category** | Soort event |
| **Event ID** | Nummer van het eventtype, zoals 4624 |
| **Source** | Programma, driver of software die het event schreef |
| **User** | Gebruiker in wiens context het event gebeurde |
| **Computer** | Host die het event logde, of die het doorstuurde |

**Level** in detail:

- **Information:** iets is gelukt, zoals een service die start.
- **Warning:** probleem dat later impact kan hebben.
- **Error:** probleem dat de werking beïnvloedt.
- **Critical:** fout waarvan de applicatie niet automatisch herstelt.

Een **Event ID** identificeert een soort event binnen een bron. Elke bron definieert zijn eigen nummers en beschrijvingen; de eerste regel van de beschrijving is meestal de naam, zoals *4624: An account was successfully logged on*.

### Een nieuw account terugvinden (4720)

In het **General**-tabblad van event 4720:

| Veld | Betekenis |
| :--- | :--- |
| **New Account** > *Account Name* | Het aangemaakte account |
| **Subject** > *Account Name* | Wie het account aanmaakte |
| **Logged** | Tijdstip |
| Attributen | Wachtwoordinstellingen en andere eigenschappen van het account |

### Event Viewer versus SIEM

| | Event Viewer | SIEM (Wazuh) |
| :--- | :--- | :--- |
| Bereik | Eén host | Alle hosts |
| Zoeken | Sorteren en filteren per log | Zoeken en filteren over alles, per periode |
| Extra | | Bron-host en IP, regelniveau, gekoppelde MITRE-techniek |

In het lab heet event 4720 in Wazuh *User account enabled or created*. Zoek het via de tijd uit Event Viewer: zet de periode rond dat tijdstip en scrol naar de alert. De tijden kunnen licht verschillen.

Om de Wazuh-agent op Windows met de server te laten praten, vul je het IP van de server in het hosts-bestand in, test je met `ping wazuh` en herstart je de agent met `net stop wazuh` en `net start wazuh`.

::: warning Fouten en onnauwkeurigheden in de cursus
- De cursus beschrijft het **Setup**-log als domeingebeurtenissen en Active Directory. Het Setup-log bevat installaties van Windows-onderdelen en updates; AD-events op een domain controller staan in het log *Directory Service* onder Applications and Services Logs.
- Wazuh-levels lopen niet van 1 tot 13 maar van 0 tot 15, zie [SIEM Basics](/detection/siem-basics#alertniveaus).
- Vraag 1 noemt 12/4/2024; het event in het lab is van 12/4/2023.
:::

## SOC use

- Een 4720 buiten kantooruren of door een onverwacht account is verdacht: aanvallers maken accounts voor persistence (ATT&CK T1136).
- Veel 4625 gevolgd door 4624 voor hetzelfde account wijst op een geraden wachtwoord; 4740 toont lockouts door bruteforce.
- Een gewist Security-log is zelf een sterk signaal.
- Tijdzones: Event Viewer toont lokale tijd, een SIEM kan UTC tonen. Zie [Log Analysis](/detection/log-analysis-basics#tijd-waargenomen-versus-gelogd).

## Related

- [Verdacht Windows-systeem](/guides/windows-triage): Event ID's in een triage
- [Get-WinEvent](/scripting/powershell#ps-get-winevent) en [wevtutil](/scripting/cmd#cmd-wevtutil)
- [SIEM Basics](/detection/siem-basics)
- [Active Directory](/windows/active-directory-basics)

## References

- [Microsoft: Event Identifiers](https://learn.microsoft.com/en-us/windows/win32/eventlog/event-identifiers)
- [Microsoft: 4720(S) A user account was created](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4720)
- [MITRE ATT&CK T1136: Create Account](https://attack.mitre.org/techniques/T1136/)

*[EVTX]: Het binaire bestandsformaat van Windows Event Logs
*[SID]: Security Identifier: unieke identificatie van een gebruiker, groep of computer in Windows
*[SIEM]: Security Information and Event Management
*[UTC]: Coordinated Universal Time
