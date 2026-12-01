# GRC

Governance, Risk en Compliance: hoe een organisatie haar beveiliging bestuurt, risico's beheert en aantoont dat ze de regels volgt.

## Quick reference

| Deel | Vraag | Voorbeeld |
| :--- | :--- | :--- |
| **Governance** | Hoe beslist en controleert de organisatie over beveiliging? | Wetgeving volgen, beleid en standaarden van de sector |
| **Risk** | Welke risico's lopen we en wat doen we eraan? | Risicoanalyse, risicorespons kiezen en vastleggen |
| **Compliance** | Kunnen we aantonen dat we doen wat we moeten doen? | Audits, rapporten, certificering |

### Risicorespons {#risicorespons}

| Respons | Betekenis |
| :--- | :--- |
| **Accept** | Het risico bewust dragen |
| **Avoid** | De activiteit stoppen die het risico veroorzaakt |
| **Mitigate** | Maatregelen nemen die kans of impact verkleinen |
| **Share / Transfer** | Het risico (deels) bij een ander leggen, zoals een verzekeraar of cloudprovider |

Risico weghalen of negeren kan niet. Leg de gekozen respons en de reden vast.

### Wetten en standaarden {#wetten}

| Naam | Geldt voor |
| :--- | :--- |
| **GDPR** | Persoonsgegevens van mensen in de EU, ook als het bedrijf buiten de EU zit |
| **ISO/IEC 27001** | Hoe een organisatie informatiebeveiliging beheert |
| **PCI DSS** | Iedereen die betaalkaarten verwerkt, opslaat of doorstuurt |
| **HIPAA** | Gezondheidsgegevens (VS) |
| **GLBA** | Klantgegevens van financiële instellingen (VS) |
| **SOX** | Financiële rapportering van beursgenoteerde bedrijven (VS) |
| **FERPA** | Studiegegevens van studenten (VS) |

## SOC use

- Een incident met persoonsgegevens kan meldplichtig zijn (onder meer GDPR). Leg tijdstippen en betrokken data nauwkeurig vast en escaleer volgens de procedure.
- Logs bewaren, en hoe lang, volgt vaak uit compliance-eisen. Weet welke logs je moet bewaren voor je iets opruimt.
- Een risico dat bewust geaccepteerd werd, is geen nieuwe bevinding. Vraag het risicoregister op voor je escaleert.

## Concepts

### Governance {#governance}

Governance gaat over hoe een organisatie zich gedraagt en zichzelf controleert. Er zijn twee soorten: wetgeving (verplicht) en corporate governance (de standaarden en het beleid van de sector, vaak niet wettelijk verplicht maar nodig om in die sector te werken). De meeste [maatregelen](/security/security-fundamentals#controls) vallen onder de tweede.

### Risicobeheer {#risicobeheer}

Deze stappen vormen de kern van risicobeheer.

```mermaid
flowchart LR
    A["Assets bepalen en waarderen"] --> T["Threats en vulnerabilities"]
    T --> I["Impact"]
    I --> L["Likelihood"]
    L --> B["Beoordelen: kwalitatief of kwantitatief"]
    B --> R["Respons kiezen en vastleggen"]
```

| Beoordeling | Werkwijze |
| :--- | :--- |
| **Kwalitatief** | Op kennis en ervaring: laag, middel, hoog |
| **Kwantitatief** | Met meetbare, objectieve gegevens, zoals kosten en kansen |

### Compliance {#compliance}

Compliance is het naleven van wetten, standaarden, regels en beleid, en het kunnen bewijzen dat je dat doet. Een organisatie kan beweren dat ze zich goed gedraagt en risico's beheert; bij compliance toont ze het aan.

## Related

- [Security Fundamentals](/security/security-fundamentals): maatregelen en principes.
- [Continuïteit](/security/continuity-planning): de Business Impact Analysis gebruikt dezelfde stappen als risicobeheer.
- [Vulnerability Scanning](/security/vulnerability-scanning-basics): risico per kwetsbaarheid.

## References

* **Standaarden:** [NIST CSRC Glossary: risk response](https://csrc.nist.gov/glossary/term/risk_response), [NIST SP 800-39: Managing Information Security Risk](https://csrc.nist.gov/publications/detail/sp/800-39/final)

*[FERPA]: Family Educational Rights and Privacy Act: privacy van studiegegevens in de VS
*[GDPR]: General Data Protection Regulation: de Europese regels voor de bescherming van persoonsgegevens (AVG)
*[GLBA]: Gramm-Leach-Bliley Act: privacy van klantgegevens bij financiële instellingen in de VS
*[GRC]: Governance, Risk and Compliance: besturen, risico's beheren en naleving aantonen
*[HIPAA]: Health Insurance Portability and Accountability Act: bescherming van gezondheidsgegevens in de VS
*[PCI DSS]: Payment Card Industry Data Security Standard: beveiligingseisen voor wie betaalkaarten verwerkt
*[SOX]: Sarbanes-Oxley Act: regels voor de financiële rapportering van beursgenoteerde bedrijven in de VS
