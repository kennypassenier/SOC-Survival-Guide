# Lateral movement <Badge type="info" text="Detection" /> <Badge type="tip" text="Windows" />

**Lateral movement** is het zijwaarts bewegen van een aanvaller van het ene systeem naar het andere binnen een netwerk, met gestolen of misbruikte inloggegevens, om bij waardevollere systemen en data te komen. Het is vaak de fase tussen de eerste toegang en het echte doel (data stelen, ransomware). Het lastige: het lijkt op normaal beheer.

## Quick reference

| Vraag | Antwoord |
| :--- | :--- |
| Waarom? | Bij het doel komen: domeincontroller, fileserver, back-ups, beheerdersaccount |
| Hoe? | Een legitiem protocol (SMB, RDP, WinRM, SSH, WMI) met een echt account |
| Waar zie je het? | Windows-logs op **de doelhost** (event 4624 en 4672), netwerkverkeer tussen werkstations, EDR |
| MITRE-tactiek | Lateral Movement (TA0008) |
| Kenmerk | Een account of host die verbindt met systemen waar het normaal niet mee praat |

## Protocollen en poorten

| Methode | Poort | Wat je ziet |
| :--- | :--- | :--- |
| **RDP** | TCP 3389 | Windows-event 4624 met **logon type 10** (RemoteInteractive) op het doel |
| **SMB**, admin shares (`C$`, `ADMIN$`), PsExec | TCP 445 | Logon type 3 (Network), een nieuwe service (event 7045 of 4697) en een uitvoerbaar bestand op `ADMIN$` |
| **WinRM**, PowerShell remoting | TCP 5985 en 5986 | Logon type 3, het proces `wsmprovhost.exe` op het doel |
| **WMI**, DCOM | TCP 135 en dynamische poorten | Het proces `WmiPrvSE.exe` start commando's |
| **SSH** | TCP 22 | `Accepted` in `/var/log/auth.log`, of `/var/log/secure` |
| **Geplande taken op afstand** | TCP 135, 445 | Event 4698 op het doel |
| **Pass-the-hash, pass-the-ticket** | Elk van bovenstaande | Een aanmelding met een hash of Kerberos-ticket in plaats van een wachtwoord, zonder dat het wachtwoord bekend is |

Poorten en protocollen staan ook in [Ports & protocols](/networking/ports-and-protocols).

## Wat je in de Windows-logs ziet

| Event | Log | Betekenis | Waar |
| :--- | :--- | :--- | :--- |
| **4624** | Security | Succesvolle aanmelding; let op **logon type** (3, 10) en het bron-IP | Doelhost |
| **4625** | Security | Mislukte aanmelding | Doelhost |
| **4648** | Security | Aanmelding met expliciete inloggegevens (`runas`, `net use` met een ander account) | Bronhost |
| **4672** | Security | Aanmelding met bijzondere rechten (beheerder) | Doelhost |
| **4688** | Security | Nieuw proces (met command line, als dat aanstaat) | Beide |
| **7045** / **4697** | System / Security | Nieuwe service geïnstalleerd (PsExec en vergelijkbaar) | Doelhost |
| **4698** | Security | Geplande taak aangemaakt | Doelhost |
| **4768, 4769** | Security | Kerberos-ticket gevraagd (op de domeincontroller) | DC |

Zie [Windows event logs](/detection/windows-event-logs) en [Persistence in Windows](/detection/persistence-in-windows).

## Patronen die opvallen

| Patroon | Mogelijke betekenis |
| :--- | :--- |
| Eén account meldt in korte tijd aan op veel hosts | Een aanvaller die rondloopt, of een scan met gestolen gegevens |
| Een werkstation dat RDP of SMB naar andere werkstations opent | Werkstations praten normaal met servers, niet met elkaar |
| Aanmeldingen buiten werktijden of vanaf ongebruikelijke hosts | Misbruik van een account (*impossible travel* is hetzelfde idee op een groter niveau) |
| Beheerdersaccount op een gewone werkplek | Een account dat zich niet hoort aan te melden op dat systeem |
| `ADMIN$`-schrijfacties gevolgd door een nieuwe service | PsExec-achtig gedrag |
| Veel mislukte aanmeldingen gevolgd door één succes | Password spraying of brute force met een succesvolle gok. Zie [Inlogpogingen onderzoeken](/guides/login-attempts) |

## Stappenplan

1. **Bepaal waar je naar kijkt**: de bronhost, de doelhost, het account en het tijdstip.
2. **Zoek de aanmelding op het doel**: event 4624 met bron-IP, logon type en account.
3. **Controleer wat er daarna gebeurde**: een nieuw proces, service of taak op het doel. Zie [Verdacht proces onderzoeken](/guides/suspicious-process) en [Nieuwe service of taak](/guides/new-persistence).
4. **Controleer het account**: was het een beheerder, een servicecontext, een gewone gebruiker? Zie [Nieuw of gewijzigd account](/guides/new-account).
5. **Zoek andere hosts met hetzelfde patroon**: zelfde account, zelfde bron-IP, zelfde commando.
6. **Neem maatregelen**: isoleer de hosts, blokkeer of reset het account, en verwijder het toegangspunt. Zie [Incident Response](/security/continuity-planning).

## Voorkomen

| Maatregel | Effect |
| :--- | :--- |
| **Least privilege** en gescheiden beheeraccounts | Een gestolen account geeft minder toegang. Zie [Access control](/security/access-control-basics) |
| Segmentatie en de Windows Firewall tussen werkstations | Werkstations kunnen elkaar niet bereiken |
| Unieke lokale beheerderswachtwoorden | Eén gestolen hash opent niet alle machines |
| Multifactor-authenticatie voor beheer en RDP | Een gestolen wachtwoord is niet genoeg |
| Logging op de doelhost en doorsturen naar de SIEM | Je ziet de aanmelding, ook als de aanvaller de bronhost wist |

## SOC use

- **Zoek op de doelhost**, niet alleen op de bronhost: de aanvaller kan de bron al hebben opgeschoond.
- **Logon type en bron-IP** zijn de snelste filters: `logon type 10` en `3` van een ongebruikelijke bron.
- **Combineer netwerk en host**: een verbinding op poort 445 tussen twee werkstations plus een event 7045 op het doel is een sterk signaal.
- **Gebruik MITRE ATT&CK** om de techniek te benoemen in het ticket (T1021 voor remote services, T1550 voor gestolen inloggegevens). Zie [Kill Chain & ATT&CK](/security/attack-frameworks).

## Related

- [Inlogpogingen onderzoeken](/guides/login-attempts) en [Nieuw of gewijzigd account](/guides/new-account).
- [Windows event logs](/detection/windows-event-logs) en [Execution in Windows](/detection/execution-in-windows).
- [C2 en beaconing](/detection/c2-beaconing).
- [Active Directory](/windows/active-directory-basics).

## References

- [MITRE ATT&CK: Lateral Movement (TA0008)](https://attack.mitre.org/tactics/TA0008/).
- [T1021, Remote Services](https://attack.mitre.org/techniques/T1021/) (RDP, SMB, WinRM, SSH) en [T1550, Use Alternate Authentication Material](https://attack.mitre.org/techniques/T1550/).
- [Event 4624, Microsoft Learn](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624): logon types.
- [Event 4648](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4648) en [Event 4672](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4672).
- [Event 4697, A service was installed](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4697).

*[DC]: Domain Controller: de server die een Active Directory-domein beheert
*[RDP]: Remote Desktop Protocol: extern bureaublad, poort 3389
*[SMB]: Server Message Block: bestands- en printerdeling, poort 445
