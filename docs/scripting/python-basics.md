---
outline: [2, 3]
---

# Python Basics

Python-syntax om snel een stuk tekst, een lijst of een bestand te verwerken. Interactief testen gaat in de REPL (`python3`), grotere stukken schrijf je als script.

## Quick reference

| Taak | Code |
| :--- | :--- |
| REPL starten en verlaten | `python3`, `exit()` |
| Type van een waarde | `type(x)` |
| Lengte | `len(x)` |
| Teken of item op index | `s[0]` |
| Deel van een string of lijst | `s[start:stop]` (stop niet inbegrepen) |
| Positie van een tekst | `s.find("woord")` |
| Hoofdletterongevoelig vergelijken | `a.lower() == b.lower()` |
| Aan een lijst toevoegen | `lijst.append(x)` |
| Invoer vragen | `antwoord = input("Vraag: ")` |
| Bestand regel per regel lezen | `with open('f.txt', 'r') as file:` |
| Regel aan een bestand toevoegen | `with open('f.txt', 'a') as file: file.write(x + "\n")` |
| Programma stoppen | `exit()` |

| Operator | Soort | Voorbeeld |
| :--- | :--- | :--- |
| `+ - * / **` | Rekenen (`**` is macht) | `2 ** 3` is `8` |
| `=` | Toewijzen | `x = 1` |
| `== != < >` | Vergelijken | `x == 1` |
| `in` | Lidmaatschap | `"dog" in my_list` |
| `+` op strings | Concatenatie | `"1" + "2"` is `"12"` |

## Commands

### REPL en variabelen {#repl}

<<< @/snippets/python/basics.py#py-repl{python}

Python is dynamisch getypeerd: het type volgt de waarde. Een variabele heet `my_integer`, maar wordt een `float` zodra je er `1.234` in zet.

### Strings en slicing {#strings}

<<< @/snippets/python/basics.py#py-strings{python}

::: tip Slicing
`s[start:stop:stap]`: `start` is inbegrepen, `stop` niet. `s[6:11]` geeft de tekens 6 tot en met 10. De stap is standaard 1. Een index buiten de string geeft een fout (`s[11]` bij 11 tekens), een slice niet.
:::

### Lijsten, lussen en voorwaarden {#lijsten}

<<< @/snippets/python/basics.py#py-lists{python}

Inspringing bepaalt wat bij de lus of de `if` hoort. Gebruik overal hetzelfde aantal spaties. In de REPL sluit een lege regel (twee keer Enter) het blok af.

## Scripts {#scripts}

### Zoeken en bewaren in een bestand {#script-names}

<<< @/snippets/python/basics.py#py-names{python}

| Regel | Wat ze doet |
| :--- | :--- |
| `with open('names.txt', 'r') as file:` | Opent het bestand om te lezen en sluit het vanzelf na het blok |
| `line.strip()` | Haalt het regeleinde weg |
| `exit()` na een treffer | Stopt, zodat de melding "niet gevonden" niet ook verschijnt |
| `open(..., "a")` | Voegt achteraan toe, zodat de lijst bewaard blijft tussen twee runs |

Zonder bestand begint de lijst bij elke run opnieuw: wat `append` toevoegde, is na het script weg.

### Functies {#functies}

<<< @/snippets/python/basics.py#py-function{python}

| Deel | Betekenis |
| :--- | :--- |
| `def` | Maakt een functie |
| `capitalize` | Naam van de functie |
| `(text)` | Parameter |
| `"""..."""` | Docstring: uitleg over de functie |
| `return` | De waarde die de functie teruggeeft |

::: warning Fouten in de cursusvoorbeelden
- De docstring begint met `'''` en eindigt met `"""`. Dat geeft een syntaxfout; begin en einde moeten gelijk zijn.
- `with open(names.txt,"a")` mist de aanhalingstekens rond de bestandsnaam.
- `"/n"` is geen regeleinde; dat is `"\n"`.
:::

### Commentaar {#commentaar}

<<< @/snippets/python/basics.py#py-comments{python}

## SOC use

- Een lijst IOC's (IP-adressen, hashes) uit een bestand lezen, normaliseren met `.strip()` en `.lower()` en vergelijken met een export uit een log gaat met precies deze bouwstenen.
- `.find()` en slicing halen een veld uit een logregel zonder dat je de hele regel moet ontleden.
- Python staat op de meeste Linux-systemen. Een onbekend `.py`-script dat net uitgevoerd werd in `/tmp` of een homemap is het bekijken waard.

## Concepts

### Kenmerken

Python is een geïnterpreteerde taal: de code wordt regel per regel uitgevoerd, zonder aparte compileerstap zoals bij C. De syntax is gemaakt om leesbaar te zijn.

| Begrip | Betekenis |
| :--- | :--- |
| **Variabele** | Een naam voor een waarde: `x = 1` |
| **Type** | Getallen (`int`, `float`), strings, lijsten, tuples, dictionaries |
| **Functie** | Een blok code met een naam dat je opnieuw kunt aanroepen |
| **Methode** | Een functie die bij een object hoort: `name.upper()` |
| **Lus** | Herhaalt code voor elk item: `for x in lijst:` |
| **If/else** | Kiest op basis van een test |

### REPL of script

In de REPL (*Read-Eval-Print Loop*) wordt elke regel gelezen, uitgevoerd en het resultaat getoond: goed om syntax te testen. In scriptmodus schrijf je het hele programma in een editor, zoals Visual Studio Code (`code` start het vanuit de terminal), en voer je het in één keer uit.

### Toepassingen

Webontwikkeling (Flask, Django), data-analyse (Pandas, NumPy, Matplotlib), machine learning (scikit-learn, TensorFlow) en security: netwerken scannen, webpagina's scrapen, pakketten decoderen en verkenning automatiseren.

## Related

- [BASH Scripting Basics](/scripting/bash-scripting-basics): voor taken die vooral uit bestaande commando's bestaan.
- [PowerShell Basics](/scripting/powershell-basics): scripting op Windows.

## References

* **Interne referenties:** [BASH Scripting Basics](/scripting/bash-scripting-basics), [PowerShell Basics](/scripting/powershell-basics)
* **Officiële documentatie:** [The Python Tutorial](https://docs.python.org/3/tutorial/index.html), [Reading and Writing Files](https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files), [Common sequence operations (slicing)](https://docs.python.org/3/library/stdtypes.html#common-sequence-operations)

*[IOC]: Indicator of Compromise: een aanwijzing voor een inbreuk, zoals een hash, IP-adres of domein
*[REPL]: Read-Eval-Print Loop: de interactieve Python-shell die elke regel meteen uitvoert
