---
outline: [2, 3]
---

# Active Directory Basics

De opbouw van Active Directory, het opzetten van een domein en het beheren van OU's, gebruikers en groepen.

## Quick reference

| Niveau | Rol |
| :--- | :--- |
| **Forest** | Hoogste niveau en **security boundary**. Gedeeld schema, global catalog en configuratie |
| **Tree** | Domeinen onder één DNS-naamruimte (`cybrary.it`, `eu.cybrary.it`) |
| **Domain** | Administratieve grens met eigen AD-database |
| **OU** | Logische map voor users, groups en computers; GPO's koppelbaar |
| **Container** | Standaardmap zoals *Users*; **geen** GPO's koppelbaar |

| Groepsscope | Bevat | Gebruik |
| :--- | :--- | :--- |
| **Global** | Accounts en groepen uit hetzelfde domein | Gebruikers per functie |
| **Domain Local** | Accounts en groepen | Rechten op resources |
| **Universal** | Accounts en groepen uit elk domein van het forest | Pas nodig bij meerdere domeinen |

**AGDLP:** Accounts → Global → Domain Local → Permissions.

### Namen van één gebruiker

| ADUC-veld | PowerShell-parameter | Voorbeeld |
| :--- | :--- | :--- |
| First name | `-GivenName` | `Lex` |
| Last name | `-Surname` | `Luthor` |
| Full name | `-Name` | `Lex Luthor` |
| User logon name | `-UserPrincipalName` | `lex.luthor@legionofdoom.local` |
| User logon name (pre-Windows 2000) | `-SamAccountName` | `LEGIONOFDOOM\lex.luthor` |
| *(locatie)* | `-Path` | `OU=Hall of Doom,DC=legionofdoom,DC=local` |

### Labcommando's

::: code-group

<<< @/snippets/ps/windows-active-directory.ps1#ad-install-windowsfeature{powershell} [Installeren]

<<< @/snippets/ps/windows-active-directory.ps1#ad-install-addsforest{powershell} [Forest]

<<< @/snippets/ps/windows-active-directory.ps1#ad-get-addomain{powershell} [Domein]

<<< @/snippets/ps/windows-active-directory.ps1#ad-new-adorganizationalunit-get-adorganizat{powershell} [OU]

<<< @/snippets/ps/windows-active-directory.ps1#ad-new-aduser-get-aduser{powershell} [User]

<<< @/snippets/ps/windows-active-directory.ps1#ad-new-adgroup-get-adgroup-add-adgroupmembe{powershell} [Groep]

:::

GUI: `dsa.msc` opent **Active Directory Users and Computers** (ADUC). Zie [dsa.msc & servermanager](/scripting/cmd#cmd-dsa-msc-servermanager).

## Concepts

### Kerncomponenten van Active Directory

```mermaid
flowchart TD
    F["Forest<br/>security boundary"] --> D1["Domein: legionofdoom.local"]
    F --> D2["Extra domein of tree"]
    D1 --> DC["Domain Controllers"]
    D1 --> OU1["OU: Hall of Doom"]
    OU1 --> U["Gebruikers"]
    OU1 --> G["Groepen"]
    OU1 --> C["Computers"]
```
* **Active Directory (AD):** Een hiërarchische, gecentraliseerde database die informatie opslaat over objecten op het netwerk — zoals **users**, **groups** en **computers** — om gebruikers te identificeren en gecontroleerde toegang tot netwerkbronnen te verlenen.
* **Domain Controller (DC):** Een Windows Server waarop de **Active Directory Domain Services (AD DS)**-rol draait en die authenticatie- en autorisatiediensten levert aan gebruikers en computers binnen het domein.
* **Forest (Het hoogste niveau & Security boundary):**
  * De eerste installatie van Active Directory creëert automatisch een **forest**: het hoogste niveau in de AD-hiërarchie.
  * **Ultimate Security Boundary:** Een forest vormt de ultieme security boundary (niet het domein!). Beheerdersrechten gelden niet automatisch buiten het forest, tenzij er expliciet een *Forest Trust* wordt opgezet.
  * **Transitive Trusts:** Alle domeinen binnen hetzelfde forest vertrouwen elkaar automatisch via **transitieve vertrouwensrelaties** (*transitive trust relationships*), waardoor authenticatie tussen domeinen naadloos verloopt.
  * **Gedeelde onderdelen binnen een forest:** Alle domeinen in een forest delen hetzelfde **Schema** (de blauwdruk van alle mogelijke objecttypen en hun attributen), dezelfde **Global Catalog** en dezelfde **Configuration Container**.
* **Domain (Administratieve grens):**
  * Een logische groepering binnen een forest die fungeert als **administratieve grens** (*administrative boundary*).
  * Elk domein beheert zijn eigen AD-database, groepsbeleid (GPO's), wachtwoordbeleid en beveiligingsinstellingen. Meerdere domeinen binnen een forest vormen samen een boomstructuur onder een gedeelde DNS-naamruimte (bijv. `cybrary.it`, `eu.cybrary.it` en `sa.cybrary.it`).
* **Organizational Units (OUs) vs. Standaard Containers:**
  * Een domein wordt onderverdeeld in **Organizational Units (OUs)** om de structuur van een organisatie (afdelingen, locaties, rollen) logisch weer te geven.
  * **Cruciaal verschil:** Standaard aangemaakte mappen in AD (zoals *Users* en *Computers*) zijn **Containers**, geen OU's. **Group Policy Objects (GPO's) kunnen niet rechtstreeks aan Containers worden gekoppeld**, maar wél aan **OUs**. Plaats nieuwe gebruikers en computers daarom altijd in zelf aangemaakte OU's.

### De Symbiotische Relatie tussen Active Directory en DNS
* **DNS als fundament van AD:** Domain Name System (DNS) is geen optionele extra dienst, maar diep verweven met de werking van Active Directory. Clients en Domain Controllers gebruiken DNS (specifiek DNS SRV-records) om elkaar te vinden en te authenticeren.
::: tip Troubleshooting-vuistregel
Op tijdsynchronisatieproblemen (Kerberos-tijdsverschil > 5 minuten) na, zijn **vrijwel alle storingen in Active Directory terug te voeren op een verkeerd geconfigureerde DNS**.
:::

### Active Directory Groepen & Best Practice: AGDLP

```mermaid
flowchart LR
    A["Accounts"] --> G["Global Groups<br/>op functie"]
    G --> DL["Domain Local Groups<br/>op resource"]
    DL --> P["Permissions<br/>op de resource"]
```
* **Twee groepscategorieën:**
  1. **Distribution Groups:** Uitsluitend bedoeld voor e-maildistributielijsten (bijv. in combinatie met Microsoft Exchange); kunnen niet worden gebruikt om toegangsrechten toe te wijzen.
  2. **Security Groups:** De primaire manier om machtigingen op netwerkbronnen (mappen, printers, shares) toe te kennen.
* **De drie groepsscopes:**
  * **Universal Groups:** Kunnen gebruikers en groepen bevatten uit **elk domein** binnen het gehele forest.
  * **Global Groups:** Kunnen gebruikers en groepen bevatten uit **hetzelfde domein** (worden gebruikt om gebruikers met vergelijkbare functies te groeperen).
  * **Domain Local Groups:** Worden gebruikt om daadwerkelijk **toegangsrechten (permissies)** toe te wijzen aan bronnen binnen dat specifieke domein.
* **Het AGDLP-principe (Microsoft Best Practice):**
  * **A**ccounts (gebruikers) → worden lid van **G**lobal Groups (functierollen) → worden lid van **D**omain **L**ocal Groups (toegangsgroepen op een bron) → krijgen **P**ermissions (machtigingen zoals *Modify* of *Read* op een map of share).
  * Dit voorkomt een onbeheersbaar web van directe gebruikersrechten op mappen en servers.

* In productie zie je vaak dat gebruikers of Global groups rechtstreeks rechten krijgen. Dat werkt, maar groeit uit tot een onbeheersbaar kluwen.
* Met één domein per forest zijn Universal groups niet nodig.

### Domain controller installeren

* Elke Windows Server-versie kan gepromoveerd worden; gebruik bij voorkeur de nieuwste en voorzie genoeg CPU en geheugen.
* Twee stappen: eerst de rol **AD DS** installeren (Server Manager > *Add Roles and Features*, of `Install-WindowsFeature`), daarna de server **promoveren** (melding *Promote this server to a domain controller*, of `Install-ADDSForest`).
* Bij een nieuw forest geef je de **root domain name** (bijvoorbeeld `superfriends.local`) en een **DSRM-wachtwoord** op, nodig om AD te herstellen of te repareren.
* De **NetBIOS-naam** wordt automatisch afgeleid (`SUPERFRIENDS`) en is maximaal 15 tekens. Houd daar rekening mee bij het kiezen van de domeinnaam.
* Standaardpaden: database en logs in `C:\Windows\NTDS`, SYSVOL in `C:\Windows\SYSVOL`.
* Na de installatie herstart de server; een nieuwe DC kan tot 5 minuten nodig hebben.

### Distinguished Name

Een **DN** beschrijft de plaats van een object in de directory, van specifiek naar algemeen: `OU=Hall of Doom,DC=legionofdoom,DC=local`. `Get-ADDomain` toont de DN van het domein (`DC=legionofdoom,DC=local`). Spaties in OU-namen zijn toegestaan.

::: info Kleine fout in de cursus
De laatste stap laat je `C:\Users\cybrary\Desktop` typen om naar het bureaublad te gaan. Dat werkt pas met `cd` ervoor: `cd C:\Users\cybrary\Desktop`.
:::

## SOC use

* Nieuwe accounts, groepslidmaatschappen (zeker van admin-groepen) en nieuwe OU's zijn gebeurtenissen om te volgen.
* Massale opvragingen van gebruikers en groepen (`Get-ADUser`, `Get-ADGroupMember`) kunnen AD-enumeratie door een aanvaller zijn.
* Een forest is de echte security boundary: een gecompromitteerde domain admin in één domein bedreigt het hele forest.

## Commands

De commando's voor dit onderwerp staan in de referentiepagina's, met parameters en voorbeelden:

- [dsa.msc & servermanager](/scripting/cmd#cmd-dsa-msc-servermanager)
- [Install-WindowsFeature](/scripting/powershell#ps-install-windowsfeature)
- [Install-ADDSForest](/scripting/powershell#ps-install-addsforest)
- [Get-ADDomain](/scripting/powershell#ps-get-addomain)
- [New-ADOrganizationalUnit & Get-ADOrganizationalUnit](/scripting/powershell#ps-new-adorganizationalunit-get-adorganizat)
- [New-ADUser & Get-ADUser](/scripting/powershell#ps-new-aduser-get-aduser)
- [New-ADGroup, Get-ADGroup, Add-ADGroupMember & Get-ADGroupMember](/scripting/powershell#ps-new-adgroup-get-adgroup-add-adgroupmembe)

## Scenarios

### Scenario 1: Een Nieuw AD Forest & Domain Controller Opzetten via PowerShell
Het geautomatiseerd uitrollen van een nieuw Active Directory-domein (`legionofdoom.local`) inclusief DNS op een schone Windows Server:

1. **Installeer de AD DS-rol en beheertools:**

   <<< @/snippets/ps/windows-active-directory.ps1#scenario-1-stap-1{powershell}
2. **Promoveer de server tot Domain Controller van een nieuw forest:**

   <<< @/snippets/ps/windows-active-directory.ps1#scenario-1-stap-2{powershell}
   * Voer tweemaal het DSRM-herstelwachtwoord in. De server herstart hierna automatisch (dit duurt tot 5 minuten).

   ::: warning Alleen voor de lab-omgeving
   In de oefening is het wachtwoord `P@ssw0rd!`. Gebruik dat nooit buiten een lab: kies in productie een sterk, uniek DSRM-wachtwoord en bewaar het veilig.
   :::
3. **Verifieer na herstart de domeinconfiguratie:**

   <<< @/snippets/ps/windows-active-directory.ps1#scenario-1-stap-3{powershell}
   * Controleer de `DistinguishedName` (`DC=legionofdoom,DC=local`) en controleer of de DNS- en AD-services draaien.

### Scenario 2: OU's, Gebruikers en Security Groups Inrichten (PowerShell vs. ADUC GUI)
Het bouwen van een gestructureerde organisatie-eenheid met gebruikers en beveiligingsgroepen:

1. **Via PowerShell (snel en reproduceerbaar):**

   <<< @/snippets/ps/windows-active-directory.ps1#scenario-2-stap-1{powershell}
2. **Via Active Directory Users and Computers (`dsa.msc`):**
   * Start `dsa.msc`, klik met rechts op het domein (`superfriends.local`) → **New → Organizational Unit** (`Hall of Justice`).
   * Klik met rechts op de OU `Hall of Justice` → **New → User** (`bruce.wayne`) en stel het wachtwoord in.
   * Klik met rechts op de OU `Hall of Justice` → **New → Group** (`Heroes`, Scope: *Global*, Type: *Security*), open de eigenschappen van de groep en voeg `Bruce Wayne` toe op het tabblad **Members**.

## References

* **Interne Commandoreferenties (SOC Analyst Map):**
  * Zie `PowerShell.md` voor alle `ActiveDirectory`-cmdlets (`Install-ADDSForest`, `Get-ADDomain`, `New-ADOrganizationalUnit`, `New-ADUser`, `New-ADGroup`, `Add-ADGroupMember`, `Get-ADGroupMember`).
  * Zie `CMD.md` voor het openen van de ADUC-console (`dsa.msc`).
* **Officiële Documentatie & Security Referenties:**
  * [Microsoft Learn: Active Directory Domain Services Overview](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview) — Officiële documentatie over Forests, Domeinen, Schema's en Global Catalogs.
  * [Microsoft Learn: Active Directory PowerShell Module](https://learn.microsoft.com/en-us/powershell/module/activedirectory/) — Volledige cmdlet-referentie voor AD-beheer en automatisering.
  * <Badge type="danger" text="MITRE" /> [MITRE ATT&CK TA0006 / TA0007: Active Directory Discovery & Credential Access](https://attack.mitre.org/) — Overzicht van hoe SOC-analisten verdachte AD-enumeratie (zoals massale `Get-ADUser` / `Get-ADGroupMember`-queries) herkennen.

*[AGDLP]: Accounts, Global groups, Domain Local groups, Permissions: de aanbevolen volgorde om rechten via groepen toe te kennen
*[DC]: Domain Controller: de server die authenticatie en de AD-database beheert
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[DSRM]: Directory Services Restore Mode: de herstelmodus van een domain controller, met een eigen wachtwoord
*[GPO]: Group Policy Object: een verzameling instellingen die centraal wordt afgedwongen
*[OU]: Organizational Unit: een container in Active Directory waaraan beleid kan worden gekoppeld
