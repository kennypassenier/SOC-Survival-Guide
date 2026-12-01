# Een systeem patchen <Badge type="info" text="Gids" />

Updates installeren op Windows, Debian of Ubuntu (apt) en in een Docker-container, altijd in dezelfde volgorde: kijken, testen, uitzonderingen vastleggen, installeren en controleren.

## Overview

| Stap | Windows | Linux (apt) | Docker |
| :--- | :--- | :--- | :--- |
| [1. Inventaris](#stap-inventaris) | `Get-WindowsUpdate -IsInstalled` | `apt list --upgradable` | `docker inspect` |
| [2. Simuleren](#stap-simuleren) | | `apt -s upgrade` | |
| [3. Uitzonderingen](#stap-uitzonderingen) | `Get-WindowsUpdate -Hide` | `apt-mark hold` | |
| [4. Installeren](#stap-installeren) | `Get-WindowsUpdate -Install` | `apt upgrade` | `docker pull`, `docker run` |
| [5. Controleren](#stap-controleren) | `Get-WindowsUpdate -IsInstalled` | `apt list --upgradable` | `docker inspect` |

## Steps

### 1. Inventaris {#stap-inventaris}

Wat staat er al, en wat is er beschikbaar?

::: code-group

<<< @/snippets/ps/patching.ps1#wu-installed{powershell} [Windows]

<<< @/snippets/bash/patching.sh#apt-list{bash} [Linux]

<<< @/snippets/bash/patching.sh#docker-version{bash} [Docker]

:::

### 2. Simuleren {#stap-simuleren}

Op Linux toont een simulatie wat er zou veranderen, zonder iets te wijzigen. Bewaar het resultaat: zo kun je achteraf nagaan wat er veranderde.

<<< @/snippets/bash/patching.sh#apt-simulate{bash}

### 3. Uitzonderingen {#stap-uitzonderingen}

Moet een update of pakket voorlopig wachten, bijvoorbeeld omdat een applicatie er nog niet mee werkt? Leg dat vast voor je installeert.

::: code-group

<<< @/snippets/ps/patching.ps1#wu-hide{powershell} [Windows]

<<< @/snippets/bash/patching.sh#apt-hold{bash} [Linux]

:::

Noteer waarom je iets tegenhoudt, en haal de uitzondering weg zodra het kan. `apt-mark showhold` toont wat er nog vastgehouden wordt. Een verborgen Windows-update maak je zo weer zichtbaar:

<<< @/snippets/ps/patching.ps1#wu-unhide{powershell}

### 4. Installeren {#stap-installeren}

::: code-group

<<< @/snippets/ps/patching.ps1#wu-install{powershell} [Windows]

<<< @/snippets/bash/patching.sh#apt-upgrade{bash} [Linux]

<<< @/snippets/bash/patching.sh#docker-replace{bash} [Docker]

:::

::: warning Herstart
`-AutoReboot` herstart Windows zonder te vragen als een update dat vraagt. Plan dat op een systeem dat in gebruik is.
:::

::: danger Docker: data
`docker rm` verwijdert de container. De data blijft alleen bewaard als die in een gekoppelde map staat (`-v`), zoals `/var/lib/mysql` in het voorbeeld. Controleer dat voor je de oude container verwijdert.
:::

### 5. Controleren {#stap-controleren}

Is alles geïnstalleerd en draait de dienst weer?

::: code-group

<<< @/snippets/ps/patching.ps1#wu-list-installed{powershell} [Windows]

<<< @/snippets/bash/patching.sh#apt-list{bash} [Linux]

<<< @/snippets/bash/patching.sh#docker-version{bash} [Docker]

:::

Op Linux hoort `apt list --upgradable` nu leeg te zijn, op de pakketten na die je bewust vasthoudt. Bij Docker toont `docker inspect` de nieuwe versie. Draait de nieuwe container, ruim dan het oude image op:

<<< @/snippets/bash/patching.sh#docker-cleanup{bash}

## Checklist

- [ ] Geïnstalleerde en beschikbare updates bekeken
- [ ] Upgrade gesimuleerd en het resultaat bewaard (Linux)
- [ ] Uitzonderingen vastgelegd, met reden
- [ ] Herstart gepland
- [ ] Data van containers op een gekoppelde map gecontroleerd
- [ ] Updates geïnstalleerd
- [ ] Versies en diensten na de update gecontroleerd

## Related

- De parameters staan bij [apt & Docker](/scripting/bash#sh-apt) en [PSWindowsUpdate](/scripting/powershell#ps-pswindowsupdate).
- [Windows Services](/windows/windows-services): `wuauserv` is de Windows Update-service.
- [Patching](/security/patching-basics) voor change control en patch management, en [Vulnerability Scanning](/security/vulnerability-scanning-basics) om te bepalen wat eerst moet.
