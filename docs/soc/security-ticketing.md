---
outline: [2, 3]
---

# Security Ticketing

Een security ticket is het werkdocument rond een of meer alerts. De lijst met open tickets is de werkqueue van Tier 1- en Tier 2-analisten. Voorbeeldplatform: TheHive, waar een ticket een **case** heet.

## Quick reference

### Afsluiten: welke status, welke actie

| Situatie | Status (TheHive) | Actie | Documenteer |
| :--- | :--- | :--- | :--- |
| TTP gebeurde, was **succesvol**, impact gezien | In Progress | **Escalate** | Waarom succesvol, getroffen accounts. Voer vooraf goedgekeurde containment uit (account uitschakelen, wachtwoord resetten) |
| TTP gebeurde, **niet succesvol** | True Positive | Close | "Attack not successful" en waarom. Overweeg aanvallende IP's in de TIP te zetten |
| TTP gebeurde **niet** | False Positive | Close | Wat er echt gebeurde. Meld het aan wie de detectieregel onderhoudt |
| **Geen conclusie** | Indeterminate | Volgens beleid, afhankelijk van severity | Wat je deed en waarom het niet lukte ("auth.log niet beschikbaar") |

In TheHive kan je een ticket pas als True Positive markeren bij het sluiten; een succesvolle aanval blijft daarom *In Progress* tot iemand anders hem afrondt.

### Closure codes in TheHive

| Code | Wanneer |
| :--- | :--- |
| **Duplicate** | Zelfde probleem als een ander ticket |
| **False positive** | Een andere verklaring dan de hypothese van de detectieregel |
| **True positive** | Het beschreven event is bevestigd |
| **Indeterminate** | Niet vast te stellen of het event gebeurde |
| **Other** | Iets anders; uitleg verplicht in de notities |

### Drie keuzes bij het afronden

1. **Close:** klaar, geen verder werk.
2. **Escalate / re-assign:** iemand anders moet verder. Bij een technisch probleem dat je niet oplost, als je toegang tot data of tools mist, of als iemand met de bevoegdheid om een incident te verklaren of containment uit te voeren moet ingrijpen.
3. **Pause:** ander werk krijgt voorrang.

### De beschrijving lezen: 5 W's

| Vraag | Voorbeeld (Excessive SSH Logins) |
| :--- | :--- |
| **What** | Meer dan 10 mislukte SSH-logins op één systeem in minder dan een minuut |
| **When** | 7 juli, 14:36:00 UTC. Zegt niet of de pogingen ervoor of erna vielen |
| **Where** | Host `Server-2`, IP 10.1.1.96 |
| **Who** | Bron-IP 45.123.123.123 (geen naam), doelaccount `root` |
| **Why** | Niet in het ticket: vorm zelf een hypothese |

## Concepts

### Ticket, alert en notificatie

| Term | Betekenis |
| :--- | :--- |
| **Security ticketing system** | Tool om security-aanvragen, events, incidenten en alerts te volgen die actie kunnen vragen (naar de definitie van ServiceNow) |
| **Security ticket** | Document in dat systeem over een aanvraag, event, incident of alert, met ruimte om acties vast te leggen en werk over te dragen |
| **Security alert** | Technische, meestal machinaal gemaakte melding van een event of observatie met security-impact |
| **Notification** | Bericht (mail, sms) **over** een ticket |

Een ticket kan uit alerts ontstaan, nooit omgekeerd. Tickets worden manueel gemaakt of door regels in het ticketsysteem die bepalen welke alerts een ticket worden. De alerts aan de basis heten de **originating alerts**. Logs doorzoeken zonder alert heet **hunting**.

### Onderdelen van een ticket

| Onderdeel | Inhoud |
| :--- | :--- |
| **Title** | Korte samenvatting, zoals *Excessive SSH Logins Detected* |
| **id** | Unieke identificatie om tickets niet te verwarren |
| **Created by** | Persoon of serviceaccount (automatisering) die het ticket maakte |
| **Created at** | Moment waarop het ticket in de queue kwam |
| **Updated at** | Laatste wijziging door mens of automatisering |
| **Start date** | Moment waarop iemand begon met het ticket, nog voor het in de queue kwam |
| **Assignee** | Huidige eigenaar |
| **Description** / **Details** | Reden van het ticket; hier vorm je je hypothese |
| **Comments** / **Notes** | Documentatie van de analist |

- Je mag aan een ticket werken ook als je niet de assignee bent.
- SOC's meten vaak de tijd tussen *Created at* en de oplossing.
- Vragen over de inhoud? Contacteer *Created by*, tenzij het automatisch aangemaakt werd.
- Automatische tickets bevatten gegenereerde zinnen uit de alert; manuele tickets (bijvoorbeeld een melding van een gebruiker) meer vrije tekst. De inhoud verschilt sterk per platform en organisatie.

### Documenteren

Notities zijn verplicht, ook al kosten ze tijd:

- Zonder notities kan niemand je werk controleren, en steekproeven op afgesloten tickets zijn de basis van kwaliteitscontrole.
- Je komt dezelfde soort tickets terug tegen en kan je eigen aanpak opzoeken.
- Junior analisten leren van de notities van ervaren collega's.

Noteer wat iemand later nodig heeft: de exacte commandosyntax of zoekquery die je gebruikte, zodat je resultaat te controleren is.

### De ticket queue

Een tabel met titel, datums (aangemaakt of laatst bijgewerkt), assignee en status. Sorteer op severity, open het ticket en begin. Sluiten haalt een ticket uit de queue maar verwijdert het niet: het blijft beschikbaar voor audits, kwaliteitscontrole of een later incident.

### TheHive in de praktijk

| Taak | Hoe |
| :--- | :--- |
| Queue openen | Icoon **Cases** in het linkermenu |
| Ticket bekijken | Klik op de titel; tabblad **General** toont de metadata |
| Nieuw ticket | **Create Case** > **Empty case** > Title, severity (bv. **Low**), Description > **Confirm** |
| Tijdstempels in de queue | **S** = Started, **C** = Created, **U** = Updated |
| Notitie toevoegen | Zijbalk **Comments** > tekst > **Comment** |
| Toewijzen | Veld **Assignee** > gebruiker > **Save** |
| Filteren | **Filters** > veld **Assignee** > waarde kiezen > buiten het veld klikken > **Apply filters**; **Clear filters** wist |
| Sluiten | **Close** > **Status** (closure code) > **Summary** > **Confirm** |

Werkt de browsersnelkoppeling in het lab niet, start Firefox vanuit een terminal:

<<< @/snippets/bash/soc-lab.sh#ticket-browser{bash}

## SOC use

- Lees eerst de beschrijving en beantwoord de 5 W's; vooral **When** beperkt je zoekwerk in de logs.
- Een closure code is een conclusie: kies hem op basis van bewijs en leg dat bewijs vast.
- Re-assign tickets van een collega die uitvalt door te filteren op assignee.

## Related

- [SOC Roles & Operations](/soc/soc-roles-and-operations): monitoringcyclus en adjudicatie
- [Log Analysis](/detection/log-analysis-basics): de analyse achter een ticket
- [Kill Chain & ATT&CK](/security/attack-frameworks): TTP's

## References

- [TheHive Project](https://thehive-project.org/)
- [ServiceNow: What is an IT ticketing system?](https://www.servicenow.com/products/itsm/what-is-it-ticketing-system.html)

*[TTP]: Tactics, Techniques and Procedures: de werkwijze van een aanvaller
*[TIP]: Threat Intelligence Platform
*[SOC]: Security Operations Center
