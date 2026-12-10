# SSH-login lukt niet <Badge type="info" text="Gids" />

Een SSH-verbinding mislukt met een waarschuwing of met `Permission denied`. Werk van de melding naar de oorzaak: eerst lezen wat ssh zegt, dan de juiste tak volgen.

## Overview

| Melding | Betekent | Ga naar |
| :--- | :--- | :--- |
| `REMOTE HOST IDENTIFICATION HAS CHANGED` | De server toont een andere host key dan eerder | [Stap 1](#stap-hostkey) |
| `Permission denied (publickey)` | De server weigert je sleutel | [Stap 2](#stap-publickey) |
| `UNPROTECTED PRIVATE KEY FILE` | De private key is te ruim leesbaar | [Stap 3](#stap-rechten) |
| `Connection timed out` of `Connection refused` | De server is niet bereikbaar of luistert niet | [Stap 4](#stap-bereik) |
| `Bad configuration option` | Een regel in `config` kent deze ssh niet | [Stap 5](#stap-config) |

Draai bij elke fout eerst `ssh -v <server>`: de uitvoer toont welke sleutels worden aangeboden en waarom de server ze afwijst.

## Steps

### 1. De host key is veranderd {#stap-hostkey}

```text
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
...
Offending ECDSA key in /home/[username]/.ssh/known_hosts:7
Host key verification failed.
```

**Oorzaak.** Bij de eerste verbinding bewaart ssh de host key van de server in `known_hosts`. Nu stuurt de server onder hetzelfde adres een andere key. In een lab is dat bijna altijd een VM die opnieuw is geïnstalleerd, hersteld uit een snapshot, of een IP-adres dat aan een andere machine is gegeven. Het getal achter de bestandsnaam (hier 7) is de regel met de oude key.

**Controleer eerst of je dit verwacht.** Weet je dat de server is herbouwd, ga dan door. Weet je het niet, vergelijk dan de fingerprint:

<<< @/snippets/bash/ssh.sh#ssh-hostkey{bash}

De regel die begint met `SHA256:` van de server (via de console) moet gelijk zijn aan de fingerprint in de waarschuwing of die `ssh-keyscan` toont.

**Herstel.**

1. Wis de oude regel met `ssh-keygen -R <adres>`. Staat de server ook onder een naam in `known_hosts`, wis die dan ook.
2. Verbind opnieuw en typ `yes` bij de vraag over de nieuwe key.

::: code-group

<<< @/snippets/ps/ssh.ps1#ps-ssh-hostkey{powershell} [PowerShell]

```cmd [CMD]
:: Remove the stored host key of a server that was rebuilt
ssh-keygen -R 10.10.10.10
```

:::

Op Linux en macOS wis je de regel uit de melding ook met `sed -i '7d' ~/.ssh/known_hosts` (vervang 7 door jouw regelnummer). `ssh-keygen -R` is netter: hij bewaart een back-up als `known_hosts.old`.

::: warning Niet omzeilen
Zet `StrictHostKeyChecking no` niet in je config om de melding kwijt te raken. Dan accepteert ssh ook een echte aanvaller zonder te waarschuwen.
:::

### 2. De server weigert je sleutel {#stap-publickey}

`Permission denied (publickey)`: de server kent je sleutel niet, of hij mag hem niet lezen.

| Controle | Commando | Wat je wilt zien |
| :--- | :--- | :--- |
| Biedt ssh de juiste sleutel aan? | `ssh -v <server>` | Een regel `Offering public key: ...id_ed25519` |
| Welke instellingen gebruikt ssh echt? | `ssh -G <server>` | Het juiste `user`, `hostname` en `identityfile` |
| Staat de public key op de server? | `cat ~/.ssh/authorized_keys` (op de server) | Jouw regel, volledig op één regel |
| Kloppen de rechten op de server? | `ls -ld ~ ~/.ssh ~/.ssh/authorized_keys` | `~/.ssh` is `drwx------`, `authorized_keys` is `-rw-------` |
| Juiste gebruiker? | De `User` in je config | Dezelfde gebruiker als waar de sleutel onder staat |
| Staat sleutelauthenticatie aan? | `sudo sshd -T | grep -i pubkeyauthentication` | `pubkeyauthentication yes` |
| Draait de server? | `systemctl status ssh` (op de server) | `active (running)` |

Welke kant van de fout het is, zie je ook in `/var/log/auth.log` op de server: daar staat de reden van de weigering, bijvoorbeeld `Authentication refused: bad ownership or modes`.

<<< @/snippets/bash/ssh.sh#ssh-debug{bash}

### 3. De private key is te ruim leesbaar {#stap-rechten}

`WARNING: UNPROTECTED PRIVATE KEY FILE!` of `bad permissions`. ssh weigert een sleutel die anderen kunnen lezen.

::: code-group

<<< @/snippets/bash/ssh.sh#ssh-perms{bash} [Linux & macOS]

<<< @/snippets/ps/ssh.ps1#ps-ssh-perms{powershell} [Windows]

:::

### 4. Geen verbinding {#stap-bereik}

`Connection timed out` betekent dat er niets terugkomt (adres fout, host uit, firewall die weggooit). `Connection refused` betekent dat de host antwoordt maar niets op poort 22 luistert.

1. Bereik je de host? Zie [Netwerk ligt plat](/guides/network-outage).
2. Luistert de SSH-server? Op de server: `ss -tlnp | grep :22`, en `systemctl status ssh`.
3. Laat een firewall poort 22 door? Zie [Website of dienst onbereikbaar](/guides/service-unreachable).
4. Klopt het adres? Een DHCP-adres kan veranderd zijn; kijk op de console van de server met `ip -br a`.

### 5. Een regel in de config klopt niet {#stap-config}

`Bad configuration option: usekeychain` komt van `UseKeychain yes`: dat bestaat alleen op macOS. Haal de regel weg op Linux of Windows.

Ziet ssh je `config` niet? Op Windows heeft Kladblok misschien `config.txt` gemaakt. Controleer met `Get-ChildItem "$HOME\.ssh\config*"`.

## Checklist

- [ ] De melding gelezen en de bijpassende stap gekozen
- [ ] Bij een gewijzigde host key: gecontroleerd dat de server echt is herbouwd, en dan pas de oude regel gewist
- [ ] `ssh -v` bekeken om te zien welke sleutel wordt aangeboden
- [ ] Public key staat volledig op één regel in `authorized_keys`
- [ ] Rechten kloppen op de client en op de server
- [ ] Server bereikbaar, `ssh` actief, poort 22 niet geblokkeerd
- [ ] Na de oplossing opnieuw ingelogd, zonder `StrictHostKeyChecking no`

## Related

- [SSH-sleutels & bestanden](/linux/ssh-keys): hoe het werkt, welk bestand waarvoor dient.
- [Netwerk ligt plat](/guides/network-outage) en [Website of dienst onbereikbaar](/guides/service-unreachable)
- [BASH-referentie: SSH](/scripting/bash#sh-ssh)

## References

* **OpenSSH:** [ssh(1)](https://man.openbsd.org/ssh) (`-v`, `-G`, `-i`, `StrictHostKeyChecking`), [ssh-keygen(1)](https://man.openbsd.org/ssh-keygen) (`-R`, `-F`, `-y`, rechten op de private key), [sshd(8)](https://man.openbsd.org/sshd) en [sshd_config(5)](https://man.openbsd.org/sshd_config) (`StrictModes` staat standaard op `yes`).
* **Windows:** [Key-based authentication in OpenSSH](https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh_keymanagement) en [icacls](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls).
* **ATT&CK:** [T1021.004: SSH](https://attack.mitre.org/techniques/T1021/004/)

*[SSH]: Secure Shell: versleutelde shell over een onvertrouwd netwerk, poort 22
