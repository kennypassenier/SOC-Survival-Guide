---
outline: [2, 3]
---

# PowerShell Basics

De basis van PowerShell: cmdlets vinden, objecten door de pipeline sturen en kleine scripts schrijven. Alle cmdlets met hun parameters staan in de [PowerShell-referentie](/scripting/powershell).

## Quick reference

| Taak | Commando |
| :--- | :--- |
| Hoeveel cmdlets zijn er? | `Get-Command -Type Cmdlet \| Measure-Object \| Select-Object Count` |
| Hulp en voorbeelden | `Get-Help <cmdlet> -Examples` |
| Helpbestanden bijwerken | `Update-Help` |
| Aliassen van een cmdlet | `Get-Alias -Definition <cmdlet>` |
| Wat kan dit object? | `<object> \| Get-Member` |
| Type van een variabele | `$var.GetType()` |
| Filteren | `Get-Service \| Where-Object Status -EQ Running` |
| Sorteren | `Get-ChildItem \| Sort-Object LastWriteTime` |
| Tellen | `... \| Measure-Object` |
| Eén eigenschap tonen | `... \| Select-Object Count` of `$users.Name` |
| Op een ander systeem | `Invoke-Command -ComputerName <computer> -ScriptBlock {...}` |
| Module installeren | `Install-Module <module>` |

| Begrip | Betekenis |
| :--- | :--- |
| **Cmdlet** | Een PowerShell-commando in de vorm *werkwoord-zelfstandig naamwoord*: `Get-Location`, `Set-Location` |
| **Alias** | Een korte naam die naar een cmdlet wijst: `cd` wijst naar `Set-Location`, niet omgekeerd |
| **Object** | Alles is een object: uitvoer, variabelen, zelfs getallen. Objecten hebben eigenschappen (`.Length`) en methoden (`.Contains()`) |
| **Pipeline** | `\|` geeft objecten (geen tekst) door aan de volgende cmdlet |
| **Variabele** | Begint met `$`. Het type wordt afgeleid: `$a = 1` is een `Int32` |
| **Array** | Een lijst; element 0 is het eerste: `$Hello[0]` of `$Hello.Item(0)` |

## Commands

### Cmdlets ontdekken {#ontdekken}

<<< @/snippets/ps/basics.ps1#basics-discovery{powershell}

<<< @/snippets/ps/basics.ps1#basics-aliases{powershell}

::: tip Hoofdletters
PowerShell is niet hoofdlettergevoelig. `get-childitem` werkt net zo goed als `Get-ChildItem`.
:::

### Objecten en de pipeline {#pipeline}

<<< @/snippets/ps/basics.ps1#basics-variables{powershell}

<<< @/snippets/ps/basics.ps1#basics-pipeline{powershell}

### Navigeren en bestanden {#bestanden}

::: code-group

<<< @/snippets/ps/basics.ps1#basics-navigation{powershell} [Navigeren]

<<< @/snippets/ps/basics.ps1#basics-files{powershell} [Bestanden en mappen]

<<< @/snippets/ps/basics.ps1#basics-arrays{powershell} [Arrays]

:::

::: danger Remove-Item -Recurse -Force
Verwijdert een map met alle inhoud, ook verborgen en alleen-lezen bestanden, zonder te vragen. Controleer het pad met `Test-Path` en `Get-ChildItem` voor je het uitvoert.
:::

### Informatie verzamelen {#informatie}

::: code-group

<<< @/snippets/ps/basics.ps1#basics-system-info{powershell} [Systeem]

<<< @/snippets/ps/basics.ps1#basics-accounts{powershell} [Accounts]

<<< @/snippets/ps/basics.ps1#basics-logs{powershell} [Processen, services, logs]

:::

::: info Get-EventLog is verouderd
`Get-EventLog` gebruikt een verouderde API en leest alleen de klassieke logs. Gebruik voor nieuw werk [Get-WinEvent](/scripting/powershell#ps-get-winevent).
:::

### Op andere systemen {#remote}

<<< @/snippets/ps/basics.ps1#basics-remote{powershell}

Niet elke cmdlet heeft `-ComputerName`. `Invoke-Command` werkt altijd en is sneller. Je hebt rechten nodig om PowerShell op de andere systemen uit te voeren.

## Scripts {#scripts}

Schrijf scripts in een editor en bewaar ze als `.ps1`. Een lus loopt over een array met `Foreach`, een voorwaarde gebruikt `If`/`Else`.

### Ping-script {#script-ping}

<<< @/snippets/ps/basics.ps1#script-ping{powershell}

`-Quiet` maakt van de uitvoer van `Test-Connection` een `True` of `False`, wat `If` direct kan gebruiken. Zonder `-Quiet` geeft een host die niet antwoordt een foutmelding.

### Accountaudit {#script-account-audit}

<<< @/snippets/ps/basics.ps1#script-account-audit{powershell}

Uitbreiden kan met een lus over computernamen en de uitvoer naar een tekstbestand voor de audit.

### Editors {#editors}

| Editor | Opmerking |
| :--- | :--- |
| **Visual Studio Code** met de PowerShell-extensie | De aanbevolen editor, ook voor PowerShell 7 |
| **Windows PowerShell ISE** | Krijgt geen nieuwe functies meer en werkt niet met PowerShell 6 en later. Een niet-bewaard script wordt eerst volledig herhaald in de uitvoer; bewaar voor je test |
| **Notepad, Notepad++** | Volstaat voor kleine scripts |

## SOC use

- Tel mislukte aanmeldingen (event ID 4625) op meerdere systemen tegelijk met `Invoke-Command`, in plaats van op elk systeem apart aan te melden.
- De accountaudit toont ingeschakelde gebruikers en groepsleden. Een onbekend account in **Administrators** is een bevinding.
- `Install-Module` haalt code uit de PowerShell Gallery. Die is niet van Microsoft zelf; beoordeel een module voor je hem op een productiesysteem installeert.
- Een aanvaller gebruikt dezelfde cmdlets voor verkenning. Veel `Get-LocalUser`, `Get-LocalGroupMember` en `Get-CimInstance` kort na elkaar van een onverwacht account is verdacht.

## Concepts

### Waarom PowerShell

Voor PowerShell hadden Windows-beheerders batchbestanden in CMD, VBScript en WMI, elk met eigen regels. PowerShell (2006) bracht één omgeving voor automatisering en beheer. Het verschil met BASH: de pipeline geeft objecten door in plaats van tekst. Je filtert dus op eigenschappen (`Status -EQ Running`) in plaats van op kolommen in tekst te knippen.

Dit schema toont hoe een pipeline objecten stap voor stap verkleint tot het antwoord.

```mermaid
flowchart LR
    A["Get-Command -Type Cmdlet"] -- "objecten" --> B["Measure-Object"]
    B -- "één meetobject" --> C["Select-Object Count"]
    C --> D["Alleen het aantal"]
```

## Related

- [PowerShell-referentie](/scripting/powershell): elke cmdlet met parameters.
- [BASH Scripting Basics](/scripting/bash-scripting-basics): dezelfde ideeën in BASH, met tekst in plaats van objecten.
- [Patching](/security/patching-basics): de module PSWindowsUpdate.
- [Windows-triage](/guides/windows-triage): PowerShell in een onderzoek.

## References

* **Interne referenties:** [PowerShell-referentie](/scripting/powershell), [Equivalenten per taak](/scripting/)
* **Officiële documentatie:** [Get-EventLog (opmerking over Get-WinEvent)](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-eventlog?view=powershell-5.1), [Windows PowerShell ISE](https://learn.microsoft.com/en-us/powershell/scripting/windows-powershell/ise/introducing-the-windows-powershell-ise), [Invoke-Command](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/invoke-command)

*[ISE]: Integrated Scripting Environment: de oudere PowerShell-editor van Windows
*[VBScript]: Visual Basic Script: oudere scripttaal voor Windows
*[WMI]: Windows Management Instrumentation: het raamwerk om Windows-systemen te bevragen en te beheren
