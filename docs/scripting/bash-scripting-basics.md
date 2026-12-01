---
outline: [2, 3]
---

# BASH Scripting Basics

One-liners, lussen, arrays en kleine scripts in BASH. Elk commando met zijn opties staat in de [BASH-referentie](/scripting/bash#scripting).

## Quick reference

| Taak | One-liner |
| :--- | :--- |
| Bestanden tellen | `ls -la \| grep -v '^d' \| wc -l` |
| Mappen tellen | `ls -la \| grep '^d' \| wc -l` |
| Bestanden in deze map | `find . -maxdepth 1 -type f` |
| Vijf grootste bestanden | `find . -maxdepth 1 -type f -exec du -h {} \; \| sort -rh \| head -5` |
| Getallen 1 tot 10 | `for ((a=1; a<=10; a++)); do echo $a; done` of `echo {1..10}` |
| Ping sweep van een /24 | `for a in {1..254}; do (ping -c 1 <net>.$a \| grep "bytes from" &); done` |
| Kolom uit tekst halen | `awk '{print $9}'` |
| Script starten | `chmod +x <script>.sh`, dan `./<script>.sh` |

| Syntax | Betekenis |
| :--- | :--- |
| `#!/bin/bash` | Shebang: eerste regel, kiest de shell. Geen commentaar |
| `var="tekst"`, `$var` | Variabele zetten en gebruiken (geen spaties rond `=`) |
| `$(commando)` | Uitvoer van een commando, bijvoorbeeld `user=$(whoami)` |
| `$((a-1))` | Rekenen |
| `names=('a' 'b')` | Array; `${names[0]}` is het eerste item |
| `${names[@]}` / `${!names[@]}` / `${#names[@]}` | Alle items / alle indices / aantal |
| `[ $a != "x" ]`, `[ ! -d "$map" ]` | Test; spaties binnen de haken zijn verplicht |
| `# tekst` | Commentaar |

## Commands

### One-liners {#one-liners}

Een one-liner is een reeks commando's, gescheiden door `;` of `|`. Begrijp een lange pipe door hem stuk per stuk uit te voeren: eerst `ls -la`, dan `ls -la | grep -v '^d'`, enzovoort.

<<< @/snippets/bash/scripting.sh#script-counting{bash}

<<< @/snippets/bash/scripting.sh#script-find-size{bash}

::: details Waarom -exec en niet een pipe?
`find ... | du -h` werkt niet: `du` leest geen bestandsnamen van stdin. `-exec du -h {} \;` voert `du` uit voor elk gevonden bestand, met `{}` als bestandsnaam.
:::

::: warning sort -r of sort -rh
`sort -r` sorteert als tekst: `9` komt boven `10` en `4.0K` boven `20K`. Met `-h` sorteert `sort` getallen en leesbare groottes zoals een mens.
:::

### Lussen en brace expansion {#lussen}

::: code-group

<<< @/snippets/bash/scripting.sh#script-loops{bash} [Tellen en sweep]

<<< @/snippets/bash/scripting.sh#script-loops-more{bash} [Meer lussen]

:::

`echo {10..1}` telt af; `echo {1..10} | sort -rh` werkt niet, omdat alles op één regel staat.

### Arrays {#arrays}

::: code-group

<<< @/snippets/bash/scripting.sh#script-arrays{bash} [Basis]

<<< @/snippets/bash/scripting.sh#script-array-index{bash} [Index]

:::

::: details Gaten in een array
`names[10]='Timmy'` na vijf items laat indices 5 tot 9 leeg. `echo ${names[@]}` toont Timmy alsof hij achteraan staat, maar `${names[6]}` is leeg.
:::

## Scripts {#scripts}

Schrijf het script in een editor, bewaar het als `.sh`, maak het uitvoerbaar en start het:

<<< @/snippets/bash/scripting.sh#script-run{bash}

Elke regel is een commando; een `;` aan het einde is niet nodig. Lege regels en inspringing zijn vrij, spaties in tests en toewijzingen niet.

### Invoer en functies {#script-greet}

<<< @/snippets/bash/scripting.sh#script-greet{bash}

### Bestand in een array, met if/else {#script-fruits}

`fruits.txt` bevat één vrucht per regel, zonder lege regel achteraan.

<<< @/snippets/bash/scripting.sh#script-fruits{bash}

Goede variabelenamen (`arrayLength`, niet `a`) en commentaar per blok houden een script leesbaar.

### Back-upscript met awk {#script-backup}

<<< @/snippets/bash/scripting.sh#script-backup{bash}

<<< @/snippets/bash/scripting.sh#script-awk{bash}

::: details Is scripts een array?
`scripts=$(...)` maakt één tekenreeks met alle namen, gescheiden door regeleinden. `for script in ${scripts[@]}` werkt omdat BASH die tekst op witruimte splitst. Een bestandsnaam met een spatie gaat daardoor mis; `mapfile -t` maakt een echte array.
:::

## SOC use

- Logs doorzoeken en tellen gaat met dezelfde bouwstenen: `grep` om te filteren, `awk` om een kolom te nemen, `sort` en `wc -l` om te tellen.
- De ping sweep toont welke hosts in een subnet antwoorden. Hetzelfde patroon in het verkeer van een onbekende host is verkenning, zie [Nmap](/tools/nmap-basics).
- Een script met `#!/bin/bash` dat net uitvoerbaar gemaakt werd in `/tmp` of een homemap is het bekijken waard bij een onderzoek.
- Een script dat je in een incident gebruikt, bewaar je met het rapport: zo kan iemand anders het resultaat herhalen.

## Concepts

### BASH als taal

BASH (*Bourne Again Shell*) is de standaardshell van de meeste Linux-distributies en de opvolger van de Bourne Shell (`sh`). Elk commando wordt meteen uitgevoerd; in een script zet je dezelfde commando's na elkaar en voeg je variabelen, voorwaarden, lussen en functies toe.

| Begrip | Voorbeeld |
| :--- | :--- |
| **Brace expansion** | `{1..5}` wordt `1 2 3 4 5` |
| **Foutafhandeling** | Stoppen wanneer een commando een andere exitstatus dan 0 geeft |
| **Voorwaarden** | `if [ ... ]; then ...; else ...; fi` |
| **Lussen** | `for`, herhalen tot een voorwaarde klopt |
| **Arrays** | Een reeks items met een index vanaf 0 |
| **Stringoperatoren** | Teksten vergelijken en bewerken |
| **Bestanden** | Lezen en schrijven met `<`, `>` en `mapfile` |

Scripts maken werk herhaalbaar en betrouwbaar: taken automatiseren, data van veel systemen verzamelen, back-ups maken, bestanden verwerken en eigen tools bouwen.

## Related

- [BASH-referentie](/scripting/bash): alle commando's en opties.
- [PowerShell Basics](/scripting/powershell-basics): dezelfde ideeën met objecten in plaats van tekst.
- [Linux CLI Basics](/linux/linux-cli-basics): de commando's waarop scripts bouwen.

## References

* **Interne referenties:** [BASH-referentie](/scripting/bash), [Linux CLI Basics](/linux/linux-cli-basics)
* **Officiële documentatie:** [GNU Bash Reference Manual](https://www.gnu.org/software/bash/manual/bash.html), [sort(1)](https://man7.org/linux/man-pages/man1/sort.1.html), [find(1)](https://man7.org/linux/man-pages/man1/find.1.html)
