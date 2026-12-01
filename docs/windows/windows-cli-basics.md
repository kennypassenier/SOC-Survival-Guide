---
outline: [2, 3]
---

# Windows CLI Basics

De klassieke Windows-opdrachtregel voor navigatie, bestandsbeheer, systeeminformatie en netwerkdiagnose.

## Quick reference

| Taak | CMD | Linux-tegenhanger |
| :--- | :--- | :--- |
| Van PowerShell naar CMD | `cmd` | |
| Wie ben ik | `whoami` (`server\gebruiker`) | `whoami` |
| Naar de homemap | `cd %HOMEPATH%` | `cd ~` |
| Inhoud, recursief, per scherm | `dir`, `dir /s /p`, `tree` | `ls`, `ls -R` |
| Hulp bij een commando | `help dir`, `net help user` | `man`, `--help` |
| Map(pen) maken, ook genest | `mkdir a b c`, `mkdir one\two\three` | `mkdir -p` |
| Tekst naar een bestand | `echo tekst > <bestand>` (overschrijven), `>>` (toevoegen) | idem |
| Bestand lezen | `type <bestand>` | `cat` |
| Kopiëren, verplaatsen, hernoemen | `copy`, `move`, `rename` | `cp`, `mv` |
| Verwijderen | `del /p <bestand>`, `rmdir /s <map>` | `rm -i`, `rm -r` |
| Zoeken in tekst | `findstr "<tekst>" <bestand>` (hoofdlettergevoelig) | `grep` |
| Tellen | `find /c "<tekst>"`, `find /c /v ""` | `wc -l` |
| Geschiedenis | `doskey /history` | `history` |
| Systeem, processen | `systeminfo`, `tasklist /v` | `ps` |
| Services | `sc query`, `sc query <servicenaam>` | `systemctl` |
| Gebruikers, groepen, shares, beleid | `net user`, `net localgroup`, `net share`, `net accounts` | |
| Netwerk | `ipconfig`, `ping`, `nslookup <naam> <dns>`, `netstat -ant` | `ip a`, `ping`, `dig`, `ss` |

::: danger del verwijdert definitief
`del` (en `erase`, hetzelfde commando) vraagt niets en gebruikt de prullenbak niet. Gebruik `del /p` om eerst te bevestigen.
:::

### Valkuilen {#valkuilen}

| Situatie | Wat er gebeurt |
| :--- | :--- |
| `rmdir one` op een map met inhoud | Fout: de map is niet leeg. Gebruik `rmdir /s` |
| `date` of `time` zonder `/t` | Vraagt om een nieuwe datum of tijd; Enter laat alles zoals het is |
| `sc query Security Center` | Werkt niet: `sc` wil de servicenaam (`wscsvc`), niet de weergavenaam |
| `net user \| find /c /v ""` | Telt alle niet-lege regels, ook kop en voet: geeft 8 bij 6 gebruikers |
| `doskey /history` na het sluiten | Leeg: de geschiedenis verdwijnt met het venster. PowerShell onthoudt ze wel |
| `findstr apple` | Hoofdlettergevoelig, terwijl de rest van CMD dat niet is |

### Ping sweep uitgelegd {#ping-sweep}

`for /L %a in (1,1,255) do @ping -n 1 -w 10 x.y.z.%a > null && echo x.y.z.%a is up!`

| Deel | Betekenis |
| :--- | :--- |
| `for /L %a in (1,1,255)` | Tel van 1 tot 255 in stappen van 1, in variabele `%a` |
| `@ping -n 1 -w 10` | Eén ping per adres, 10 ms wachten; `@` toont het commando zelf niet |
| `> null` | Uitvoer weggooien |
| `&&` | Alleen als de ping slaagt: `echo ... is up!` |

::: info nul of null
`> null` schrijft in het cursuscommando naar een bestand met de naam `null` in de huidige map. Het lege apparaat van Windows heet `nul` (met één l); de snippet in de [CMD-referentie](/scripting/cmd#cmd-ipconfig-for-l-ping-sweep-ping-nslookup) gebruikt dat.
:::

## Concepts

::: details Historie van Windows: Van PC-DOS naar PowerShell
* **1981 (PC-DOS / MS-DOS):** Microsoft ontwikkelde PC-DOS (*Disk Operating System*) als herwerking van *86-DOS* van Seattle Computer Products. Net als zijn voorganger CP/M was DOS volledig command-line-gestuurd zonder GUI of muisondersteuning.
* **1992 (Windows 3.1):** Introduceerde een grafische gebruikersinterface (GUI) met muis- en toetsenbordbediening, maar draaide nog steeds bovenop DOS als onderliggend besturingssysteem.
* **1995 (Windows 95):** De eerste Windows-versie die niet langer afhankelijk was van DOS als losstaand onderliggend OS, al bleef de DOS-opdrachtprompt behouden als standaard CLI.
* **Vandaag (PowerShell & CMD):** **PowerShell** heeft de klassieke Command Prompt grotendeels vervangen voor systeembeheer en automatisering. Toch blijft `cmd.exe` veelgebruikt voor snelle opdrachten, batchscripts en tijdens Red Team- of aanvalsanalyses waarbij ingebouwde systeemtools worden misbruikt (**"Living off the Land"** / LOLBins).
:::

### Windows CLI vs. Linux CLI
* **Overeenkomsten:** Commando's zoals `cd`, `echo`, `more` en `mkdir` bestaan in beide werelden (al verschillen hun switches: Windows gebruikt meestal `/` zoals `/s`, terwijl Linux `-` of `--` gebruikt).
* **Windows-specifieke beheertools:** Hulpprogramma's zoals `net`, `tasklist` en `sc` zijn specifiek ontworpen voor de Windows-architectuur (services, lokale SAM-accounts en SMB-shares).
* **Hoofdlettergevoeligheid:** Bestandspaden en commando-switches in Windows zijn over het algemeen **niet hoofdlettergevoelig** (`dir /S /P` is gelijk aan `dir /s /p`), met enkele uitzonderingen zoals `findstr` (dat standaard wel hoofdlettergevoelig zoekt).

## Commands

De commando's voor dit onderwerp staan in de referentiepagina's, met parameters en voorbeelden:

- [cmd](/scripting/cmd#cmd-cmd)
- [whoami](/scripting/cmd#cmd-whoami)
- [help](/scripting/cmd#cmd-help)
- [cd](/scripting/cmd#cmd-cd)
- [dir](/scripting/cmd#cmd-dir)
- [tree](/scripting/cmd#cmd-tree)
- [mkdir (of md)](/scripting/cmd#cmd-mkdir-of-md)
- [echo, type & Output Redirection (>, >>)](/scripting/cmd#cmd-echo-type-output-redirection)
- [copy, move & rename (of ren)](/scripting/cmd#cmd-copy-move-rename-of-ren)
- [del (of erase) & rmdir (of rd)](/scripting/cmd#cmd-del-of-erase-rmdir-of-rd)
- [findstr & find](/scripting/cmd#cmd-findstr-find)
- [doskey /history](/scripting/cmd#cmd-doskey-history)
- [systeminfo, tasklist, date & time](/scripting/cmd#cmd-systeminfo-tasklist-date-time)
- [sc & more](/scripting/cmd#cmd-sc-more)
- [net (share, user, localgroup, accounts)](/scripting/cmd#cmd-net-share-user-localgroup-accounts)
- [ipconfig, for /L Ping Sweep, ping, nslookup & netstat](/scripting/cmd#cmd-ipconfig-for-l-ping-sweep-ping-nslookup)

## Scenarios

### Scenario 1: Bestanden Zoeken, Filteren & Tellen via Pipes in CMD
Wanneer je op een Windows-systeem snel specifieke bestanden in een diepe mappenstructuur wilt opsporen zonder Verkenner te gebruiken:

1. **Genereer een kale lijst van alle paden en submappen:**

   <<< @/snippets/cmd/windows-cli-basics.bat#scenario-1-stap-1{cmd}
2. **Filter de uitvoer stapsgewijs met `findstr`:**

   <<< @/snippets/cmd/windows-cli-basics.bat#scenario-1-stap-2{cmd}

   ::: warning Valkuil
   Vergeet niet dat `findstr` hoofdlettergevoelig is; gebruik `findstr /i` als bestandsnamen hoofdletters kunnen bevatten.
   :::
3. **Tel het aantal gevonden overeenkomsten met `find /c`:**

   <<< @/snippets/cmd/windows-cli-basics.bat#scenario-1-stap-3{cmd}

### Scenario 2: Lokale Systeem- & Netwerkverkenning (Triage / Red Team "Living off the Land")
Een gestandaardiseerd overzicht om een Windows-host snel in kaart te brengen met uitsluitend ingebouwde CMD-tools:

1. **Controleer gebruikersidentiteit en systeemdetails:**

   <<< @/snippets/cmd/windows-cli-basics.bat#scenario-2-stap-1{cmd}
2. **Inventariseer lokale gebruikers, groepen, wachtwoordbeleid en gedeelde mappen:**

   <<< @/snippets/cmd/windows-cli-basics.bat#scenario-2-stap-2{cmd}

   ::: tip Aandachtspunt
   Let bij `net share` op standaard administratieve shares (`C$`, `IPC$`, `ADMIN$`) én eventuele niet-standaard shares die door beheerders zijn aangemaakt.
   :::
3. **Controleer actieve processen, services en netwerkverbindingen:**

   <<< @/snippets/cmd/windows-cli-basics.bat#scenario-2-stap-3{cmd}
4. **Voer lokale netwerkdiscovery uit op het actieve subnet:**

   <<< @/snippets/cmd/windows-cli-basics.bat#scenario-2-stap-4{cmd}

## References

* **Interne Commandoreferenties (SOC Analyst Map):**
  * Zie `CMD.md` voor het volledige, categorische overzicht van alle Windows Command Prompt-commando's, switches en permutaties.
  * Zie `PowerShell.md` en `BASH.md` voor de moderne PowerShell-cmdlets en Linux-equivalenten.
* **Officiële Documentatie & Security Referenties:**
  * [Microsoft Learn: Windows Commands Reference](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands) — Officiële documentatie voor alle `cmd.exe`-commando's en switches.
  * [LOLBAS Project (Living Off The Land Binaries, Scripts and Libraries)](https://lolbas-project.github.io/) — Overzicht voor SOC-analisten van ingebouwde Windows-tools (`cmd.exe`, `certutil.exe`, `net.exe`, `sc.exe`) en hoe deze door aanvallers kunnen worden misbruikt.

## Related

- [Verdacht Windows-systeem](/guides/windows-triage): een triage in vaste volgorde, met PowerShell en CMD naast elkaar.

*[SAM]: Security Account Manager: de lokale database met Windows-accounts en wachtwoordhashes
*[SMB]: Server Message Block: het protocol voor bestands- en printerdeling
