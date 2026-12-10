# Inlogpogingen onderzoeken <Badge type="info" text="Gids" /> <Badge type="tip" text="Windows & Linux" />

Er zijn veel mislukte aanmeldingen, of een aanmelding die er niet hoort. Zo bepaal je of het een bruteforce is, of die geslaagd is, en wat het account daarna deed.

## Overview

| Stap | Vraag | Windows | Linux | Verdacht |
| :--- | :--- | :--- | :--- | :--- |
| [1. Afbakenen](#stap-afbakenen) | Welk account, welke bron, welke periode? | Alert, ticket | Alert, ticket | Tijdzone niet gecontroleerd |
| [2. Mislukt](#stap-mislukt) | Hoeveel pogingen, door wie? | `4625` | `Failed password` in `auth.log` | Veel pogingen in korte tijd |
| [3. Patroon](#stap-patroon) | Eén account of veel accounts? | Velden `targetUserName`, `ipAddress` | `grep`, `uniq -c` | Eén bron, veel pogingen |
| [4. Geslaagd](#stap-geslaagd) | Kwam er een geslaagde login na? | `4624` | `Accepted` in `auth.log` | Succes na een reeks mislukkingen |
| [5. Soort login](#stap-soort) | Lokaal, netwerk of RDP? | Logon type in `4624` | `ssh`, `su`, `sudo` | RDP als `Administrator` |
| [6. Daarna](#stap-daarna) | Wat deed het account? | `4688`, `4720`, `7045`, `4698` | `last`, shell-historie | Nieuwe accounts, services, taken |
| [7. Afhandelen](#stap-afhandelen) | Blokkeren, resetten, escaleren | | | |

## Steps

### 1. Baken af {#stap-afbakenen}

Schrijf op wat je wilt weten: welk account of welke bron, en in welk tijdvenster. Controleer de tijdzone van elk log: Event Viewer toont lokale tijd, een SIEM vaak UTC. Zie [Log Analysis, tijd](/detection/log-analysis-basics#tijd-waargenomen-versus-gelogd).

### 2. Tel de mislukte pogingen {#stap-mislukt}

::: code-group

```text [Wazuh (DQL)]
data.win.system.eventID:4625
data.win.system.eventID:4625 and data.win.eventdata.targetUserName:administrator
```

<<< @/snippets/ps/os-management.ps1#os-ps-ev-logon{powershell} [PowerShell]

<<< @/snippets/cmd/os-management.bat#eventlog{cmd} [CMD]

:::

In Wazuh klik je links op een veld (`data.win.eventdata.targetUserName`, `data.win.eventdata.ipAddress`) voor de meest voorkomende waarden. `4625` heeft level `AUDIT_FAILURE` en de omschrijving *An account failed to log on*.

Op Linux:

```bash
du -h ./auth.log
wc -l ./auth.log
grep -c "Failed password" /var/log/auth.log
```

Controleer eerst de grootte en het aantal regels, zoals in [Log Analysis](/detection/log-analysis-basics). `lastb` toont de mislukte pogingen ook (zie [Logs & aanmeldingen](/scripting/bash#sh-logs)).

### 3. Herken het patroon {#stap-patroon}

| Patroon | Wat je ziet | Wat het betekent |
| :--- | :--- | :--- |
| **Bruteforce** | Eén bron, één account, veel pogingen | Een wachtwoord wordt geraden |
| **Password spraying** | Eén bron, veel accounts, weinig pogingen per account | Eén gangbaar wachtwoord tegen veel accounts, om lockouts te vermijden |
| **Gedistribueerd** | Veel bronnen, één account | Dezelfde aanval verspreid over IP-adressen |
| **Gewone fout** | Eén account, een vaste interval, intern IP | Een service of taak met een verouderd wachtwoord |

Een aanvaller die meerdere accounts probeert vanaf één IP zie je pas door op dat IP te zoeken, dus zoek ook op de bron en niet alleen op het account.

Op Linux tel je een IP-adres uit het log:

```bash
grep -o "203.0.113.50" ./auth.log | wc -l
```

Zie [Logs analyseren](/scripting/bash#sh-log-analysis) voor `cut`, `sort` en `uniq -c`, waarmee je alle IP-adressen telt en rangschikt.

### 4. Kwam er een geslaagde login? {#stap-geslaagd}

Dit is de belangrijkste vraag. Veel `4625` gevolgd door een `4624` voor hetzelfde account of dezelfde bron wijst op een geraden wachtwoord.

```text
data.win.system.eventID:4624 and data.win.eventdata.targetUserName:administrator
(data.win.system.eventID:4624 or data.win.system.eventID:4625) and data.win.eventdata.targetUserName:administrator
```

Sorteer op tijd en zoek het eerste `4624` na de reeks mislukkingen. Noteer het tijdstip en het bron-IP (`data.win.eventdata.ipAddress`).

Vergrendelde accounts (`4740`) tonen dat de pogingen het beleid raakten; een daarna ontgrendeld account (`4767`) is een vraag voor de beheerder.

Op Linux: `grep "Accepted" /var/log/auth.log` toont de geslaagde logins met methode (`password` of `publickey`), gebruiker en bron.

### 5. Wat voor login was het? {#stap-soort}

Het logon type in `4624` zegt hoe iemand binnenkwam.

| Type | Naam | Wanneer |
| :--- | :--- | :--- |
| 2 | Interactive | Aan het toestel zelf |
| 3 | Network | Netwerktoegang, bijvoorbeeld een gedeelde map |
| 10 | RemoteInteractive | RDP, Remote Assistance, Terminal Services |

Meer typen staan op [SIEM Detection & Alerting](/detection/siem-detection-and-alerting#logon-types-event-4624). Filter op RDP met `data.win.eventdata.logonType: 10`.

- Een remote login is op zich geen incident, maar kan deel zijn van lateral movement. Correleer met andere events.
- RDP met het ingebouwde `Administrator`-account is een beleidsovertreding of een aanvaller. Wil je daar een eigen alert voor, zie [Eigen regel in Wazuh](/detection/siem-detection-and-alerting).
- `data.win.eventdata.ipAddress` en `workstationName` tonen waar de login vandaan kwam.

### 6. Wat deed het account daarna? {#stap-daarna}

Na een geslaagde login zoek je wat er gebeurde.

| Vraag | Zoek |
| :--- | :--- |
| Zijn er processen gestart? | `data.win.system.eventID:4688`, zie [Verdacht proces](/guides/suspicious-process) |
| Is er een account aangemaakt? | `4720`, zie [Nieuw account](/guides/new-account) |
| Is er persistence gemaakt? | `7045`, `4698`, zie [Nieuwe service of taak](/guides/new-persistence) |
| Is het log gewist? | `1102` (Security-log gewist) is zelf een sterk signaal |
| Linux: wat typte de gebruiker? | `last -a`, het shell-historiebestand van het account |

### 7. Handel af {#stap-afhandelen}

| Uitkomst | Actie |
| :--- | :--- |
| Alleen mislukte pogingen, geen succes | Blokkeer de bron volgens beleid, noteer het ticket, houd het account in de gaten |
| Geslaagd na een reeks pogingen | Behandel als gecompromitteerd: reset het wachtwoord, beëindig sessies, zoek stap 6, escaleer |
| Gewone fout van een service | Meld de eigenaar dat het wachtwoord verouderd is |

Leg de zoekopdrachten vast in het ticket, zodat iemand anders ze kan herhalen.

## Checklist

- [ ] Account, bron en tijdvenster vastgelegd, tijdzone gecontroleerd
- [ ] Mislukte pogingen geteld per account en per bron
- [ ] Patroon bepaald (bruteforce, spraying, gedistribueerd of gewone fout)
- [ ] Gezocht naar een geslaagde login na de reeks
- [ ] Logon type of loginmethode bekeken
- [ ] Gezocht wat het account daarna deed
- [ ] Zoekopdrachten en conclusie in het ticket

## Related

- [Windows Event Logs](/detection/windows-event-logs): Event ID's en Event Viewer.
- [SIEM Search Expressions](/detection/siem-search-expressions): DQL en velden.
- [Log Analysis](/detection/log-analysis-basics): een log profileren en doorzoeken.
- [Nieuw of gewijzigd account](/guides/new-account)
- [Verdacht Windows-systeem](/guides/windows-triage#stap-aanmeldingen)

## References

* **ATT&CK:** [T1110: Brute Force](https://attack.mitre.org/techniques/T1110/), [T1021.001: Remote Desktop Protocol](https://attack.mitre.org/techniques/T1021/001/)
* **Microsoft:** [4624(S) An account was successfully logged on](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624), [4625(F) An account failed to log on](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625), [4648(S) A logon was attempted using explicit credentials](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4648)
* **Linux:** [last(1)](https://man7.org/linux/man-pages/man1/last.1.html) (`last`, `lastb`) en [sshd(8)](https://man.openbsd.org/sshd) voor de logregels

*[RDP]: Remote Desktop Protocol, TCP 3389
*[DQL]: Dashboards Query Language van OpenSearch
