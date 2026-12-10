---
outline: [2, 3]
---

# Belangrijke bestanden & mappen (Windows) <Badge type="info" text="Naslag" />

Welk bestand of welke map is waarvoor verantwoordelijk, en hoe pas je het aan. De Linux-tegenhanger is [Belangrijke bestanden (Linux)](/linux/important-files). De basis van het bestandssysteem staat op [Windows-bestandssysteem](/windows/windows-file-system-basics).

Bewerken in `C:\Windows` vraagt een Kladblok dat als administrator draait. Maak eerst een kopie van het bestand.

## Quick reference

### Naam en netwerk

| Pad | Wat het doet | Aanpassen |
| :--- | :--- | :--- |
| `C:\Windows\System32\drivers\etc\hosts` | Vaste koppelingen van naam naar IP, gelezen vóór DNS. Geen extensie | Als administrator bewerken; een regel `10.10.10.10 [hostname]`. Daarna `ipconfig /flushdns` |
| `C:\Windows\System32\drivers\etc\services`, `protocol` | Namen bij poort- en protocolnummers | Alleen lezen |
| DNS-cache (geheugen) | Recente DNS-antwoorden | Bekijken met `ipconfig /displaydns` of `Get-DnsClientCache`; legen met `ipconfig /flushdns` |
| `HKLM\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters` | IP-instellingen per interface in het register | Aanpassen via `ncpa.cpl`, `netsh` of PowerShell, niet met `regedit` |

Een netwerkwijziging doe je met `ncpa.cpl`, `netsh interface ip set address ...` of `New-NetIPAddress`.

### SSH (OpenSSH)

| Pad | Wat het doet | Aanpassen |
| :--- | :--- | :--- |
| `%USERPROFILE%\.ssh\` | Alles van SSH voor jouw account | Aanmaken als hij ontbreekt |
| `%USERPROFILE%\.ssh\config` | Korte namen met gebruiker, adres en sleutel | Per server een `Host`-blok. Let op: geen `.txt`-extensie |
| `%USERPROFILE%\.ssh\known_hosts` | Onthouden host keys | `ssh-keygen -R <adres>` om een oude regel te wissen |
| `%USERPROFILE%\.ssh\<sleutel>` en `.pub` | Private en public key | Rechten beperken met `icacls`; nooit delen |
| `C:\ProgramData\ssh\sshd_config` | Instellingen van de SSH-server (indien geïnstalleerd) | Bewerk, dan `Restart-Service sshd` |
| `C:\ProgramData\ssh\administrators_authorized_keys` | Public keys voor accounts in de groep Administrators | Alleen Administrators en SYSTEM mogen het bestand beheren |
| Event Viewer: *Applications and Services Logs > OpenSSH > Operational* | Logins en fouten van de SSH-server | Alleen lezen |
| Dienst *OpenSSH Authentication Agent* | Houdt ontgrendelde sleutels in het geheugen | `Set-Service ssh-agent -StartupType Automatic` en `Start-Service ssh-agent` |

Uitleg, rechten en voorbeelden: [SSH-sleutels & bestanden](/linux/ssh-keys). Bij fouten: [SSH-login lukt niet](/guides/ssh-login-fails).

### Logs

| Pad | Wat je ziet |
| :--- | :--- |
| `C:\Windows\System32\winevt\Logs\*.evtx` | Alle Windows-eventlogs, bekeken in Event Viewer. Zie [Windows Event Logs](/detection/windows-event-logs) |
| `C:\Windows\System32\LogFiles\Firewall\pfirewall.log` | Windows Firewall-log; staat standaard uit |
| `%APPDATA%\Microsoft\Windows\PowerShell\PSReadLine\ConsoleHost_history.txt` | De commando's die een gebruiker in PowerShell typte |

### Opstarten en persistence

| Pad of sleutel | Wat het doet | Controle |
| :--- | :--- | :--- |
| `HKLM\Software\Microsoft\Windows\CurrentVersion\Run` en `RunOnce` | Programma's voor alle gebruikers bij het opstarten | Onbekende waarde |
| `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` en `RunOnce` | Programma's voor één gebruiker bij het aanmelden | Onbekende waarde |
| `HKLM\SYSTEM\CurrentControlSet\Services\<naam>` | Services; `ImagePath` is het programma | Nieuwe service, pad zonder quotes |
| `C:\Windows\System32\Tasks\` | Geplande taken | `schtasks /query` of `Get-ScheduledTask` |
| `C:\ProgramData\Microsoft\Windows\Start Menu\Programs\StartUp` | Opstartmap voor alle gebruikers | `.bat`, `.vbs`, `.exe` |
| `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup` | Opstartmap voor één gebruiker | Idem |

Zie [Persistence in Windows](/detection/persistence-in-windows) en [Nieuwe service of taak](/guides/new-persistence).

### Gebruikers en rechten

| Pad | Wat het doet |
| :--- | :--- |
| `C:\Windows\System32\config\SAM` | Lokale accounts en wachtwoordhashes (vergrendeld in gebruik) |
| `C:\Windows\System32\config\SYSTEM`, `SOFTWARE`, `SECURITY` | Registerhives van het systeem |
| `C:\Users\<naam>\NTUSER.DAT` | Registerhive van één gebruiker |
| `C:\Windows\NTDS\ntds.dit` en `C:\Windows\SYSVOL` | Op een domain controller: de AD-database en gedeelde beleidsbestanden. Zie [Active Directory](/windows/active-directory-basics) |

Accounts beheer je met `lusrmgr.msc`, `net user` of `New-LocalUser`; groepen met `net localgroup`. Zie [Access Control](/security/access-control-basics).

### Sporen van uitvoering

| Pad | Wat het toont |
| :--- | :--- |
| `C:\Windows\Prefetch\*.pf` | Welke programma's zijn gestart en hoe vaak (op Windows-clients) |
| `C:\Windows\appcompat\Programs\Amcache.hve` | Programma's die zijn uitgevoerd, met hash |
| `%TEMP%`, `C:\Users\Public` | Plekken waar malware vaak bestanden neerzet |
| `C:\ProgramData\Microsoft\Windows Defender\` | Defender-gegevens, waaronder quarantaine en logs |

## Scenarios

### Een naam wijst naar het verkeerde adres

1. Open het `hosts`-bestand als administrator (zie boven) en zoek een regel zonder `#` voor het domein.
2. Verwijder de regel of corrigeer hem en voer `ipconfig /flushdns` uit.
3. Controleer met `nslookup <naam>` en vergelijk met `ping <naam>`. `nslookup` gebruikt DNS en slaat `hosts` over, dus een verschil wijst naar het `hosts`-bestand.

### Een SSH-sleutel wordt geweigerd op Windows

Beperk de rechten op de private key tot jezelf, anders weigert ssh hem. De stappen staan in [SSH-login lukt niet, stap 3](/guides/ssh-login-fails#stap-rechten).

### Waar is dit programma al gestart?

Kijk in `C:\Windows\Prefetch` en in de procescreatie-events (`4688`). Zie [Verdacht proces](/guides/suspicious-process).

## SOC use

- Een actieve regel in `hosts` voor een bekend domein is *hosts file hijacking*.
- Nieuwe waarden onder `Run`, nieuwe services en taken zijn de drie gebruikelijke persistence-methoden.
- `administrators_authorized_keys` en `%USERPROFILE%\.ssh\authorized_keys` zijn net als op Linux een plek om toegang te behouden, op Windows-hosts met een SSH-server.
- `ConsoleHost_history.txt` laat zien wat een gebruiker in PowerShell typte, ook als het log niets heeft.
- Prefetch en Amcache tonen uitgevoerde programma's, ook nadat het bestand verwijderd is.
- Een gewist Security-log (Event ID `1102`) is zelf een signaal.

## Related

- [Windows-bestandssysteem](/windows/windows-file-system-basics): startup-mappen, hives, Alternate Data Streams.
- [Belangrijke bestanden (Linux)](/linux/important-files)
- [Verdacht Windows-systeem](/guides/windows-triage)
- [Windows Services](/windows/windows-services)

## References

* **Microsoft:** [OpenSSH server configuration](https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh-server-configuration), [Key-based authentication in OpenSSH](https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh_keymanagement) (`C:\ProgramData\ssh\administrators_authorized_keys` en de rechten erop), [icacls](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls), [Event identifiers](https://learn.microsoft.com/en-us/windows/win32/eventlog/event-identifiers)

*[SAM]: Security Account Manager
*[AD]: Active Directory
*[GPO]: Group Policy Object
