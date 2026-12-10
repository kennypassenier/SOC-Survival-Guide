---
outline: [2, 3]
---

# PowerShell Referentie <Badge type="info" text="Windows" /> <Badge type="tip" text="Linux & macOS via pwsh" />

Alle PowerShell-cmdlets uit de kennisbank, met parameters.

::: info Gerelateerd
De CMD-tegenhanger staat in de [CMD-referentie](/scripting/cmd), de Linux-tegenhanger in de [BASH-referentie](/scripting/bash).
:::

## Hulp, modules & omgeving

### Get-Help {#ps-get-help}

Toont documentatie van een cmdlet.

| Parameter | Betekenis |
| :--- | :--- |
| `-Full` | Volledige help inclusief parameters en opmerkingen. |
| `-Examples` | Alleen de voorbeelden. |

<<< @/snippets/ps/system.ps1#help{powershell}

### Import-Module {#ps-import-module}

Laadt een module of lokaal script in de huidige sessie.

<<< @/snippets/ps/system.ps1#modules{powershell}

### Get-History & PSReadLine {#ps-get-history-psreadline}

`Get-History` toont de geschiedenis van de huidige sessie. `PSReadLine` bewaart commando's tussen sessies in een tekstbestand, waarvan het pad via `HistorySavePath` te vinden is.

<<< @/snippets/ps/system.ps1#history{powershell}

### Omgevingsvariabelen & Python {#ps-omgevingsvariabelen-python}

`$env:PATH -split ';'` toont elke map in het zoekpad op een eigen regel. Dat is handig om PATH-hijacking te beoordelen.

<<< @/snippets/ps/system.ps1#python{powershell}

## Bestanden, tekst & hashing

### Get-ChildItem, Select-String & Get-Content {#ps-search}

Bestanden zoeken, doorzoeken en lezen of schrijven.

| Parameter | Betekenis |
| :--- | :--- |
| `Get-ChildItem -Recurse -Filter <patroon>` | Zoekt recursief op bestandsnaam. |
| `Select-String -Path <bestanden> -Pattern <tekst>` | Zoekt tekst in bestanden, vergelijkbaar met `grep`. |
| `Set-Content` / `Add-Content` / `Get-Content` | Schrijft, voegt toe aan en leest een tekstbestand. |

<<< @/snippets/ps/file.ps1#search{powershell}

### Get-FileHash {#ps-get-filehash}

Berekent de hash van een bestand voor integriteitscontrole en threat-intel lookups.

| Parameter | Betekenis |
| :--- | :--- |
| `-Path <bestand>` | Bestand of wildcard-patroon. |
| `-Algorithm <naam>` | `SHA256` (standaard), `SHA1`, `SHA512` of `MD5`. |

<<< @/snippets/ps/file.ps1#hash{powershell}

### Alternate Data Streams (ADS) {#ps-alternate-data-streams-ads}

Ontdekt alle aanwezige Alternate Data Streams (inclusief onbekende streamnamen) op een NTFS-bestand en leest de inhoud van een specifieke stream uit.

**Parameters & Opties**

* `-Stream *`: Toont alle datastreams gekoppeld aan het bestand (zowel de standaard `:$DATA`-stream als verborgen ADS-streams).
* `-Stream <naam>`: Leest de inhoud van een specifieke benoemde stream.

<<< @/snippets/ps/windows-file-system.ps1#fs-get-item-stream-get-content-stream-power{powershell}

::: warning SOC-context (Zone.Identifier & Malware-detectie)
* Windows gebruikt ADS legitiem voor de `Zone.Identifier`-stream (*Mark of the Web*): elk bestand dat van internet is gedownload krijgt een `Zone.Identifier` (`ZoneId=3`), waarmee Windows waarschuwt bij het openen.
* Aanvallers misbruiken ADS om payloads of scripts onzichtbaar te verbergen achter legitieme bestanden. Met `Get-ChildItem -Recurse | Get-Item -Stream * | Where-Object Stream -ne ':$DATA'` spoor je als SOC-analist snel alle verborgen streams in een map op.
:::

## Processen, services, register & logs

### Get-ComputerInfo & Get-Process {#ps-process}

Toont systeeminformatie en actieve processen.

| Parameter | Betekenis |
| :--- | :--- |
| `Get-ComputerInfo -Property <patroon>` | Beperkt de uitvoer, bijvoorbeeld `*version` of `*hot*`. |
| `Sort-Object WorkingSet -Descending` | Sorteert op geheugengebruik. |
| `Select-Object -First <n>` | Beperkt de uitvoer tot de eerste *n* resultaten. |

<<< @/snippets/ps/os-management.ps1#process{powershell}

### Get-Service {#ps-get-service}

Haalt de status, interne servicenaam (`Name`) en weergavenaam (`DisplayName`) op van alle of specifieke Windows-services.

**Parameters & Opties**

* `-Name <servicenaam>`: Filtert op de interne servicenaam (bijv. `MyService` of `wuauserv`).
* `Where-Object Status -EQ "Running"`: Filtert op uitsluitend actieve services (`-EQ` = **EQ**uals).
* `Where-Object Status -NE "Running"`: Filtert op niet-actieve services zoals `Stopped`, `Paused` of `Starting` (`-NE` = **N**ot **E**quals).
* `Select-Object -Property * | Format-Table` (kortweg `select -Property * | FT`): Toont alle beschikbare objecteigenschappen in tabelvorm.

<<< @/snippets/ps/services.ps1#service-inventory{powershell}

::: tip Tips & valkuilen
* PowerShell gebruikt standaard de interne **servicenaam** (`wuauserv`, `spooler`, `MpsSvc`), niet de weergavenaam (`Windows Update`). Gebruik `-DisplayName` als je op de weergavenaam wilt zoeken.
* `Get-Service` toont in standaard Windows PowerShell 5.1 niet direct het uitvoerbare pad (`BinaryPathName`).
* **Modernere PowerShell-alternatieven voor Service-paden (zonder WMIC):**
  * In **PowerShell 7 (`pwsh`)** bevat `Get-Service` wél direct de eigenschap `BinaryPathName`: `Get-Service | Select-Object Name, StartType, BinaryPathName`.
  * In **alle Windows PowerShell-versies** is `Get-CimInstance Win32_Service` de moderne opvolger van `wmic service`:

<<< @/snippets/ps/services.ps1#service-unquoted-path{powershell}
  * **Windows CMD:** `sc qc <servicenaam>` (*Query Config*) toont direct het `BINARY_PATH_NAME` en de `SERVICE_START_NAME` van een specifieke service.
:::

### New-Service, Start-Service & Stop-Service {#ps-new-service-start-service-stop-service}

* `New-Service`: Registreert een nieuwe Windows-service in het register en bij de Service Control Manager (SCM).
* `Start-Service`: Start een gestopte service.
* `Stop-Service`: Stopt een actieve service (waarmee de status wordt gewist en de service bij herstart "schoon" begint).

**Parameters & Opties**

* `-Name <naam>`: Interne servicenaam.
* `-BinaryPathName "<pad>"`: Het pad naar het uitvoerbare `.exe`-bestand van de service.

<<< @/snippets/ps/services.ps1#service-lifecycle{powershell}

::: warning Let op
* Zelfs als je in PowerShell dubbele aanhalingstekens om `-BinaryPathName` zet, worden die aanhalingstekens **niet** opgeslagen in de `ImagePath`-waarde in het Windows-register (`HKLM\System\CurrentControlSet\Services\<Naam>`). Bevat het pad spaties, dan ontstaat er een **Unquoted Service Path**-kwetsbaarheid.
* Gebruik `Restart-Service -Name <naam>` om een service in één stap te herstarten, `Set-Service -Name <naam> -StartupType Disabled` om het opstarttype te wijzigen, en `Remove-Service -Name <naam>` (PowerShell 6+) of `sc.exe delete <naam>` om een service te verwijderen.
:::

### Get-ItemProperty (register) {#ps-get-itemproperty-register}

Leest registerwaarden. Controleer de `Run`-sleutels op onverwachte autostart-programma's (persistence).

<<< @/snippets/ps/os-management.ps1#registry{powershell}

### Get-WinEvent {#ps-get-winevent}

Leest event logs, ook uit een geëxporteerd `.evtx`-bestand.

| Parameter | Betekenis |
| :--- | :--- |
| `-LogName <naam>` | Logboek zoals `Security`, `System` of `Application`. |
| `-Path <bestand>` | Leest een `.evtx`-bestand. |
| `-MaxEvents <n>` | Beperkt het aantal events. |
| `-FilterHashtable @{...}` | Snelle filtering op `LogName`, `ProviderName`, `Id` en meer. |

<<< @/snippets/ps/os-management.ps1#eventlogs{powershell}

Het lab uit [Windows Event Logs](/detection/windows-event-logs) gebruikt geen cmdlets maar verbindt de Wazuh-agent met de server: hosts-bestand aanpassen, `ping` op naam en de agent herstarten met `net stop` en `net start`.

<<< @/snippets/ps/event-logs.ps1#wel-lab{powershell}

In [SIEM Search Expressions](/detection/siem-search-expressions) volgt daarna nog het IP-adres van de Windows-server, voor de RDP-login vanaf de Wazuh-server:

<<< @/snippets/ps/event-logs.ps1#siem-search-windows{powershell}

[SIEM Dashboards](/detection/siem-dashboards) gebruikt dezelfde voorbereiding: hosts-bestand en agent herstarten, zoals hierboven.

### EDR Basics {#ps-edr-lab}

Uitleg: [EDR Basics](/detection/edr-basics). De voorbereiding is dezelfde als hierboven (hosts-bestand en `ping wazuh`). Daarna volgen de configuratie van de Wazuh-agent, een herstart met [`Restart-Service`](#ps-new-service-start-service-stop-service) en een controle met [`Get-Service`](#ps-get-service).

<<< @/snippets/ps/edr-lab.ps1#edr-agent-config{powershell}

<<< @/snippets/ps/edr-lab.ps1#edr-agent-restart{powershell}

### Invoke-AtomicTest {#ps-invoke-atomictest}

Voert een atomic uit van Atomic Red Team: een script dat één ATT&CK-techniek nabootst, om te testen of je detecties afgaan. De cmdlet komt uit de module `Invoke-AtomicRedTeam`, die je eerst laadt met [`Import-Module`](#ps-import-module). Draai atomics alleen op een testsysteem.

| Parameter | Betekenis |
| :--- | :--- |
| `<techniek>` | Alle atomics van een (sub)techniek, zoals `T1548.002` |
| `<techniek>-<nummer>` | Eén atomic, zoals `T1548.002-3` |
| `-ShowDetailsBrief` | Kort overzicht van de atomics |
| `-ShowDetails` | Alle commando's, inclusief opruimcommando's |
| `-CheckPrereqs` | Controleert of aan de vereisten voldaan is |
| `-GetPrereqs` | Downloadt ontbrekende vereisten |

<<< @/snippets/ps/edr-lab.ps1#edr-atomic{powershell}

### Processen en verbindingen uitgebreid {#ps-process-extended}

| Parameter | Betekenis |
| :--- | :--- |
| `Get-Process -IncludeUserName` | Toont de eigenaar van elk proces, vereist een verhoogde sessie. |
| `Get-CimInstance Win32_Process` | Geeft `CommandLine` en `ParentProcessId`. Een onverwachte ouder is verdacht. |
| `Get-NetTCPConnection` + `Get-Process -Id` | Koppelt een verbinding aan het programma via `OwningProcess`. |

<<< @/snippets/ps/os-management.ps1#process-extended{powershell}

### Events filteren met FilterHashtable {#ps-events-filter}

`-FilterHashtable` filtert aan de bron en is veel sneller dan `Where-Object`.

| Parameter | Betekenis |
| :--- | :--- |
| `LogName` | Het logboek: `Security`, `System` of `Application`. |
| `Id` | Het Event ID. 4625 = mislukte aanmelding, 4624 = geslaagde aanmelding, 7045 = service geïnstalleerd. |
| `StartTime` | Beperkt tot een tijdvenster, bijvoorbeeld `(Get-Date).AddHours(-1)`. |

<<< @/snippets/ps/os-management.ps1#events-filter{powershell}

### Persistence-checks {#ps-persistence}

Plekken waar een aanvaller op Windows toegang behoudt.

| Parameter | Betekenis |
| :--- | :--- |
| `Get-ScheduledTask` | Geplande taken. Filter met `Where-Object State -ne 'Disabled'`. |
| `Get-LocalUser \| Where-Object Enabled` | Alleen ingeschakelde accounts. |
| `Get-Service \| Where-Object StartType -eq 'Automatic'` | Services die automatisch starten. |
| `RunOnce`-sleutel | Voert een programma eenmalig uit bij de volgende aanmelding. |
| `Get-ChildItem -Force` | Toont ook verborgen en systeembestanden. |

<<< @/snippets/ps/os-management.ps1#persistence{powershell}

## Security & toegang

### Get-Acl & Get-LocalGroupMember {#ps-get-acl-get-localgroupmember}

Toont NTFS-rechten en groepslidmaatschap.

<<< @/snippets/ps/access-control.ps1#acl{powershell}

### Microsoft Defender-cmdlets {#ps-defender}

Beheert scans, signatures, uitsluitingen en detecties.

| Parameter | Betekenis |
| :--- | :--- |
| `Start-MpScan -ScanType <type>` | `QuickScan`, `FullScan` of `CustomScan` (met `-ScanPath`). |
| `Update-MpSignature` | Werkt de virusdefinities bij. |
| `Get-MpComputerStatus` | Toont onder meer de status van real-time protection. |
| `Get-MpPreference` | Toont instellingen, zoals `ExclusionPath`. |
| `Remove-MpPreference -ExclusionPath <pad>` | Verwijdert een uitsluiting. |
| `Get-MpThreatDetection` | Toont de detectiegeschiedenis. |

<<< @/snippets/ps/defender.ps1#defender{powershell}

### Windows Server Backup {#ps-windows-server-backup}

Installeert de back-uprol en toont de status van herstelpunten.

<<< @/snippets/ps/access-control.ps1#backup{powershell}

Labverloop uit [Back-up & herstel](/security/data-backup-and-recovery-basics): `wbadmin.msc` opent de grafische console, `wbadmin` is de CLI-tool (zie [wbadmin](/scripting/cmd#cmd-wbadmin)).

<<< @/snippets/ps/access-control.ps1#backup-lab{powershell}

## Active Directory & Group Policy

### Install-WindowsFeature {#ps-install-windowsfeature}

Installeert de **Active Directory Domain Services (AD DS)** serverrol inclusief de bijbehorende grafische en PowerShell-beheertools op een Windows Server.

**Parameters & Opties**

* `-Name AD-Domain-Services`: De exacte rolnaam voor Active Directory Domain Services.
* `-IncludeManagementTools`: Installeert direct alle beheerconsoles (zoals *Active Directory Users and Computers* / `dsa.msc`) en de PowerShell `ActiveDirectory`-module.

<<< @/snippets/ps/windows-active-directory.ps1#ad-install-windowsfeature{powershell}

### Install-ADDSForest {#ps-install-addsforest}

Promoveert een Windows Server tot de eerste **Domain Controller (DC)** van een volledig nieuw Active Directory **Forest** en **Root Domain**, en installeert direct de geïntegreerde DNS-serverrol.

**Parameters & Opties**

* `-DomainName "<fqdn>"`: De DNS-naam van het nieuwe root-domein (bijv. `"company.example"`).
* `-CreateDnsDelegation:$false`: Slaat het aanmaken van een DNS-delegatie naar een bovenliggende DNS-zone over.
* `-DatabasePath "<pad>"`: Locatie van de AD-database (`NTDS.dit`, standaard `"C:\Windows\NTDS"`).
* `-LogPath "<pad>"`: Locatie van de AD-transactielogboeken (standaard `"C:\Windows\NTDS"`).
* `-SysvolPath "<pad>"`: Locatie van de `SYSVOL`-map voor Group Policy-objecten en logonscripts (standaard `"C:\Windows\SYSVOL"`).
* `-DomainMode "7"` & `-ForestMode "7"`: Stelt het *Domain Functional Level* en *Forest Functional Level* in (niveau `7` = Windows Server 2016).
* `-DomainNetbiosName "<naam>"`: De NetBIOS-naam van het domein (maximaal **15 tekens**, bijv. `"LEGIONOFDOOM"`).
* `-InstallDns:$true`: Installeert en configureert de DNS-serverrol op deze Domain Controller.
* `-NoRebootOnCompletion:$False`: Herstart de server automatisch zodra de promotie is voltooid.
* `-Force:$true`: Voert de promotie uit zonder interactieve bevestigingsprompts (vraagt alleen nog om het **DSRM**-wachtwoord).

<<< @/snippets/ps/windows-active-directory.ps1#ad-install-addsforest{powershell}

::: tip Tips & valkuilen
* Bewaar het **Directory Services Restore Mode (DSRM)**-wachtwoord veilig; dit is het lokale herstelwachtwoord waarmee een beheerder kan inloggen wanneer de Active Directory-database offline hersteld of gerepareerd moet worden.
* Een NetBIOS-domeinnaam mag **maximaal 15 tekens** lang zijn.
* **Modernere Domeinnaamgeving & Best Practices:** Gebruik in productieomgevingen bij voorkeur **geen `.local`**-top-level domain (dit conflicteert met mDNS/Bonjour op Linux en macOS). Gebruik in plaats daarvan een subdomein van een geregistreerd bedrijfsdomein, zoals `ad.bedrijf.nl` of `corp.bedrijf.be`. Voor het toevoegen van een extra Domain Controller aan een bestaand domein gebruik je `Install-ADDSDomainController`.
:::

### Get-ADDomain {#ps-get-addomain}

Toont de eigenschappen van het huidige Active Directory-domein, waaronder de **Distinguished Name (`DistinguishedName`)**, NetBIOS-naam, DNS-root en FSMO-rolhouders.

<<< @/snippets/ps/windows-active-directory.ps1#ad-get-addomain{powershell}

::: details Aanvullende Verificatie-cmdlets
Gebruik `Get-ADForest` om het volledige forest (inclusief alle vertrouwde domeinen en Global Catalogs) te inspecteren, en `Get-ADDomainController -Filter *` om alle Domain Controllers op te vragen.

:::

### New-ADOrganizationalUnit & Get-ADOrganizationalUnit {#ps-new-adorganizationalunit-get-adorganizat}

* `New-ADOrganizationalUnit`: Maakt een nieuwe **Organizational Unit (OU)** aan binnen een opgegeven domein- of ouderpad.
* `Get-ADOrganizationalUnit`: Zoekt en toont bestaande Organizational Units op basis van een filter.

**Parameters & Opties**

* `-Name "<naam>"`: De naam van de nieuwe OU (spaties zijn toegestaan, bijv. `"Staff"`).
* `-Path "<DN>"`: De *Distinguished Name* van de bovenliggende container of OU (bijv. `"DC=company,DC=example"`).
* `-Filter ' Name -like "*" '`: Filterexpressie die alle OU's ophaalt.

<<< @/snippets/ps/windows-active-directory.ps1#ad-new-adorganizationalunit-get-adorganizat{powershell}

### New-ADUser & Get-ADUser {#ps-new-aduser-get-aduser}

* `New-ADUser`: Maakt een nieuw Active Directory-gebruikersaccount aan binnen een specifieke OU en activeert dit direct.
* `Get-ADUser`: Zoekt en inspecteert AD-gebruikersaccounts op basis van een filter of naam.

**Parameters & Opties**

* `-Name "<volledige naam>"`: De weergave-/objectnaam in AD (bijv. `"Alice Example"`).
* `-DisplayName "<naam>"`, `-GivenName "<voornaam>"`, `-Surname "<achternaam>"`: Persoonsgegevens voor het gebruikersobject.
* `-SamAccountName "<logon>"`: De klassieke pre-Windows 2000 logon name (bijv. `"alice.example"`).
* `-UserPrincipalName "<upn>"`: De moderne logon name in e-mailformaat (`alice.example@company.example`).
* `-Path "<OU_DN>"`: De exacte locatie (OU) waarin het account wordt geplaatst (bijv. `"OU=Staff,DC=company,DC=example"`).
* `-AccountPassword (Read-Host -AsSecureString "Input Password")`: Vraagt veilig en gemaskeerd naar het wachtwoord.
* `-Enabled:$true`: Activeert het account direct (zonder deze vlag maakt `New-ADUser` standaard een uitgeschakeld account aan).

<<< @/snippets/ps/windows-active-directory.ps1#ad-new-aduser-get-aduser{powershell}

::: warning SOC-triage & Extra User-cmdlets
* `Get-ADUser -Identity alice.example -Properties *`: Toont alle attributen van een gebruiker (waaronder `LastLogonDate`, `PasswordLastSet`, `MemberOf` en `LockedOut`).
* `Unlock-ADAccount -Identity alice.example` & `Disable-ADAccount -Identity alice.example`: Account ontgrendelen of bij een incident direct blokkeren.
:::

### New-ADGroup, Get-ADGroup, Add-ADGroupMember & Get-ADGroupMember {#ps-new-adgroup-get-adgroup-add-adgroupmembe}

* `New-ADGroup`: Maakt een nieuwe Active Directory-groep aan (Security of Distribution, met scope Global, DomainLocal of Universal).
* `Get-ADGroup`: Zoekt groepen op in Active Directory.
* `Add-ADGroupMember`: Voegt één of meer gebruikers of groepen toe als lid van een AD-groep.
* `Get-ADGroupMember`: Toont alle huidige leden van een opgegeven AD-groep.

**Parameters & Opties**

* `-GroupCategory Security` (of `Distribution`): Bepaalt of de groep gebruikt wordt voor toegangsrechten (`Security`) of e-maillijsten (`Distribution`).
* `-GroupScope Global` (of `DomainLocal` / `Universal`): Bepaalt het bereik van de groep binnen het domein of forest.
* `-Identity "<groepsnaam>"`: De naam of DN van de doelgroep.
* `-Members <account>`: Eén of meer gebruikers-/groepsnamen (kommagescheiden).

<<< @/snippets/ps/windows-active-directory.ps1#ad-new-adgroup-get-adgroup-add-adgroupmembe{powershell}

::: details Linux- en Cloud-equivalenten
* **Cloud (Microsoft Entra ID / Azure AD):** Het cloud-equivalent van on-premises Active Directory is **Microsoft Entra ID**, beheerd via PowerShell met de `Microsoft.Graph`-module (`New-MgUser`, `New-MgGroup`, `New-MgGroupMember`).
* **Linux (Debian/Ubuntu & Arch):** Lokale groepen en gebruikers beheer je met `groupadd`, `usermod -aG <groep> <gebruiker>` en `getent group <groep>`. Voor centrale domeinauthenticatie op Linux worden **FreeIPA** of **Samba Active Directory DC** gebruikt.
:::

### Domeinscript importeren en OU-hiërarchie opbouwen {#ps-domeinscript-importeren-en-ou-hi-rarchie}

* `Import-Module .\Install-AD.ps1`: Laadt een lokaal PowerShell-script of -module in de huidige sessie (zoals het hulpscript met `Invoke-ADInstaller -DomainName company.example`).
* `New-ADOrganizationalUnit`: Maakt een hiërarchie van Organizational Units (OU's) aan waarop domein-GPO's gekoppeld kunnen worden (bijv. `Company` en een geneste sub-OU `Engineering`).
* `Add-ADGroupMember` & `Get-ADGroupMember`: Voegt een gebruiker toe aan `"Domain Admins"` en controleert het groepslidmaatschap (vereist na aanpassing een *Sign out* en opnieuw inloggen voordat het nieuwe Kerberos-toegangstoken actief wordt).

<<< @/snippets/ps/windows-group-policy.ps1#gpo-import-module-new-adorganizationalunit-a{powershell}

Het volledige lab uit [Group Policy](/windows/group-policy-basics) in volgorde, inclusief het importeren van het hulpscript en het testen met `regedit` en `control`:

<<< @/snippets/ps/windows-group-policy.ps1#gpo-lab-local{powershell}

<<< @/snippets/ps/windows-group-policy.ps1#gpo-lab-domain{powershell}

### Group Policy-cmdlets {#ps-group-policy-cmdlets}

Native alternatieven voor `gpupdate` en `gpresult`. De CMD-varianten staan onder [Group Policy & Active Directory](/scripting/cmd#cmd-gpupdate).

<<< @/snippets/ps/ad.ps1#gpo-cmdlets{powershell}

## Netwerk & cryptografie

### Netwerkcmdlets {#ps-netwerkcmdlets}

Vervangen `ipconfig`, `netstat`, `arp`, `route`, `nslookup` en `telnet`.

| Parameter | Betekenis |
| :--- | :--- |
| `Get-NetAdapter` | Netwerkadapters en hun status. |
| `Get-NetIPAddress -AddressFamily IPv4` | IP-adressen. |
| `Get-NetRoute` | Routeringstabel. |
| `Get-NetNeighbor` | ARP-cache. |
| `Get-NetTCPConnection -State <status>` | Verbindingen, bijvoorbeeld `Established` of `Listen`. |
| `Test-NetConnection -ComputerName <host> -Port <poort>` | Test een TCP-poort. Met `-TraceRoute` ook de route. |
| `Resolve-DnsName <naam> -Type <type>` | Vraagt DNS-records op. |
| `Clear-DnsClientCache` | Leegt de DNS-cache van de client. |
| `New-NetFirewallRule` | Maakt een firewallregel (`-Direction`, `-LocalPort`, `-Protocol`, `-Action`). |
| `Get-VpnConnection` / `Get-NetIPsecMainModeSA` | Toont VPN-verbindingen en IPsec Security Associations. |
| `Get-NetFirewallProfile` | Toont per profiel (Domain, Private, Public) of de firewall aanstaat. |
| `Set-NetFirewallProfile -Profile <profielen> -Enabled False` | Schakelt de Windows Defender Firewall uit voor de opgegeven profielen. Alleen in een lab. |

<<< @/snippets/ps/network.ps1#network{powershell}

<<< @/snippets/ps/network.ps1#connections{powershell}

::: danger Firewall uitschakelen
`Set-NetFirewallProfile -Enabled False` haalt de hostfirewall weg. Een aanvaller doet hetzelfde om zich te verbergen; in de praktijk is dit een indicator, geen beheertaak. Controleer met `Get-NetFirewallProfile` of een profiel op `False` staat.
:::

<<< @/snippets/ps/network.ps1#firewall-profile{powershell}

### SSH (OpenSSH) {#ps-ssh}

De OpenSSH-client zit in Windows (Instellingen, Optionele onderdelen). Uitleg: [SSH-sleutels & bestanden](/linux/ssh-keys).

| Commando | Betekenis |
| :--- | :--- |
| `Get-Command ssh, ssh-keygen, scp` | Controleert of de client aanwezig is. |
| `ssh-keygen -t ed25519 -f "$HOME\.ssh\<naam>" -C <commentaar>` | Maakt een sleutelpaar. |
| `Get-Content <naam>.pub \| ssh <gebruiker>@<host> "<commando>"` | Zet de public key op de server (Windows heeft geen `ssh-copy-id`). |
| `Get-Service ssh-agent \| Set-Service -StartupType Automatic` | Laat de agent automatisch starten (als administrator). |
| `Start-Service ssh-agent` | Start de agent. |
| `ssh-add "$HOME\.ssh\<naam>"` / `ssh-add -l` | Laadt een sleutel in de agent, of toont wat er geladen is. |
| `ssh-keygen -R <host>` / `ssh-keygen -F <host>` | Wist of zoekt een host key in `known_hosts`. |
| `icacls <bestand> /inheritance:r` | Verwijdert overgeërfde rechten van een private key. |
| `icacls <bestand> /grant:r "<gebruiker>:(R)"` | Geeft alleen jezelf leesrechten. |

::: code-group

<<< @/snippets/ps/ssh.ps1#ps-ssh-check{powershell} [Controle]

<<< @/snippets/ps/ssh.ps1#ps-ssh-keygen{powershell} [Sleutel maken]

<<< @/snippets/ps/ssh.ps1#ps-ssh-copy{powershell} [Op de server zetten]

<<< @/snippets/ps/ssh.ps1#ps-ssh-agent{powershell} [Agent]

<<< @/snippets/ps/ssh.ps1#ps-ssh-config{powershell} [Config]

<<< @/snippets/ps/ssh.ps1#ps-ssh-hostkey{powershell} [Host key]

<<< @/snippets/ps/ssh.ps1#ps-ssh-perms{powershell} [Rechten]

:::

### Versleutelen & Base64 {#ps-versleutelen-base64}

`Protect-CmsMessage` versleutelt met een certificaat. Voor Base64 gebruik je .NET-methoden.

<<< @/snippets/ps/network.ps1#crypto{powershell}

## Netwerkdiagnose

::: info Windows-tegenhangers
De commando's uit de [Linux-netwerkdiagnose](/scripting/bash#sh-l2) hebben op Windows een vaste tegenhanger. Dit zijn eigen toevoegingen aan de kennisbank, niet gemeten.
:::

### IP-configuratie, buurtabel & routes {#ps-l2}

| Parameter | Betekenis |
| :--- | :--- |
| `Get-NetIPConfiguration` | Adres, gateway en DNS per interface. Tegenhanger van `ip -br a`. |
| `Get-NetNeighbor -AddressFamily IPv4` | ARP- en buurtabel met toestand. Tegenhanger van `ip neigh`. |
| `Get-NetRoute -AddressFamily IPv4` | Routeringstabel. Tegenhanger van `ip route`. |
| `Get-NetIPInterface` | Interface-eigenschappen, waaronder `NlMtu`. |
| `Get-NetAdapterStatistics` | Tellers per adapter: verzonden en ontvangen bytes en pakketten, en fouten en drops. Tegenhanger van `ip -s link`. |
| `Get-NetTCPConnection -State Listen` | Luisterende TCP-poorten. Tegenhanger van `ss -tlnp`. |
| `Test-NetConnection <host> -Port <p> -TraceRoute` | Test een poort en toont de route. |

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-l2{powershell}

### DNS-onderzoek {#ps-dns}

| Parameter | Betekenis |
| :--- | :--- |
| `Resolve-DnsName <naam> -Type <type> -Server <ip>` | Tegenhanger van `dig @<server> <naam> <type>`. |
| `-DnsOnly` | Alleen een DNS-vraag, het hosts-bestand en de cache tellen niet mee. |
| `Get-DnsClientCache` / `Clear-DnsClientCache` | De DNS-cache van de client bekijken of leegmaken. |

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-dns{powershell}

### DHCP-gegevens {#ps-dhcp}

| Parameter | Betekenis |
| :--- | :--- |
| `Get-CimInstance Win32_NetworkAdapterConfiguration` | Per adapter de DHCP-server en het begin en einde van de lease. |
| `Get-WinEvent -LogName 'Microsoft-Windows-Dhcp-Client/Admin'` | De gebeurtenissen van de DHCP-client. |
| `Get-DhcpServerv4Lease -ScopeId <netwerk>` | Op een Windows-DHCP-server: wie heeft welk adres. |

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-dhcp{powershell}

### MTU testen {#ps-mtu}

| Parameter | Betekenis |
| :--- | :--- |
| `ping -f -l <bytes>` | `-f` verbiedt knippen, `-l` is de datagrootte. Datagrootte plus 28 is de grootte op de lijn. |

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-mtu{powershell}

### Pakketten vangen met pktmon {#ps-capture}

| Parameter | Betekenis |
| :--- | :--- |
| `pktmon filter add -p <poort>` | Filtert op een poort. |
| `pktmon start --capture` / `pktmon stop` | Start en stopt de capture. |
| `pktmon etl2pcap <bestand>` | Zet het resultaat om naar pcap voor Wireshark. |

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-capture{powershell}

## Patchbeheer & basisoefeningen

### PSWindowsUpdate {#ps-pswindowsupdate}

Updatebeheer vanaf de command line.

| Parameter | Betekenis |
| :--- | :--- |
| `Install-Module -Name PSWindowsUpdate -Force` | Installeert de module (vraagt eenmalig om de NuGet-provider). |
| `Get-WindowsUpdate` | Toont beschikbare updates. |
| `Get-WindowsUpdate -IsInstalled` | Toont geïnstalleerde updates. |
| `-AcceptAll -Install -AutoReboot` | Installeert alle updates zonder interactie en herstart zo nodig. |
| `-KBArticleID <KB>` | Beperkt de actie tot één update. |
| `-Hide` | Verbergt een update zodat die niet meer wordt aangeboden. |
| `Show-WindowsUpdate -KBArticleID <KB>` | Maakt een verborgen update weer zichtbaar, gelijk aan `-Hide:$false`. |

| Status | Betekenis |
| :--- | :--- |
| `D` | Downloaded |
| `I` | Installed |
| `M` | Mandatory |
| `H` | Hidden |
| `U` | Uninstallable: kan verwijderd worden |
| `B` | Beta |

::: warning Verbergen ongedaan maken
De cursus wist de verborgen lijst door `$HideList = ""` te zetten en opnieuw `-Hide` te draaien, en noemt `Show-WindowsUpdate` als controle. Een lege lijst verbergt niets en maakt ook niets zichtbaar. Gebruik `Show-WindowsUpdate` of `-Hide:$false` met het KB-nummer.
:::

<<< @/snippets/ps/patching.ps1#windows-update{powershell}

### Basisoefeningen {#ps-basisoefeningen}

Variabelen, objecten, bestanden, systeeminformatie, accounts en logs.

<<< @/snippets/ps/basics.ps1#basics-variables{powershell}
<<< @/snippets/ps/basics.ps1#basics-discovery{powershell}
<<< @/snippets/ps/basics.ps1#basics-files{powershell}
<<< @/snippets/ps/basics.ps1#basics-system-info{powershell}
<<< @/snippets/ps/basics.ps1#basics-accounts{powershell}
<<< @/snippets/ps/basics.ps1#basics-logs{powershell}

::: info Get-EventLog is verouderd
`Get-EventLog` gebruikt een verouderde Win32 API en werkt alleen op de klassieke logs (Application, System, Security). Microsoft raadt [Get-WinEvent](#ps-get-winevent) aan.
:::

| Cmdlet of parameter | Betekenis |
| :--- | :--- |
| `Get-Alias -Definition <cmdlet>` | Toont de aliassen van een cmdlet. |
| `Sort-Object <eigenschap>` | Sorteert, bijvoorbeeld op `LastWriteTime`. |
| `Where-Object <eigenschap> -EQ <waarde>` | Filtert objecten (alias `Where`). |
| `.Item(<n>)` of `[<n>]` | Element *n* van een array, vanaf 0. |
| `Test-Path <pad>` | `True` als het pad bestaat. |
| `-ComputerName <computer>` | Voert een cmdlet uit op een ander systeem, als de cmdlet dat ondersteunt. |
| `Invoke-Command -ComputerName <computer> -ScriptBlock {...}` | Voert een scriptblok uit op een ander systeem. |
| `Test-Connection -ComputerName <host> -Quiet` | Ping met als uitvoer alleen `True` of `False`. |
| `Get-LocalGroupMember <groep>` | Leden van een lokale groep. |

<<< @/snippets/ps/basics.ps1#basics-pipeline{powershell}
<<< @/snippets/ps/basics.ps1#basics-aliases{powershell}
<<< @/snippets/ps/basics.ps1#basics-navigation{powershell}
<<< @/snippets/ps/basics.ps1#basics-arrays{powershell}
<<< @/snippets/ps/basics.ps1#basics-remote{powershell}

### Scripts: ping en accountaudit {#ps-scripts}

Een lus (`Foreach`) met een voorwaarde (`If`/`Else`), en een audit van ingeschakelde gebruikers en groepsleden. Uitleg: [PowerShell Basics](/scripting/powershell-basics#scripts).

<<< @/snippets/ps/basics.ps1#script-ping{powershell}

<<< @/snippets/ps/basics.ps1#script-account-audit{powershell}
