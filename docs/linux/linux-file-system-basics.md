---
outline: [2, 3]
---

# Linux File System

Alles in Linux is een bestand, en alles hangt onder één root (`/`). Weten waar logs, configuratie en gebruikersdata staan, is de basis voor elk onderzoek.

## Quick reference

| Wat zoek je | Waar |
| :--- | :--- |
| Configuratie | `/etc`: `hosts`, `fstab`, `crontab`, `rc0.d` tot `rc5.d`, `netplan/` |
| Logs | `/var/log`: `syslog`, `auth.log`, `dmesg`, `wtmp`, `lastlog` |
| Gebruikersdata | `/home/<gebruiker>`, en `/root` voor root |
| Programma's | `/usr/bin` (en `/bin` als link), beheertools in `/usr/sbin` |
| Man pages en documentatie | `/usr/share` |
| Eigen gecompileerde tools | `/usr/local` |
| Pakketten van derden | `/opt` |
| Apparaten | `/dev`: schijf (`xvda`, `sda`), `null`, `urandom` |
| Koppelpunten | `/media` (verwisselbare media), `/mnt` (andere opslag, zoals NFS) |
| Lopende processen | `/proc/<PID>` |
| Opstartbestanden | `/boot` |

### Logs lezen {#logs}

| Log | Inhoud | Lezen met |
| :--- | :--- | :--- |
| `/var/log/syslog` | Alle systeemberichten; kijk hier eerst | `tail -f`, `less`, `grep` |
| `/var/log/auth.log` | Aanmeldingen en `sudo` | `grep`, `less` |
| `/var/log/dmesg` | Kernelberichten | `less` |
| `/var/log/wtmp` | Alle aan- en afmeldingen (binair) | `last` |
| `/var/run/utmp` | Wie nu aangemeld is (binair) | `who` |
| `/var/log/lastlog` | Laatste aanmelding per gebruiker (binair) | `lastlog` |

::: warning last en who in de cursus
De cursus zegt dat `last` het bestand `lastlog` leest en `who` het bestand `wtmp`. Volgens de man pages leest `last` standaard `wtmp`, `who` leest `utmp`, en `lastlog` heeft een eigen commando.
:::

Oude logs eindigen op `.gz`: Linux comprimeert ze automatisch. `zgrep` doorzoekt ze zonder uitpakken.

## Concepts

### Mappenstructuur (FHS)

| Pad | Inhoud |
| :--- | :--- |
| `/` | De root van het bestandssysteem |
| `/etc` | Systeem- en serviceconfiguratie |
| `/var/log` | Logbestanden, zoals `auth.log` en `syslog` |
| `/home` | Persoonlijke mappen van gebruikers |
| `/root` | Home-map van root |
| `/tmp` | Tijdelijke bestanden, vaak gebruikt door malware |
| `/proc` | Live informatie over processen en de kernel |
| `/bin`, `/usr/bin` | Uitvoerbare programma's |
| `/dev` | Apparaatbestanden |
| `/mnt`, `/media` | Koppelpunten voor schijven |

### Rechten

`ls -l` toont rechten als `-rwxr-x---`: eigenaar, groep en anderen, elk met lezen (`r`), schrijven (`w`) en uitvoeren (`x`).

| Modus | Betekenis | Gebruik |
| :--- | :--- | :--- |
| `600` | Alleen de eigenaar leest en schrijft | Privé sleutels |
| `644` | Eigenaar schrijft, anderen lezen | Gewone bestanden |
| `750` | Eigenaar alles, groep lezen en uitvoeren | Scripts en mappen |
| `777` | Iedereen alles | Vermijden |

::: warning SUID en SGID
Bestanden met het SUID-bit draaien met de rechten van de eigenaar. Onverwachte SUID-bestanden zijn een bekende route naar privilege escalation.
:::

### Gebruikers en schijven

- Accounts staan in `/etc/passwd`, wachtwoordhashes in `/etc/shadow`.
- `sudo` verhoogt rechten per commando, `su` wisselt van gebruiker.
- Schijven en partities bekijk je met `lsblk` en `fdisk -l`.

## Commands

Parameters staan in de [BASH-referentie](/scripting/bash): [Navigatie](/scripting/bash#sh-navigatie), [Gebruikers](/scripting/bash#sh-gebruikers) en [Schijven](/scripting/bash#sh-schijven).

::: code-group

<<< @/snippets/bash/file.sh#structure{bash} [Structuur]

<<< @/snippets/bash/system.sh#users{bash} [Gebruikers]

<<< @/snippets/bash/os-management.sh#disk{bash} [Schijven]

:::

### Labcommando's {#lab}

::: code-group

<<< @/snippets/bash/linux-fs.sh#lfs-explore{bash} [Verkennen]

<<< @/snippets/bash/linux-fs.sh#lfs-dirs{bash} [Mappen]

<<< @/snippets/bash/linux-fs.sh#lfs-logins{bash} [Aanmeldingen en logs]

:::

::: info GB of GiB
`fdisk` toont groottes in GiB (1 GiB = 1024³ bytes), `df -h` rekent ook in machten van 1024. Een schijf van "8 GB" volgens de leverancier (1 GB = 1000³ bytes) is dus ongeveer 7,45 GiB. De cursus haalt die twee door elkaar.
:::

## ls -l symbols {#ls-symbolen}

| Teken of kleur | Betekenis |
| :--- | :--- |
| `d`, donkerblauw | Map |
| `l`, lichtblauw | Symbolische link: een verwijzing naar een ander bestand of map, zoals een snelkoppeling |
| `-` | Gewoon bestand |

`/bin`, `/lib` en `/sbin` zijn op moderne systemen links naar `/usr/bin`, `/usr/lib` en `/usr/sbin`, voor compatibiliteit met de FHS. Iedereen heeft `rwx` op die links. `/home` is van root met `rwxr-xr-x`: gebruikers mogen er niet schrijven, maar hebben wel volledige rechten in hun eigen submap.

Een nieuwe gebruiker (`sudo adduser`) krijgt meteen een map in `/home`. Mappen zoals `Desktop` en `Documents` verschijnen pas bij de eerste aanmelding. Bij het typen van een wachtwoord in de terminal verschijnt niets op het scherm; dat is normaal.

## SOC use

- `/var/log/auth.log` en `last` zijn de eerste plek voor aanmeldingen: wie, van waar, wanneer.
- `/tmp`, `/dev/shm` en verborgen mappen in `/home` zijn geliefde plekken voor malware.
- `/etc/crontab` en de opstartmappen in `/etc` zijn plaatsen voor persistence.
- Elk proces in `ps -e` heeft een map in `/proc/<PID>`, met onder meer de opdrachtregel waarmee het startte.
- Bestandssystemen bewaren metadata (tijden, eigenaar, rechten): rijk materiaal voor forensisch onderzoek.

## File systems {#bestandssystemen}

| Besturingssysteem | Bestandssystemen |
| :--- | :--- |
| **Windows** | FAT, NTFS |
| **macOS** | HFS, APFS |
| **Linux** | EXT (EXT2, EXT3, EXT4), XFS |

Een bestandssysteem bewaart per bestand de grootte, attributen, locatie, aanmaak-, wijzigings- en toegangstijd, eigenaar en rechten: de metadata. EXT gebruikt daarvoor *inodes*. Windows werkt anders: volumes met een letter (`C:`), met daaronder mappen en bestanden. Linux heeft één boom onder `/`, waarin ook apparaten als bestand verschijnen.

## Related

- [Linux CLI Basics](/linux/linux-cli-basics): navigeren en bestanden beheren.
- [Access Control](/security/access-control-basics): rechten in detail.
- [Windows File System](/windows/windows-file-system-basics): de Windows-tegenhanger.

## References

* **Officiële documentatie:** [last(1)](https://man7.org/linux/man-pages/man1/last.1.html), [who(1)](https://man7.org/linux/man-pages/man1/who.1.html), [lastlog(8)](https://man7.org/linux/man-pages/man8/lastlog.8.html)

*[FHS]: Filesystem Hierarchy Standard: de standaardindeling van mappen in Linux
*[SUID]: Een Linux-bit waardoor een programma met de rechten van de eigenaar draait
