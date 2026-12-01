---
outline: [2, 3]
---

# Access Control

Access control bepaalt wie met welke rechten bij welke resource mag. Het is de basis van het *least privilege*-principe en de eerste plek om te kijken bij misbruik van rechten.

## Quick reference

**ACE = SID + machtiging.** Alle ACE's samen op een object vormen de **ACL**.

### icacls-notatie

| Code | Betekenis |
| :--- | :--- |
| `(OI)` | *Object Inherit*: bestanden in de map erven deze ACE |
| `(CI)` | *Container Inherit*: submappen erven deze ACE |
| `(IO)` | *Inherit Only*: geldt niet voor de map zelf, enkel voor wat eronder wordt aangemaakt |
| `(I)` | Overgeërfd van de bovenliggende map (geen expliciete ACE) |
| `F` | Full control |
| `M` | Modify |
| `RX` | Read & Execute |
| `R` / `W` | Read / Write |
| `AD` / `WD` | Append data (submappen maken) / Write data (bestanden maken) |

Voorbeeld uit het lab na het verplaatsen van een map naar `C:\`:

```text
Leadership EC2AMAZ-...\Leaders:(OI)(CI)(M)          <- expliciet, meeverhuisd
           BUILTIN\Users:(I)(OI)(CI)(RX)            <- overgeërfd van C:\
           CREATOR OWNER:(I)(OI)(CI)(IO)(F)         <- maker krijgt Full op eigen bestanden
```

### Kopiëren en verplaatsen

| Actie | Volume | Expliciete rechten |
| :--- | :--- | :--- |
| Kopiëren | Zelfde | Blijven |
| Kopiëren | Ander | Blijven |
| Verplaatsen | Zelfde | Blijven |
| Verplaatsen | **Ander** | **Verloren**, erft van de nieuwe bovenliggende map |

Overgeërfde rechten van de oude map gaan bij kopiëren en verplaatsen altijd verloren; het object erft opnieuw van de nieuwe bovenliggende map.

### Labcommando's

::: code-group

<<< @/snippets/cmd/access-control.bat#ac-lab{cmd} [Lab]

<<< @/snippets/cmd/access-control.bat#icacls{cmd} [icacls]

:::

## Concepts

### Subject, object en ACE

- **Subject:** wie toegang vraagt (gebruiker, groep of computer), herkenbaar aan een **SID** (*Security Identifier*).
- **Object:** waartoe toegang gevraagd wordt (bestand, map, ...).
- **ACE** (*Access Control Entry*): koppelt één SID aan één machtiging, bijvoorbeeld "John: Allow Read".
- **ACL** (*Access Control List*): de volledige lijst van ACE's op een object.

Access control gebeurt **na** authenticatie: eerst wordt vastgesteld wie je bent, daarna wat je mag.

### Autorisatiemodellen

| Model | Kenmerk | Gebruik |
| :--- | :--- | :--- |
| **MAC** (*Mandatory*) | Strenge labels voor classificatie en categorie, de beheerder bepaalt | Overheid en defensie |
| **DAC** (*Discretionary*) | De eigenaar wijzigt rechten per object | Standaard in Windows NTFS en Linux |
| **RBAC** (*Role-Based*) | Rechten gekoppeld aan functierollen, meestal via groepen | Bedrijfsomgevingen |

- **MAC:** subject en object krijgen elk twee labels (classificatie en categorie). Die moeten overeenkomen. Een bestand "hoog / top secret" is enkel leesbaar voor subjects met die clearance. Buiten overheid en leger zelden gebruikt.
- **DAC:** subjects krijgen rechtstreeks rechten op objecten via ACE's.
- **RBAC:** een SID op zich heeft geen rechten; de rol (in Windows een groep) krijgt de ACE's. Gebruikers zomaar in groepen steken is nog geen RBAC: de groepen moeten **functies** voorstellen. Werkt het best met duidelijk afgebakende jobrollen.

### De drie A's

1. **Authenticatie:** vaststellen wie je bent.
2. **Autorisatie:** bepalen wat je mag.
3. **Accounting:** vastleggen wat je gedaan hebt.

### Windows-machtigingen

Windows heeft zes standaardmachtigingen, elk in te stellen als **Allow** of **Deny**:

| Machtiging | Betekenis |
| :--- | :--- |
| **Full Control** | Volledig beheer, inclusief rechten wijzigen |
| **Modify** | Lezen, schrijven, uitvoeren en verwijderen |
| **Read & Execute** | Lezen en uitvoeren |
| **List Folder Contents** | Inhoud van een map bekijken (enkel op mappen) |
| **Read** / **Write** | Alleen lezen of alleen schrijven |

Daarnaast bestaan er 14 **geavanceerde machtigingen** (zoals *Traverse folder / execute file*). Die aanpassen leidt snel tot moeilijk te ontwarren knopen; blijf zoveel mogelijk bij de zes standaardmachtigingen.

::: warning Voorrangsregels
- Een expliciete **Deny** wint altijd van **Allow**.
- Rechten worden **overgeërfd** van de bovenliggende map, tenzij overerving is uitgeschakeld.
- De effectieve rechten van een gebruiker zijn de som van alle groepen waar die lid van is.
:::

::: tip Vermijd Deny
Heeft John *Allow Modify* maar *Deny Read*, dan kan hij het bestand niet openen om het te wijzigen. Deny heeft vaak onverwachte gevolgen. Een recht gewoon niet toekennen is meestal beter.
:::

### Overerving

ACE's op een bovenliggende map stromen door naar submappen en bestanden. Heeft John *Allow Read* op `C:\Documents`, dan heeft hij dat ook op alles wat eronder wordt aangemaakt. Zie de tabel [Kopiëren en verplaatsen](#kopieren-en-verplaatsen) voor wat er gebeurt bij het verhuizen van objecten.

- Een overgeërfde ACE (`(I)`) kan je niet rechtstreeks verwijderen. Schakel eerst overerving uit via **Advanced > Disable inheritance** en kies daarbij om de bestaande regels te **kopiëren** (`icacls <map> /inheritance:d`). Daarna worden ze expliciet en kan je ze verwijderen.
- Bij uitschakelen moet je kiezen: de huidige regels kopiëren of met een lege ACL starten.

### Security tab, icacls en Effective Access

| Hulpmiddel | Waarvoor |
| :--- | :--- |
| **Security tab** (Properties) | Volledige ACL van één object bekijken en aanpassen |
| **Advanced Security Settings** | Overerving uitschakelen, geavanceerde machtigingen |
| **Effective Access** (in Advanced) | Berekende rechten van één gebruiker, groep of apparaat, inclusief groepslidmaatschappen |
| **icacls** | ACL's tonen, kopiëren of wijzigen, ook recursief over alle onderliggende objecten (`/t`). Ideaal om rechten te valideren |

### Traverse en pinholes

Een gebruiker die rechten heeft op `Hall_of_Justice\Leadership` maar niet op `Hall_of_Justice` zelf, kan de submap niet bereiken: er is geen pad. Een *Traverse folder*-recht op de bovenliggende map lost dat op, maar elke nieuwe aanvraag opent zo een extra **pinhole** in het model. Beter: verplaats de map naar een plek waar de gebruiker al net genoeg rechten heeft op de bovenliggende map (in het lab `C:\`) en pas daar de rechten aan.

### Linux-rechten

`chmod 750` leest als eigenaar `rwx`, groep `r-x`, anderen `---`. Een uitgebreider overzicht staat bij [Linux File System](/linux/linux-file-system-basics).

```mermaid
flowchart TD
    A["Toegangsverzoek"] --> B{"Expliciete Deny<br/>voor gebruiker of groep?"}
    B -- ja --> X["Toegang geweigerd"]
    B -- nee --> C{"Allow voor<br/>gebruiker of groep?"}
    C -- ja --> Y["Toegang verleend"]
    C -- nee --> X
```

## Commands

Parameters en uitleg staan in de referenties: [icacls](/scripting/cmd#cmd-icacls), [tree](/scripting/cmd#cmd-tree), [Get-Acl](/scripting/powershell#ps-get-acl-get-localgroupmember) en [chmod, chown & getfacl](/scripting/bash#sh-permissies).

::: code-group

<<< @/snippets/cmd/access-control.bat#icacls{cmd} [icacls]

<<< @/snippets/cmd/access-control.bat#ac-lab{cmd} [Lab]

<<< @/snippets/ps/access-control.ps1#acl{powershell} [Get-Acl]

<<< @/snippets/bash/file.sh#permissions{bash} [chmod]

:::

## SOC use

- Onverwachte wijzigingen in rechten op systeemmappen kunnen wijzen op persistence.
- Leden van `Administrators` of `Domain Admins` horen op een korte, bekende lijst te staan.
- `BUILTIN\Users` met overgeërfde rechten op een gevoelige map betekent dat **elke** lokale gebruiker erbij kan. Controleer na het verplaatsen van mappen altijd met `icacls`.
- Gebruik **Effective Access** om te bevestigen wat een account echt kan, in plaats van de groepen manueel op te tellen.
- Zie [Windows Services](/windows/windows-services) voor misbruik van servicepaden en [Active Directory](/windows/active-directory-basics) voor groepsstrategie (AGDLP).

## Related

- [Windows File System](/windows/windows-file-system-basics)
- [Linux File System](/linux/linux-file-system-basics)
- [Active Directory](/windows/active-directory-basics)
- [Group Policy](/windows/group-policy-basics)

## References

- [icacls (Microsoft Learn)](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls)

*[AGDLP]: Accounts, Global groups, Domain Local groups, Permissions: de aanbevolen volgorde om rechten via groepen toe te kennen
*[DAC]: Discretionary Access Control: de eigenaar bepaalt de rechten
*[MAC]: Mandatory Access Control: labels voor classificatie en categorie bepalen de toegang
*[NTFS]: Het standaard bestandssysteem van Windows, met ACL's en Alternate Data Streams
*[RBAC]: Role-Based Access Control: rechten volgen uit functierollen
*[SID]: Security Identifier: unieke identificatie van een gebruiker, groep of computer in Windows
*[ACE]: Access Control Entry: één SID gekoppeld aan één machtiging

*[ACL]: Access Control List: de lijst van ACE's op een bestand, map of ander object
