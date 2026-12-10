---
outline: [2, 3]
---

# Belangrijke bestanden & mappen (Linux) <Badge type="info" text="Naslag" />

Welk bestand is waarvoor verantwoordelijk, en hoe pas je het aan. Per onderwerp: pad, wat het doet, en wanneer en hoe je het wijzigt. De basis van de mappenstructuur staat op [Linux Filesystem](/linux/linux-file-system-basics); de Windows-tegenhanger is [Belangrijke bestanden (Windows)](/windows/important-files).

Voor `sudo` en bewerken: gebruik `sudoedit <bestand>` of `sudo nano <bestand>`. Maak eerst een kopie: `sudo cp <bestand> <bestand>.bak`.

## Quick reference

### Naam en netwerk

| Pad | Wat het doet | Aanpassen |
| :--- | :--- | :--- |
| `/etc/hostname` | De naam van de machine | `sudo hostnamectl set-hostname <naam>` |
| `/etc/hosts` | Vaste koppelingen van naam naar IP, gelezen vóór DNS | Regel toevoegen als `@@net1@@.10 [hostname]`. Werkt meteen |
| `/etc/nsswitch.conf` | De volgorde van naamopzoeking (regel `hosts:`) | `files dns` betekent eerst `/etc/hosts`, dan DNS |
| `/etc/resolv.conf` | Welke DNS-servers en zoekdomeinen gebruikt worden | Vaak een **symlink** naar een bestand van systemd-resolved: controleer met `ls -l /etc/resolv.conf`. Handmatig bewerken wordt overschreven. Pas de bron aan (netplan, DHCP, NetworkManager) |
| `/etc/netplan/*.yaml` | Netwerkconfiguratie op Ubuntu | Bewerk, test met `sudo netplan try`, activeer met `sudo netplan apply` |
| `/etc/network/interfaces` | Statische netwerkconfiguratie op Debian (ifupdown) | Bewerk, dan `sudo systemctl restart networking` of `ifdown`/`ifup <interface>` |
| `/etc/NetworkManager/system-connections/` | Verbindingen van NetworkManager | Via `nmcli` of de GUI, niet met de hand |
| `/etc/systemd/network/*.network` | Configuratie van systemd-networkd | Bewerk, dan `sudo systemctl restart systemd-networkd` en `networkctl status` |
| `/etc/dhcpcd.conf` | Instellingen van de DHCP-client dhcpcd | Bewerk, herstart de dienst |
| `/var/lib/dhcpcd/*.lease` | Het laatst toegekende DHCP-adres, router en DNS | Alleen lezen. Zie [DHCP](/networking/dhcp-basics) |
| `/etc/dhcp/dhclient.conf` | Instellingen van de DHCP-client dhclient | Bewerk, herstart de verbinding |
| `/etc/protocols`, `/etc/services` | Namen bij protocol- en poortnummers | Alleen lezen; ze geven namen aan nummers in tools |

Welke van de drie netwerkstacks actief is, zie je met `ls /etc/netplan /etc/network/interfaces /etc/systemd/network` en `systemctl status NetworkManager systemd-networkd`. Gebruik er één.

### Routering, firewall en kernelinstellingen

| Pad | Wat het doet | Aanpassen |
| :--- | :--- | :--- |
| `/etc/sysctl.conf`, `/etc/sysctl.d/*.conf` | Vaste kernelinstellingen, zoals `net.ipv4.ip_forward=1` | Bewerk, laad met `sudo sysctl --system` |
| `/proc/sys/net/ipv4/ip_forward` | De huidige waarde van forwarding (0 of 1) | Direct met `sudo sysctl -w net.ipv4.ip_forward=1`; verdwijnt na een herstart |
| `/etc/nftables.conf` | Firewallregels van nftables | Bewerk, laad met `sudo nft -f /etc/nftables.conf` |
| `/etc/iptables/rules.v4` | Opgeslagen iptables-regels (pakket `iptables-persistent`) | Bewaar met `sudo iptables-save`; losse `iptables`-regels verdwijnen bij een herstart |
| `/proc/net/nf_conntrack` | De tabel van lopende verbindingen | Alleen lezen. Zie [Firewall](/security/firewall-basics) |

### SSH

| Pad | Wat het doet | Aanpassen |
| :--- | :--- | :--- |
| `~/.ssh/config` | Korte namen met gebruiker, adres en sleutel | Per server een `Host`-blok |
| `~/.ssh/known_hosts` | Onthouden host keys van servers | `ssh-keygen -R <adres>` om een oude regel te wissen |
| `~/.ssh/authorized_keys` | Public keys die op dit account mogen inloggen | Een regel per sleutel toevoegen of wissen |
| `~/.ssh/id_*`, eigen sleutelbestanden | Private keys (en `.pub`) | Rechten `600`; nooit delen |
| `/etc/ssh/sshd_config`, `/etc/ssh/sshd_config.d/*.conf` | Instellingen van de SSH-server | Bewerk, test met `sudo sshd -t`, herstart met `sudo systemctl restart ssh` |
| `/etc/ssh/ssh_host_*_key` en `.pub` | Host keys: de identiteit van de server | Niet wijzigen. Een nieuwe installatie maakt nieuwe, dan krijgen clients een waarschuwing |

Alles hierover, met rechten en voorbeelden: [SSH-sleutels & bestanden](/linux/ssh-keys). Loopt het mis: [SSH-login lukt niet](/guides/ssh-login-fails).

### Gebruikers en rechten

| Pad | Wat het doet | Aanpassen |
| :--- | :--- | :--- |
| `/etc/passwd` | Accounts: naam, UID, GID, homemap, shell | Via `useradd`, `usermod`, `userdel`, niet met de hand |
| `/etc/shadow` | Wachtwoordhashes (alleen root) | Via `passwd` |
| `/etc/group` | Groepen en hun leden | Via `usermod -aG <groep> <gebruiker>` |
| `/etc/sudoers`, `/etc/sudoers.d/*` | Wie `sudo` mag gebruiken | Alleen met `sudo visudo` (controleert de syntax) |
| `/etc/pam.d/*` | Hoe aanmelden werkt (PAM-modules) | Voorzichtig: een fout kan je buitensluiten |

### Logs

| Pad | Wat je ziet |
| :--- | :--- |
| `/var/log/auth.log` (Debian, Ubuntu) of `/var/log/secure` (Red Hat) | Aanmeldingen, `sudo`, SSH, nieuwe accounts |
| `/var/log/syslog` of `journalctl` | Algemene systeemmeldingen |
| `/var/log/wtmp`, `/var/log/btmp` | Geslaagde en mislukte aanmeldingen, gelezen met `last` en `lastb` |
| `/var/log/apt/history.log` | Welke pakketten wanneer zijn geïnstalleerd |

### Opstarten en persistence

| Pad | Wat het doet | Controle |
| :--- | :--- | :--- |
| `/etc/crontab`, `/etc/cron.d/`, `/etc/cron.daily/` | Systeembrede geplande taken | Onbekende regel of script |
| `/var/spool/cron/crontabs/<gebruiker>` | Cron-taken van één gebruiker | `crontab -l` |
| `/etc/systemd/system/` en `~/.config/systemd/user/` | Services en timers | `systemctl list-unit-files --state=enabled` |
| `/etc/rc.local` | Commando's bij het opstarten (oud) | Onverwachte inhoud |
| `~/.bashrc`, `~/.profile`, `/etc/profile.d/` | Commando's bij elke shell of aanmelding | Onbekende regel |
| `/etc/ld.so.preload` | Bibliotheken die in elk programma geladen worden | Hoort leeg te zijn |

### Pakketten en systeem

| Pad | Wat het doet |
| :--- | :--- |
| `/etc/apt/sources.list`, `/etc/apt/sources.list.d/` | Waar `apt` pakketten haalt |
| `/etc/fstab` | Wat bij het opstarten gemount wordt |
| `/etc/os-release` | Welke distributie en versie |
| `/etc/environment` | Vaste omgevingsvariabelen voor alle gebruikers |

## Scenarios

### Een naam werkt niet of wijst naar het verkeerde IP

1. `getent hosts <naam>` laat zien wat de naamopzoeking oplevert, inclusief `/etc/hosts`.
2. Staat de naam in `/etc/hosts`? Dan wint die vóór DNS. Haal de regel weg of pas hem aan.
3. Anders: `cat /etc/resolv.conf` en controleer of dit een symlink is (`ls -l`). Test een server rechtstreeks met `dig @<dns-server> <naam>`.

Zie [DNS](/networking/dns-basics).

### Een vast IP-adres instellen

1. Bepaal de stack (`ls /etc/netplan`, `cat /etc/network/interfaces`).
2. Bewerk het bestand van die stack.
3. Activeer met `netplan try` (Ubuntu) of `systemctl restart networking` (Debian).
4. Controleer met `ip -br a` en `ip r`.

Doe dit niet via SSH zonder `netplan try`: een fout verbreekt je verbinding.

### Routering aanzetten op een Linux-router

Zet `net.ipv4.ip_forward=1` in `/etc/sysctl.d/99-forward.conf`, laad met `sudo sysctl --system` en controleer `cat /proc/sys/net/ipv4/ip_forward`. Zonder dit gooit de kernel pakketten weg die niet voor de machine zelf zijn.

## SOC use

- Een onbekende regel in `/etc/hosts` die een bekend domein naar een vreemd IP stuurt is *hosts file hijacking*.
- `authorized_keys`, cron, systemd-units en `ld.so.preload` zijn de gebruikelijke plekken waar een aanvaller blijft. Zie [Persistence-checks](/scripting/bash#sh-persistence) en [Nieuwe service of taak](/guides/new-persistence#linux).
- `auth.log` en `lastb` tonen bruteforce en geslaagde logins: [Inlogpogingen onderzoeken](/guides/login-attempts).
- Een recent gewijzigd `/etc/passwd`, `/etc/sudoers` of `/etc/sudoers.d/*` zonder change is een bevinding: [Nieuw of gewijzigd account](/guides/new-account).
- Controleer rechten en wijzigingstijd: `ls -l --time-style=full-iso <bestand>`.

## Related

- [Linux Filesystem](/linux/linux-file-system-basics): mappenstructuur en rechten.
- [Belangrijke bestanden (Windows)](/windows/important-files)
- [SSH-sleutels & bestanden](/linux/ssh-keys)
- [Routing](/networking/routing-basics) en [Firewall](/security/firewall-basics)

## References

* **Documentatie:** [netplan](https://netplan.readthedocs.io/), [sysctl.d(5)](https://man7.org/linux/man-pages/man5/sysctl.d.5.html), [nsswitch.conf(5)](https://man7.org/linux/man-pages/man5/nsswitch.conf.5.html)
* **Per onderdeel:** [passwd(5)](https://man7.org/linux/man-pages/man5/passwd.5.html), [shadow(5)](https://man7.org/linux/man-pages/man5/shadow.5.html), [group(5)](https://man7.org/linux/man-pages/man5/group.5.html), [sudoers(5)](https://www.sudo.ws/docs/man/sudoers.man/), [crontab(5)](https://man7.org/linux/man-pages/man5/crontab.5.html), [fstab(5)](https://man7.org/linux/man-pages/man5/fstab.5.html), [hosts(5)](https://man7.org/linux/man-pages/man5/hosts.5.html), [resolv.conf(5)](https://man7.org/linux/man-pages/man5/resolv.conf.5.html), [ld.so(8)](https://man7.org/linux/man-pages/man8/ld.so.8.html) (`/etc/ld.so.preload`), [utmp(5)](https://man7.org/linux/man-pages/man5/utmp.5.html) (`wtmp`), [os-release(5)](https://man7.org/linux/man-pages/man5/os-release.5.html), [sshd_config(5)](https://man.openbsd.org/sshd_config) en [Kernel: nf_conntrack sysctl](https://www.kernel.org/doc/html/latest/networking/nf_conntrack-sysctl.html)

*[DNS]: Domain Name System
*[PAM]: Pluggable Authentication Modules
*[UID]: User ID
*[GID]: Group ID
