# Een onbekend logbestand analyseren <Badge type="info" text="Gids" /> <Badge type="tip" text="Linux" />

Je krijgt een logbestand (bijvoorbeeld een `auth.log`) en moet vinden wat er gebeurde. Werk in vaste stappen: eerst het log leren kennen, dan zoeken en tellen.

## Overview

| Stap | Vraag | Commando | Let op |
| :--- | :--- | :--- | :--- |
| [1. Doel](#stap-doel) | Wat moet ik vinden? | Schrijf het op | Zonder doel zoek je alles |
| [2. Juiste log](#stap-log) | Bevat het wat ik verwacht? | `file *`, `head <log>` | Staat er een user, bron-IP, status in? |
| [3. Tijd](#stap-tijd) | Welke periode en tijdzone? | `head -n 2`, `tail` | Verkeerde dag is een klassieke fout |
| [4. Grootte](#stap-grootte) | Lezen of automatisch doorzoeken? | `ls -lah`, `wc -l` | `du -h` rondt af |
| [5. Inhoud](#stap-inhoud) | Hoe ziet een record eruit? | `head`, `more` | Scheidingstekens en velden |
| [6. Zoeken](#stap-zoeken) | Welke term, welke patronen? | `egrep`, `grep -c`, `grep -o` | Hoofdletters |
| [7. Conclusie](#stap-conclusie) | Wat vond je, en hoe zeker is het? | Ticket | |

## Steps

### 1. Schrijf je doel op {#stap-doel}

Bijvoorbeeld: *welk soort aanval staat in dit log, welk IP valt aan, hoe vaak komt het voor, welk account wordt aangevallen?* In een rapport hoort het doel erbij.

### 2. Controleer dat het de juiste log is {#stap-log}

```bash
file *
head ./auth.log
```

### 3. Bepaal tijdsbereik en tijdzone {#stap-tijd}

```bash
head -n 2 ./auth.log
tail ./auth.log
```

Ken altijd de tijdzone van het log. Controleer dat het log de juiste periode dekt. Zie [Log Analysis](/detection/log-analysis-basics#tijd-waargenomen-versus-gelogd).

### 4. Meet de grootte {#stap-grootte}

```bash
ls -lah ./auth.log
wc -l ./auth.log
```

`du -h` toont een afgerond getal in KiB; voor de exacte grootte gebruik je `ls -l` of de bestandseigenschappen.

### 5. Bekijk de inhoud {#stap-inhoud}

```bash
head ./auth.log
more ./auth.log
```

Zoek hoe een record eruitziet: tijd, host, programma, bericht. Zie [Records, velden en scheidingstekens](/detection/log-analysis-basics#records-velden-en-scheidingstekens).

### 6. Zoek en tel {#stap-zoeken}

Combineer `grep`, `cut`, `sort` en `uniq -c`: filter, extraheer, tel en rangschik. Voorbeelden uit het lab:

```bash
# How many times does one IP appear in the log
grep -o "203.0.113.50" ./auth.log | wc -l
```

| Vraag | Aanpak |
| :--- | :--- |
| Welk soort aanval? | Lees de meest voorkomende regels: veel `Failed password` voor één account is een bruteforce |
| Welk IP valt aan? | Tel de IP-adressen en kijk welk het vaakst voorkomt |
| Welk account? | Zoek de gebruikersnaam in de mislukte regels |
| Hoe vaak? | `grep -o <term> <log> \| wc -l` |

Zie [Logs analyseren](/scripting/bash#sh-log-analysis) voor alle opties van `grep`, `cut`, `sort` en `uniq`. Controleer of je zoektool hoofdlettergevoelig is (`egrep -i`).

### 7. Rond af {#stap-conclusie}

Noteer in het ticket je doel, het bestand (naam, grootte, aantal regels, periode), de gebruikte commando's en je bevinding. Een aanvaller die meerdere accounts probeert vanaf één IP, zie je pas door op dat IP te zoeken.

Voor een bruteforce vind je het volgende stappenplan in [Inlogpogingen onderzoeken](/guides/login-attempts).

## Checklist

- [ ] Doel opgeschreven
- [ ] Juiste log, juiste periode, tijdzone bekend
- [ ] Grootte en aantal regels genoteerd
- [ ] Recordformaat begrepen
- [ ] Gezocht en geteld, hoofdlettergevoeligheid gecontroleerd
- [ ] Commando's en bevinding in het ticket

## Related

- [Log Analysis](/detection/log-analysis-basics): bestandsformaten, velden en zoektermen.
- [Inlogpogingen onderzoeken](/guides/login-attempts)
- [Logs analyseren (BASH)](/scripting/bash#sh-log-analysis)

## References

* **Interne referenties:** [Log Analysis](/detection/log-analysis-basics)

*[SIEM]: Security Information and Event Management
