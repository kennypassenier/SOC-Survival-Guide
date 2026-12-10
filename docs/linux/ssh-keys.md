---
outline: [2, 3]
---

# SSH-sleutels & bestanden <Badge type="info" text="Linux" /> <Badge type="tip" text="Windows & macOS" />

Inloggen met een sleutelpaar in plaats van een wachtwoord, en welk bestand op de client en op de server waarvoor dient. Wat tussen vierkante haken staat is een placeholder die je zelf invult: `[username]` is je gebruikersnaam op de server, `[hostname]` de naam van de server en `[host-alias]` de korte naam die je zelf kiest. `@@net1@@.10` is een voorbeeldadres uit het voorbeeldnetwerk `@@net1@@.0/24`. `id_ed25519` is de standaardnaam die ssh-keygen kiest voor een Ed25519-sleutel; gebruik je een sleutel per server, noem hem dan `id_ed25519_[server-name]`.

## Quick reference

### Op je eigen computer (de client)

| Bestand of map | Windows | Linux & macOS | Waarvoor | Wanneer aanpassen |
| :--- | :--- | :--- | :--- | :--- |
| Map `.ssh` | `%USERPROFILE%\.ssh` | `~/.ssh` | Alles van SSH voor jouw account | Aanmaken als hij ontbreekt |
| Private key | `.ssh\id_ed25519` | `~/.ssh/id_ed25519` | Bewijst wie jij bent. Verlaat je computer nooit | Alleen vervangen als hij lekt of weg is |
| Public key | `.ssh\id_ed25519.pub` | `~/.ssh/id_ed25519.pub` | Het slot dat je op de server zet. Mag je delen | Nooit bewerken; maak een nieuw paar |
| `config` | `.ssh\config` | `~/.ssh/config` | Korte namen met vaste gebruiker, adres en sleutel | Bij elke nieuwe server of een nieuw IP |
| `known_hosts` | `.ssh\known_hosts` | `~/.ssh/known_hosts` | Onthoudt de host key van elke server die je bezocht | Een regel wissen als een server opnieuw is opgezet |
| ssh-agent | Dienst *OpenSSH Authentication Agent* | Proces in je sessie | Houdt je ontgrendelde sleutel in het geheugen | Op Windows eenmalig automatisch laten starten |
| Programma's | `C:\Windows\System32\OpenSSH\` | `/usr/bin/ssh` | `ssh`, `ssh-keygen`, `ssh-add`, `scp` | Op Windows aanzetten via *Optionele onderdelen* |

### Op de server

| Bestand of map | Pad | Waarvoor | Wanneer aanpassen |
| :--- | :--- | :--- | :--- |
| `authorized_keys` | `~/.ssh/authorized_keys` | De public keys die mogen inloggen, één per regel | Toegang geven (regel toevoegen) of intrekken (regel wissen) |
| Host keys | `/etc/ssh/ssh_host_ed25519_key` en `.pub`, plus `ecdsa` en `rsa` | De identiteit van de server | Niet aanpassen. Ze ontstaan bij installatie, en een nieuwe installatie geeft nieuwe keys |
| `sshd_config` | `/etc/ssh/sshd_config` en `/etc/ssh/sshd_config.d/*.conf` | Instellingen van de SSH-server | Om te verstrengen (bijvoorbeeld wachtwoordlogin uit) of voor een andere poort |
| Dienst | `ssh` (systemd; op sommige distributies `sshd`) | De SSH-server zelf | Herstarten na een wijziging in `sshd_config` |
| Log | `/var/log/auth.log` of `journalctl -u ssh` | Wie wanneer inlogde of faalde | Alleen lezen |

### Rechten

ssh weigert sleutels en bestanden die anderen kunnen lezen of schrijven.

| Wat | Linux & macOS | Windows |
| :--- | :--- | :--- |
| Map `.ssh` | `700` | Alleen jouw account |
| Private key, `config`, `authorized_keys` | `600` | `icacls` zonder overerving, alleen lezen voor jezelf |
| Public key | `644` is goed | Geen bijzondere eis |
| Thuismap van de server | Niet beschrijfbaar voor groep of anderen | n.v.t. |

## Concepts

### Twee soorten sleutels

Dit wordt vaak door elkaar gehaald. Er zijn twee aparte vragen, elk met een eigen sleutel en een eigen bestand.

| Vraag | Wie bewijst het | Sleutel | Waar bewaard |
| :--- | :--- | :--- | :--- |
| Ben jij wie je zegt dat je bent? | De client, aan de server | Jouw sleutelpaar (user key) | Public key in `authorized_keys` op de server |
| Is dit de server die ik bedoel? | De server, aan de client | De host key van de server | Fingerprint in `known_hosts` op de client |

De waarschuwing `REMOTE HOST IDENTIFICATION HAS CHANGED` gaat dus over de **host key** en niet over jouw sleutel. Zie [SSH-login lukt niet](/guides/ssh-login-fails).

### Hoe inloggen met een sleutel werkt

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: Verbinding op poort 22
    S-->>C: Host key van de server
    Note over C: Staat die in known_hosts?<br/>Zo niet: vragen. Anders: vergelijken
    C->>S: Ik wil inloggen als [username], met deze public key
    Note over S: Staat die public key in authorized_keys?
    S-->>C: Uitdaging die alleen de private key kan ondertekenen
    C->>S: Handtekening met de private key
    S-->>C: Ingelogd, zonder wachtwoord
```

De private key gaat nooit over het netwerk. De server controleert alleen de handtekening met de public key. Daarom gaat alleen de `.pub`-file naar de server; zie [Asymmetrische cryptografie](/security/asymmetric-cryptography) voor het principe.

### Passphrase en agent

De **passphrase** versleutelt de private key op je schijf: wie het bestand steelt, heeft er nog niets aan. De **agent** onthoudt de ontgrendelde sleutel voor je sessie, zodat je de passphrase niet bij elke verbinding intypt.

### De `config`

Een blok `Host` geeft een server een korte naam. De naam hoeft niet te bestaan: ssh leest `HostName` voor het echte adres.

```txt :no-line-numbers
Host [host-alias]
    HostName @@net1@@.10
    User [username]
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
    AddKeysToAgent yes
```

| Regel | Betekenis |
| :--- | :--- |
| `Host` | De korte naam die je zelf typt: `ssh [host-alias]` |
| `HostName` | Het echte IP-adres of de DNS-naam |
| `User` | Met welke gebruiker je inlogt |
| `IdentityFile` | Welke private key bij deze server hoort |
| `IdentitiesOnly yes` | Alleen deze sleutel proberen, niet alles uit de agent |
| `AddKeysToAgent yes` | De sleutel bij het eerste gebruik in de agent laden |
| `UseKeychain yes` | **Alleen macOS.** Op Linux of Windows geeft dit *Bad configuration option: usekeychain* |

Het IP van de server veranderd? Pas alleen `HostName` aan. Je commando's blijven gelijk.

::: warning Windows en Kladblok
Maakt Kladblok het bestand `config.txt`, dan leest ssh het niet. Controleer met `Get-ChildItem "$HOME\.ssh\config*"` en hernoem zo nodig met `Rename-Item "$HOME\.ssh\config.txt" config`.
:::

## Scenarios

### 1. Een sleutelpaar maken en op de server zetten

1. **Maak het paar** op je eigen computer.
2. **Zet de public key op de server**, in `~/.ssh/authorized_keys`.
3. **Test** met de sleutel; er hoort geen wachtwoord meer gevraagd te worden, alleen je passphrase.
4. **Zet de naam in je `config`** (zie hierboven).

::: code-group

<<< @/snippets/bash/ssh.sh#ssh-keygen{bash} [Linux & macOS]

<<< @/snippets/ps/ssh.ps1#ps-ssh-keygen{powershell} [PowerShell]

:::

::: code-group

<<< @/snippets/bash/ssh.sh#ssh-copy{bash} [Linux & macOS]

<<< @/snippets/ps/ssh.ps1#ps-ssh-copy{powershell} [PowerShell]

:::

<<< @/snippets/bash/ssh.sh#ssh-login{bash}

### 2. Geen passphrase meer typen

::: code-group

<<< @/snippets/bash/ssh.sh#ssh-agent{bash} [Linux & macOS]

<<< @/snippets/ps/ssh.ps1#ps-ssh-agent{powershell} [PowerShell]

:::

### 3. Een server is opnieuw opgezet

Je krijgt `REMOTE HOST IDENTIFICATION HAS CHANGED`. Wis de oude host key en verbind opnieuw. Het volledige stappenplan, met de controle of het echt dezelfde machine is, staat in [SSH-login lukt niet](/guides/ssh-login-fails#stap-hostkey).

<<< @/snippets/bash/ssh.sh#ssh-hostkey{bash}

### 4. De server verstrengen

Bewerk `/etc/ssh/sshd_config` of een bestand onder `/etc/ssh/sshd_config.d/`, test, en herstart.

| Instelling | Effect |
| :--- | :--- |
| `PasswordAuthentication no` | Alleen sleutels, geen wachtwoorden. Zet eerst zeker dat je sleutel werkt |
| `PermitRootLogin no` | Geen directe login als root |
| `Port 2222` | Andere poort. Dat is geen beveiliging, het vermindert alleen ruis in de logs |

<<< @/snippets/bash/ssh.sh#ssh-server{bash}

::: danger Houd een tweede sessie open
Test een wijziging in `sshd_config` terwijl je huidige sessie open blijft. Een fout kan je buitensluiten.
:::

## Commands

De commando's met parameters staan in de referenties:

- [ssh, ssh-keygen & ssh-add (BASH)](/scripting/bash#sh-ssh)
- [OpenSSH op Windows (PowerShell)](/scripting/powershell#ps-ssh) en [ssh-keygen (CMD)](/scripting/cmd#cmd-python)

## SOC use

- **`authorized_keys` is een bekende plek voor persistence.** Een aanvaller die één keer binnenkomt, zet zijn eigen public key erbij en kan daarna zonder wachtwoord terugkomen. Een onbekende regel, een recent gewijzigd bestand of een `authorized_keys` in een map waar niemand SSH gebruikt, is een bevinding. Zie [Persistence-checks](/scripting/bash#sh-persistence).
- **Private keys zijn waardevol buit.** Een gestolen private key zonder passphrase werkt direct. Zoek in een onderzoek naar kopieën van `~/.ssh/id_*` of eigen sleutelnamen buiten hun map, en naar `ssh`-gebruik vanaf onverwachte hosts.
- **Lees `auth.log`.** Veel mislukte logins van één adres is een bruteforce; één geslaagde login na veel mislukte is de regel waar het om gaat. Zie [Log Analysis](/detection/log-analysis-basics) en het [SIEM-lab](/scripting/bash#sh-siem-lab).
- **`known_hosts` onthult waar iemand mee verbonden was.** Op een gecompromitteerde host laat het bestand zien welke servers de gebruiker bereikte: dat zijn de volgende doelen voor zijdelingse beweging. Het kan gehasht zijn, dan zoek je met `ssh-keygen -F <host>`.
- **Een nieuwe host key is geen sleutelprobleem maar een identiteitsvraag.** Wis de oude regel pas als je weet waarom de server veranderde. Op een server die niemand heeft aangeraakt kan het een man-in-the-middle zijn.
- **Wachtwoordlogin uitzetten** haalt de bruteforce uit het spel. Beperk daarnaast wie mag inloggen met `AllowUsers` in `sshd_config`.

## Related

- [SSH-login lukt niet](/guides/ssh-login-fails): stappenplan bij `Permission denied` en bij een gewijzigde host key.
- [Belangrijke bestanden (Linux)](/linux/important-files) en [Belangrijke bestanden (Windows)](/windows/important-files)
- [Asymmetrische cryptografie](/security/asymmetric-cryptography)
- [Poorten & Protocollen](/networking/ports-and-protocols#shells): SSH en SFTP naast Telnet en RDP.

## References

* **Officiële documentatie:** [ssh(1)](https://man.openbsd.org/ssh), [ssh_config(5)](https://man.openbsd.org/ssh_config), [sshd_config(5)](https://man.openbsd.org/sshd_config), [ssh-keygen(1)](https://man.openbsd.org/ssh-keygen)
* **Per onderdeel:**
  * `known_hosts` wissen, zoeken en hashen (`ssh-keygen -R`, `-F`, `-H`) en de standaardnamen `id_ed25519` en `id_ed25519.pub`: [ssh-keygen(1)](https://man.openbsd.org/ssh-keygen).
  * Het formaat van `known_hosts` en `authorized_keys`: [sshd(8)](https://man.openbsd.org/sshd).
  * De standaardwaarden van `AuthorizedKeysFile`, `StrictModes`, `PasswordAuthentication` en `PermitRootLogin`: [sshd_config(5)](https://man.openbsd.org/sshd_config).
  * Host keys ophalen: [ssh-keyscan(1)](https://man.openbsd.org/ssh-keyscan). Sleutels laden in de agent: [ssh-add(1)](https://man.openbsd.org/ssh-add).
  * Windows: [Key-based authentication in OpenSSH](https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh_keymanagement) (agent starten, `administrators_authorized_keys`, `icacls`) en [icacls](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls).

*[SSH]: Secure Shell: versleutelde shell over een onvertrouwd netwerk, poort 22
*[MITM]: Man-in-the-middle: een aanvaller die zich tussen twee partijen plaatst en meeleest of aanpast
*[IOC]: Indicator of Compromise: een aanwijzing voor een inbreuk, zoals een hash, IP-adres of domein
