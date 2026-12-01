---
outline: [2, 3]
---

# Patching

Patchen herstelt fouten in software. De procedure stap voor stap staat in de gids [Een systeem patchen](/guides/patching); deze pagina geeft de commando's en het waarom.

## Quick reference

| Taak | Windows (PSWindowsUpdate) | Linux (apt) | Docker |
| :--- | :--- | :--- | :--- |
| Geïnstalleerd | `Get-WindowsUpdate -IsInstalled` | | `docker ps`, `docker inspect <naam>` |
| Beschikbaar | `Get-WindowsUpdate` | `sudo apt update`, `apt list --upgradable` | `docker pull <image>` |
| Testen | | `sudo apt -s upgrade` | |
| Alles installeren | `Get-WindowsUpdate -AcceptAll -Install -AutoReboot` | `sudo apt update && sudo apt upgrade` | Container vervangen |
| Eén update | `Get-WindowsUpdate -Install -KBArticleID <KB>` | `sudo apt install --only-upgrade <pakket>` | |
| Tegenhouden | `Get-WindowsUpdate -KBArticleID <KB> -Hide` | `sudo apt-mark hold <pakket>` | |
| Opruimen | | | `docker rmi <image>:<versie>` |
| Vrijgeven | `Show-WindowsUpdate -KBArticleID <KB>` | `sudo apt-mark unhold <pakket>` | |

Parameters: [PSWindowsUpdate](/scripting/powershell#ps-pswindowsupdate) en [apt & Docker](/scripting/bash#sh-apt).

## Commands

### Windows {#windows}

::: code-group

<<< @/snippets/ps/patching.ps1#wu-installed{powershell} [Inventaris]

<<< @/snippets/ps/patching.ps1#wu-list-available{powershell} [Beschikbaar]

<<< @/snippets/ps/patching.ps1#wu-install{powershell} [Installeren]

<<< @/snippets/ps/patching.ps1#wu-hide{powershell} [Verbergen]

<<< @/snippets/ps/patching.ps1#wu-unhide{powershell} [Zichtbaar maken]

:::

| Status | Betekenis |
| :--- | :--- |
| `D` / `I` | Downloaded, Installed |
| `H` | Hidden: wordt niet meer aangeboden |
| `U` | Uninstallable: kan verwijderd worden |
| `M` / `B` | Mandatory, Beta |

Elke update heeft een KB-nummer (*Knowledge Base*), dat verwijst naar het artikel van Microsoft over die update.

### Linux (apt) {#linux}

::: code-group

<<< @/snippets/bash/patching.sh#apt-list{bash} [Inventaris]

<<< @/snippets/bash/patching.sh#apt-simulate{bash} [Simuleren]

<<< @/snippets/bash/patching.sh#apt-upgrade{bash} [Installeren]

<<< @/snippets/bash/patching.sh#apt-hold{bash} [Tegenhouden]

:::

### Docker {#docker}

Een container patch je niet ter plekke: je haalt een nieuw image op en start de container opnieuw, met de data op een gekoppelde map (`-v`).

::: code-group

<<< @/snippets/bash/patching.sh#docker-version{bash} [Versie]

<<< @/snippets/bash/patching.sh#docker-replace{bash} [Vervangen]

<<< @/snippets/bash/patching.sh#docker-cleanup{bash} [Opruimen]

:::

::: danger Data in containers
`docker rm` verwijdert de container. Alleen data in een gekoppelde map (`-v`) blijft bewaard. Controleer dat voor je de oude container weghaalt.
:::

## SOC use

- Een kwetsbaarheid uit een scan wordt meestal opgelost met een patch. Het rapport ordent op ernst, zodat de belangrijkste patches eerst gaan, zie [Vulnerability Scanning](/security/vulnerability-scanning-basics).
- Een besturingssysteem dat *end of life* is, krijgt geen patches meer. Dat is zelf een bevinding.
- Een update kan ook iets binnenbrengen: de backdoor in vsftpd 2.3.4 zat in de officiële broncode. Patch via betrouwbare bronnen en volg de change control.
- Na een incident: controleer of het misbruikte lek gepatcht is op alle systemen, niet alleen op het getroffen systeem.
- Een update die plots verborgen of tegengehouden wordt zonder ticket is het navragen waard.

## Concepts

### Patchen in de SDLC

Patchen hoort bij de onderhoudsfase van de Software Development Life Cycle. Software is nooit af, alleen uitgebracht: fouten zijn onvermijdelijk en het proces herhaalt zich. De Secure SDLC en DevSecOps bouwen beveiligingstesten in de vroege fasen (ontdekking, ontwerp, ontwikkeling) in, zodat er minder kwetsbaarheden in de uitgebrachte versie zitten.

### Change control {#change-control}

Microsoft brengt maandelijkse updates uit op de tweede dinsdag van de maand: *Patch Tuesday*. Thuis installeert Windows ze vanzelf. Op servers kan een patch meer kapot maken dan hij herstelt, dus rol je ze gecontroleerd uit.

Deze volgorde houdt een slechte patch tegen voor hij het hele bedrijf raakt.

```mermaid
flowchart LR
    A["Patch uitgebracht"] --> B["Testen in staging"]
    B --> C["Beperkte groep servers"]
    C --> D{"Problemen?"}
    D -- nee --> E["Uitrol naar alle systemen"]
    D -- ja --> F["Tegenhouden: Hide of apt-mark hold"]
```

### Patch management {#patch-management}

Patch management is het bijhouden van welke patches geïnstalleerd en nog nodig zijn. Voor een klein netwerk volstaan PowerShell en een spreadsheet. Grotere omgevingen gebruiken een oplossing die Windows en Linux beheert:

| Oplossing | Soort |
| :--- | :--- |
| **WSUS** | Windows Server Update Services: rol op een Windows Server |
| **Automox** | Cloud met agents |
| **ManageEngine** | Eigen patchserver in het netwerk |
| **Antivirus (bijvoorbeeld ESET)** | Meldt verouderde besturingssystemen |

Patch management werkt het best samen met vulnerability management: de scanner zegt wat kwetsbaar is, het patchproces lost het op.

## Related

- [Een systeem patchen](/guides/patching): de procedure in vijf stappen.
- [Vulnerability Scanning](/security/vulnerability-scanning-basics) en [OpenVAS](/tools/openvas-basics): bepalen wat eerst moet.
- [Windows Services](/windows/windows-services): `wuauserv` is de Windows Update-service.

## References

* **Interne referenties:** [Een systeem patchen](/guides/patching), [PSWindowsUpdate](/scripting/powershell#ps-pswindowsupdate), [apt & Docker](/scripting/bash#sh-apt)
* **Officiële documentatie:** [apt-mark(8)](https://manpages.ubuntu.com/manpages/noble/man8/apt-mark.8.html), [docker container run](https://docs.docker.com/reference/cli/docker/container/run/), [PSWindowsUpdate (PowerShell Gallery)](https://www.powershellgallery.com/packages/PSWindowsUpdate)

*[SDLC]: Software Development Life Cycle: de fasen van ontwerp tot onderhoud van software
*[WSUS]: Windows Server Update Services: verdeelt Microsoft-updates vanaf een eigen server
