---
outline: [2, 3]
---

# Defensive Security & Cyber Risk

Defensive security bestaat om risico te verkleinen, zodat de organisatie haar doelen kan halen zonder onaanvaardbare verstoring door cyberdreigingen. Deze pagina geeft de context van al het SOC-werk.

## Quick reference

**Risk = Likelihood × Impact**

| Begrip | Betekenis |
| :--- | :--- |
| **Risk** (NIST) | Mate waarin een entiteit bedreigd wordt door een mogelijke gebeurtenis, op basis van impact en waarschijnlijkheid |
| **Impact** | Financiële, reputatie- of operationele schade bij een scenario, bijvoorbeeld $100.000 per uur dat de webshop plat ligt |
| **Likelihood** | Kans dat het scenario zich voordoet **en** schade veroorzaakt, rekening houdend met de verdediging |
| **Organizational risk** | Verlies door strategische keuzes, operationele fouten of externe gebeurtenissen |
| **Cyber risk** | Deel van het organisatierisico: schade via digitale infrastructuur en de processen die erop steunen |

### Vier strategieën

| Strategie | Wat | Voorbeeld |
| :--- | :--- | :--- |
| **Acceptance** | Risico bewust dragen; preventie kost meer dan de schade | Elke organisatie aanvaardt een deel risico. De vraag is hoeveel |
| **Transfer** | Risico bij een andere partij leggen | Cyberverzekering |
| **Mitigation** | Waarschijnlijkheid of impact verlagen | **Hier zit defensive security** |
| **Avoidance** | Proces of doel aanpassen zodat het risico verdwijnt | Geen gevoelige klantdata meer bewaren |

Meer over risicorespons en risicobeheer: [GRC](/security/grc-basics#risicorespons).

### NIST Cybersecurity Framework

| Function | Kern | Praktijk voor de SOC |
| :--- | :--- | :--- |
| **Govern** (sinds CSF 2.0) | Strategie, rollen, beleid en toezicht op cyberrisico | Weten welk beleid en welke risicotolerantie gelden |
| **Identify** | Begrijpen wat je beschermt en welke risico's er zijn | Asset-inventaris, architectuur, kritieke systemen |
| **Protect** | Maatregelen die aanvallen voorkomen | Firewall, AV, patches, awareness, least privilege, sterke wachtwoorden |
| **Detect** | Gebeurtenissen tijdig ontdekken | IDS, logs en alerts monitoren, gedragsanalyse |
| **Respond** | Optreden na detectie | IR-team activeren, onderzoeken, isoleren, documenteren, communiceren |
| **Recover** | Herstellen en sterker worden | Restore van schone back-ups, lessons learned, BC/DR-plannen bijwerken |

## Concepts

### Waarom risico de basis is

Risico volledig wegnemen kan niet: autorijden heeft een ongevalsrisico, surfen en mailen een malwarerisico. Organisaties **beheren** risico tot een aanvaardbaar niveau. Bij IT-dreigingen heet dat *cyber risk management*. Defensive security is het geheel van strategieën, technologie en menselijke inspanning dat dat risico **mitigeert**.

### Context van je werk

- **De missie van de organisatie.** Een ziekenhuis wil patiënten behandelen, een pizzaketen wil winst maken met warme pizza's. Security dient die doelen, nooit zichzelf.
- **De risicoblootstelling.** Een webshop loopt risico op diefstal van kaartgegevens via de website, niet via kassaterminals in een winkel die ze niet heeft. Welke scenario's bestaan, bepaalt waar budget en inspanning naartoe gaan.
- Richt je verdediging op risico's die er zijn en veel schade kunnen doen, niet op scenario's die niet van toepassing zijn.

### Identify in de praktijk

- Een accurate **asset-inventaris**: bij een alert zoek je op wat het toestel is (laptop van een directielid, mailserver), welk OS, patchstatus en IP-adressen.
- De **architectuur** van netwerken en applicaties: waar kan een aanval vandaan komen, wat ligt het meest bloot?
- De **specifieke risico's**: als de webshop de omzet draagt, focust de verdediging op die webshop (bijvoorbeeld tegen DoS).

### Van framework naar beleid

Deze activiteiten gebeuren ad hoc of, in volwassen omgevingen, volgens beleid en procedures. Concrete procedures komen aan bod in de volgende hoofdstukken, zoals [Security Ticketing](/soc/security-ticketing).

::: info CSF 1.1 versus 2.0
De cursus gebruikt CSF 1.1 met vijf functions en verwachtte een extra function *Governance*. NIST publiceerde CSF 2.0 in februari 2024 met zes functions: **Govern**, Identify, Protect, Detect, Respond en Recover.
:::

## SOC use

- Elke beslissing over een alert weegt impact en waarschijnlijkheid af: een alert op een kritiek systeem verdient meer aandacht dan dezelfde alert op een testtoestel.
- Een risico dat bewust geaccepteerd is, is geen nieuwe bevinding. Vraag het risicoregister op voor je escaleert.
- Zonder asset-inventaris kan je een alert niet goed beoordelen: begin met weten wat het systeem is.

## Related

- [GRC](/security/grc-basics): risicorespons, governance en compliance
- [Security Fundamentals](/security/security-fundamentals): CIA triad en maatregelen
- [IR, BC & DR](/security/continuity-planning): Respond en Recover in detail
- [SOC Roles & Operations](/soc/soc-roles-and-operations)

## References

- [NIST CSRC Glossary: risk](https://csrc.nist.gov/glossary/term/risk)
- [NIST Cybersecurity Framework 2.0 (februari 2024)](https://www.nist.gov/news-events/news/2024/02/nist-releases-version-20-landmark-cybersecurity-framework)

*[CSF]: Cybersecurity Framework van NIST
*[NIST]: National Institute of Standards and Technology
*[DoS]: Denial of Service: een dienst onbereikbaar maken door overbelasting
*[IR]: Incident Response
