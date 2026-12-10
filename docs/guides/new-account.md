# Nieuw of gewijzigd account <Badge type="info" text="Gids" /> <Badge type="tip" text="Windows & Linux" />

Er is een account bijgekomen of aangepast dat niemand herkent. Aanvallers maken accounts voor persistence of voegen een bestaand account toe aan een beheerdersgroep. Zo vind je wie het deed, wanneer en wat er mee gebeurde.

## Overview

| Stap | Vraag | Windows | Linux | Verdacht |
| :--- | :--- | :--- | :--- | :--- |
| [1. Vinden](#stap-vinden) | Welk account is nieuw of gewijzigd? | `4720`, `4722`, `4738` | `/etc/passwd`, `auth.log` | Naam die op een beheerder lijkt |
| [2. Wie en wanneer](#stap-wie) | Wie maakte het, op welk tijdstip? | Veld *Subject* | `useradd` in `auth.log` | Buiten kantooruren, onverwacht account |
| [3. Rechten](#stap-rechten) | Is het toegevoegd aan een beheerdersgroep? | Groepswijziging | `sudo`-groep, `sudoers` | Administrators of sudo |
| [4. Gebruik](#stap-gebruik) | Heeft het account ingelogd? | `4624` | `last`, `Accepted` | Login kort na het aanmaken |
| [5. Context](#stap-context) | Wat gebeurde er rond dit tijdstip? | `4688`, `7045`, `4698` | Shell, cron | Persistence in dezelfde periode |
| [6. Afhandelen](#stap-afhandelen) | Uitzetten, verwijderen, escaleren | | | |

## Steps

### 1. Vind het account {#stap-vinden}

| Event ID | Betekenis |
| :--- | :--- |
| `4720` | Gebruikersaccount aangemaakt |
| `4722` | Gebruikersaccount ingeschakeld |
| `4738` | Gebruikersaccount gewijzigd |
| `4740` | Gebruikersaccount vergrendeld |
| `4767` | Gebruikersaccount ontgrendeld |

```text
data.win.system.eventID:4720
data.win.system.eventID:4720 or data.win.system.eventID:4722 or data.win.system.eventID:4738
```

In Wazuh heet event `4720` *User account enabled or created*. Zet het tijdvenster op de dag van het alert, en daarna op de dagen eromheen: een aanvaller maakt soms meer dan één account. Zet de volgorde op eerste naar laatste: de volgorde van aanmaken vertelt vaak het verhaal.

Op Linux: `getent passwd` toont alle accounts, `/etc/passwd` is de bron. Een account met UID `0` naast `root` of een shell op een systeemaccount valt op.

### 2. Wie maakte het, en wanneer {#stap-wie}

Open het event en lees het **General**-tabblad (of de velden in Wazuh).

| Veld | Betekenis |
| :--- | :--- |
| **New Account** > *Account Name* | Het aangemaakte account |
| **Subject** > *Account Name* | Wie het account aanmaakte |
| **Logged** | Tijdstip (controleer de tijdzone) |
| Attributen | Wachtwoordinstellingen en andere eigenschappen |

Een `4720` buiten kantooruren, of door een account dat nooit accounts aanmaakt, is verdacht ([T1136](https://attack.mitre.org/techniques/T1136/)). Controleer of er een change of ticket bij hoort.

Op Linux zoek je `useradd` en `adduser` in het auth-log: `grep -E "useradd|adduser|new user" /var/log/auth.log`.

### 3. Kreeg het beheerdersrechten? {#stap-rechten}

Een nieuw account zonder rechten is minder erg dan een account in de groep `Administrators`. Zoek de groepswijziging in Wazuh: de omschrijving bevat *group changed*. Een melding dat de groep `Administrators` is gewijzigd direct na een `4720` is een sterk signaal.

Controleer op de host:

::: code-group

```powershell [PowerShell]
Get-LocalGroupMember -Group Administrators
```

```cmd [CMD]
net localgroup administrators
```

```bash [Linux]
getent group sudo
sudo ls /etc/sudoers.d
```

:::

Zie [Access Control](/security/access-control-basics) voor groepen en rechten.

### 4. Heeft het account gebruikt? {#stap-gebruik}

```text
data.win.system.eventID:4624 and data.win.eventdata.targetUserName:<account>
```

Een login kort na het aanmaken, vooral via RDP (logon type 10) of vanaf een extern adres, bevestigt dat de aanvaller het account gebruikt. Zie [Inlogpogingen onderzoeken](/guides/login-attempts#stap-soort).

Op Linux: `last -a` en `grep "Accepted" /var/log/auth.log`.

### 5. Wat gebeurde er rond dat tijdstip? {#stap-context}

Een nieuw account komt zelden alleen. Kijk in het venster ervoor en erna naar:

- Nieuwe services (`7045`), taken (`4698`) en Run-sleutels (Sysmon `13`): zie [Nieuwe service of taak](/guides/new-persistence).
- Nieuwe processen onder het account of door de maker (`4688`): zie [Verdacht proces](/guides/suspicious-process).
- Een gewist Security-log (`1102`).
- Een `authorized_keys` waar een sleutel bij kwam: zie [SSH-sleutels & bestanden](/linux/ssh-keys#soc-use).

### 6. Handel af {#stap-afhandelen}

Noteer in het ticket: account, maker, tijdstip, groepen, eerste login, en de zoekopdrachten. Zet het account pas uit of verwijder het na akkoord, en leg eerst vast wat je nodig hebt voor het onderzoek (SID, groepen, laatste login). Een account zonder bijbehorende change moet naar het incident-responseteam.

## Checklist

- [ ] Alle `4720`, `4722` en `4738` in het venster bekeken
- [ ] Maker, tijdstip en tijdzone genoteerd
- [ ] Groepslidmaatschap gecontroleerd (Administrators, sudo)
- [ ] Logins van het account gezocht
- [ ] Persistence en processen rond het tijdstip bekeken
- [ ] Gezocht naar een gewist log
- [ ] Alles genoteerd voor het account werd uitgezet

## Related

- [Windows Event Logs](/detection/windows-event-logs#een-nieuw-account-terugvinden-4720): het event `4720` stap voor stap.
- [Active Directory](/windows/active-directory-basics): accounts, groepen en OU's.
- [Inlogpogingen onderzoeken](/guides/login-attempts)
- [Nieuwe service of taak](/guides/new-persistence)

## References

* **ATT&CK:** [T1136: Create Account](https://attack.mitre.org/techniques/T1136/), [T1078: Valid Accounts](https://attack.mitre.org/techniques/T1078/)
* **Microsoft:** [4720(S) A user account was created](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4720), [4732(S) A member was added to a security-enabled local group](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4732), [4740(S) A user account was locked out](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4740)
* **Opdrachten:** [Get-LocalGroupMember](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.localaccounts/get-localgroupmember), [net localgroup](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/net-localgroup), [getent(1)](https://man7.org/linux/man-pages/man1/getent.1.html) en [last(1)](https://man7.org/linux/man-pages/man1/last.1.html) (`lastb`)

*[RDP]: Remote Desktop Protocol, TCP 3389
*[SID]: Security Identifier: unieke identificatie van een gebruiker, groep of computer in Windows
