---
outline: [2, 3]
---

# Linux CLI Basics

Essentiële terminal-commando's voor navigatie, bestandsbeheer en systeeminspectie.

::: info Voorbeeldnamen
Gebruikersnamen, wachtwoorden en adressen in de voorbeelden zijn verzonnen (zoals `@@user@@`) of staan als placeholder tussen vierkante haken, zoals `[password]`. Vervang ze door je eigen waarden.
:::

## Quick reference

| Taak | Commando |
| :--- | :--- |
| Wie, waar, welke ID's | `whoami`, `hostname`, `pwd`, `id` |
| Omhoog, twee omhoog, naar home | `cd ..`, `cd ../..`, `cd ~` |
| Inhoud: lang, verborgen, recursief | `ls -l`, `ls -la`, `ls -R` |
| Map en lege bestanden maken | `mkdir <map>`, `touch <bestand> ...` |
| Toevoegen of overschrijven | `echo "tekst" >> <bestand>`, `echo "tekst" > <bestand>` |
| Lezen en type bepalen | `cat <bestand>`, `file <bestand>` |
| Kopiëren, verplaatsen, hernoemen | `cp <bestand> <map>/`, `mv <oud> <nieuw>` |
| Veilig verwijderen | `rm -i <bestand>` |
| Groot bestand bladeren | `less <bestand>` (`q` om te stoppen) |
| Zoeken op naam | `find / -name "<naam>" 2>/dev/null` |
| Zoeken op inhoud | `grep -r "<tekst>"` |
| Sorteren, uniek, tellen | `cat <bestand> \| sort \| uniq \| wc -l` |

### De prompt lezen {#prompt}

`@@user@@@linux:~/Desktop$`

| Deel | Betekenis |
| :--- | :--- |
| `@@user@@` | De gebruiker |
| `@linux` | De hostnaam |
| `:~/Desktop` | De huidige map; `~` is de homemap, hier `/home/@@user@@` |
| `$` | Gewone gebruiker; `#` betekent root |

Niet elke terminal toont dit. Controleer het met `whoami`, `hostname` en `pwd`.

### ls -l lezen {#ls-l}

```txt :no-line-numbers
drwxr-xr-x 2 @@user@@ @@user@@ 4096 Jul 12 16:27 Desktop
-rw-rw-r-- 1 @@user@@ @@user@@  123 Jun 27 19:30 unsorted
```

| Deel | Betekenis |
| :--- | :--- |
| `d` of `-` | Map of bestand |
| `rwx` `r-x` `r-x` | Rechten voor eigenaar, groep en alle anderen: read, write, execute; `-` is niet gezet |
| `2` | Aantal links |
| `@@user@@ @@user@@` | Eigenaar en groep |
| `4096` | Grootte in bytes |
| `Jul 12 16:27` | Laatst gewijzigd |

Meer over rechten: [Linux File System](/linux/linux-file-system-basics) en [Access Control](/security/access-control-basics).

### id lezen {#id}

```txt :no-line-numbers
uid=1001(@@user@@) gid=1001(@@user@@) groups=1001(@@user@@),27(sudo)
```

Gewone gebruikers beginnen bij UID 1000. Elke gebruiker heeft een groep met dezelfde naam. Lid van `sudo` betekent dat de gebruiker commando's als root mag uitvoeren.

## Identiteit & Systeemcontext

### Gebruiker en Systeem
* **`whoami`**: Toont de huidige gebruikersnaam.
* **`hostname`**: Toont de hostnaam van het systeem (optie `-I` voor alle IP-adressen).
* **`id`**: Toont UID, GID en alle groepslidmaatschap.

<<< @/snippets/bash/system.sh#identity{bash}

## Navigatie & Bestandsstructuur

### Navigeren in het Bestandssysteem
* **`pwd`**: Toont het absolute pad van de huidige werkmap (*Print Working Directory*).
* **`cd`**: Wisselt van map (`..` is omhoog, `~` is home-directory).
* **`ls`**: Toont mappen en bestanden (`-l` voor detail, `-a` inclusief verborgen bestanden).

<<< @/snippets/bash/file.sh#navigation{bash}

## Bestandsbeheer & Redirection

### Mappen en Bestanden Maken
* **`mkdir`**: Maakt mappen aan (optie `-p` voor hiërarchie).
* **`touch`**: Maakt lege bestanden aan of werkt timestamps bij.
* **`echo`**: Schrijft tekst naar de terminal of bestanden via `>` (overschrijven) en `>>` (toevoegen).

<<< @/snippets/bash/file.sh#creation{bash}

### Inspectie & Manipulatie
* **`cat`**: Leest bestanden uit naar stdout.
* **`file`**: Bepaalt het werkelijke bestandstype op basis van magic bytes.
* **`cp` / `mv` / `rm`**: Kopieer, verplaats/hernoem en verwijder bestanden.

<<< @/snippets/bash/file.sh#manipulation{bash}

## Pagers & Analyse

### Grote Bestanden Lezen
* **`more` / `less`**: Pagers om bestanden pagina voor pagina te bekijken (`less` ondersteunt voor- en achterwaarts scrollen).
* **`head`**: Toont de eerste regels van een bestand.
* **`base64`**: Encodeert of decodeert data.

<<< @/snippets/bash/processing.sh#viewing{bash}

| Toets | `more` | `less` |
| :--- | :--- | :--- |
| Enter of pijl omlaag | Eén regel verder | Eén regel verder |
| Spatie | Eén pagina verder | Eén pagina verder |
| Pijl omhoog, `b` | Kan niet | Eén regel of pagina terug |
| `q` | Stoppen | Stoppen |

## Labcommando's {#lab}

Alle commando's uit de Linux CLI-oefening, in volgorde.

::: code-group

<<< @/snippets/bash/linux-cli.sh#lcli-whereami{bash} [Wie en waar]

<<< @/snippets/bash/linux-cli.sh#lcli-navigate{bash} [Navigeren]

<<< @/snippets/bash/linux-cli.sh#lcli-files{bash} [Bestanden]

<<< @/snippets/bash/linux-cli.sh#lcli-bigfile{bash} [Groot bestand]

<<< @/snippets/bash/linux-cli.sh#lcli-search{bash} [Zoeken]

<<< @/snippets/bash/linux-cli.sh#lcli-parse{bash} [Tellen]

:::

::: danger Geen prullenbak
`rm` verwijdert meteen en definitief, ook op een Linux-desktop met een prullenbak. Een verwijderd bestand haal je alleen terug uit een back-up. Gebruik `rm -i` zolang je twijfelt.
:::

| Redirect of pipe | Betekenis |
| :--- | :--- |
| `>` | Uitvoer naar een bestand, overschrijft de inhoud |
| `>>` | Uitvoer achteraan een bestand toevoegen |
| `2>/dev/null` | Foutmeldingen (stroom 2) weggooien |
| `\|` | Uitvoer van het ene commando als invoer van het volgende |

::: details Hoe werkt base64 /dev/urandom | head -c 1M?
`/dev/urandom` levert eindeloos willekeurige bytes. `base64` maakt er leesbare tekens van. `head -c 1M` neemt de eerste megabyte, en `>` schrijft die naar het bestand.
:::

::: tip Extensies
Linux kijkt niet naar de extensie. Een `.moo`-bestand kan tekst zijn en een `.txt` een programma. `file` toont het echte type. Kies toch extensies die kloppen, voor wie na je komt.
:::

## SOC use

- Op een onbekend systeem begin je met `whoami`, `hostname`, `id` en `pwd`: wie ben je, op welk systeem, met welke rechten.
- `ls -la` toont verborgen bestanden zoals `.bash_history`; aanvallers verstoppen ook bestanden met een punt vooraan.
- `file` ontmaskert een bestand met een misleidende extensie.
- `find / -name ... 2>/dev/null` en `grep -r` vinden snel waar een bestand of tekst staat.

## Concepts

### GUI of CLI {#gui-cli}

Linux heeft grafische tools, maar beheer gebeurt vooral in de terminal, de shell. De meest gebruikte shell is BASH (*Bourne Again Shell*). De CLI is sneller dan zoeken met de muis, leent zich tot scripts en combineert veel commando's en opties efficiënter dan een GUI.

## Related

- [Linux File System](/linux/linux-file-system-basics): de mappenstructuur en rechten.
- [BASH-referentie](/scripting/bash): alle commando's met opties.
- [BASH Scripting Basics](/scripting/bash-scripting-basics): commando's combineren in scripts.

*[CLI]: Command Line Interface: een tekstinterface waarin je commando's typt
*[GUI]: Graphical User Interface: een grafische interface met vensters en knoppen
*[UID]: User ID: het nummer van een gebruiker in Linux
