# Incident Response, Continuity & Recovery

Drie plannen voor als het misgaat: reageren op een incident (IR), blijven werken tijdens een verstoring (BC) en heropbouwen na een ramp (DR). Ze moeten klaarliggen voor er iets gebeurt.

## Quick reference

| Plan | Wanneer | Doel |
| :--- | :--- | :--- |
| **Incident Response (IR)** | Een incident: van een mislukte inbraakpoging tot ransomware | Snel en gecoördineerd reageren |
| **Business Continuity (BC)** | Een verstoring van de werking | De organisatie laten doordraaien |
| **Disaster Recovery (DR)** | Een ramp: gebouwen, stroom, data of mensen weg | Systemen en werking herstellen of heropbouwen |

| Begrip | Betekenis |
| :--- | :--- |
| **RTO** | *Recovery Time Objective*: hoe lang systemen maximaal mogen uitvallen |
| **RPO** | *Recovery Point Objective*: hoeveel dataverlies, in tijd, aanvaardbaar is. Bepaalt hoe vaak je een back-up maakt |
| **BIA** | *Business Impact Analysis*: welke verstoringen raken de organisatie het hardst |
| **Call tree** | Wie je in welke volgorde contacteert, met vervangers als iemand onbereikbaar is |
| **Tabletop exercise** | Een plan doorlopen aan tafel met een scenario: goedkoop en effectief |

Back-uptypes en de 3-2-1-1-0-regel staan op [Data Backup & Recovery](/security/data-backup-and-recovery-basics).

## SOC use

- Ken het IR-plan: wie is incident manager, wanneer verklaar je een incident, hoe escaleer je. Een plan dat dat niet zegt, start nooit.
- Communicatie naar klanten en andere betrokkenen ligt vast in het plan; improviseer dat niet tijdens een incident.
- Tijdens een ramp gebruiken mensen andere communicatiekanalen. Aanvallers springen daarop in met phishing en social engineering: verwacht dat en waarschuw.
- Back-ups en failover moeten er al zijn voor het incident. Het terugzetten zelf hoort bij DR.

## Concepts

### Incident response plan {#ir}

- Ga uit van *wanneer*, niet *of*: een incident gaat gebeuren.
- Oefen het plan, bijvoorbeeld met tabletop exercises.
- Herzie en werk het plan regelmatig bij.
- Het IR-team bestaat uit verschillende disciplines en afdelingen.
- Leg de hiërarchie vast: wie is incident manager, hoe verloopt escalatie, wanneer verklaar je een incident.

### Business Continuity en BIA {#bc}

Elk BC-plan is anders. Het vertrekt van een Business Impact Analysis:

| Onderdeel | Vraag |
| :--- | :--- |
| **Soorten gebeurtenissen** | Wat verstoort de werking het meest: schade aan gebouwen, toeleveringsketen, systeemuitval, personeel? |
| **Soorten impact** | Wat zijn de gevolgen voor geld, reputatie en regelgeving? |
| **Timing en duur** | Wat is het slechtste moment en hoe lang mag het duren? |

Het BIA-rapport rangschikt de impact op ernst, vergelijkt de kosten van de impact met die van herstel en geeft een geprioriteerde lijst van herstelstrategieën.

```mermaid
flowchart LR
    BIA["Business Impact Analysis"] --> S["Herstelstrategieën"]
    S --> P["BC-plan"]
    P --> T["Testen en oefenen"]
    T -- "lessen" --> P
```

### Disaster Recovery {#dr}

DR denkt aan het ergste: gebouwen, stroom, communicatie, data, voorraden en mensen kunnen wegvallen. Het plan voorziet alternatieve locaties, andere communicatiemiddelen, systemen om op over te schakelen en zorg voor het personeel. RTO en RPO bepalen hoeveel schade een ramp aanricht ten opzichte van wat je voorbereid hebt.

## Related

- [Data Backup & Recovery](/security/data-backup-and-recovery-basics): back-ups en herstel.
- [GRC](/security/grc-basics): de BIA lijkt op een risicoanalyse.
- [Security Fundamentals](/security/security-fundamentals): begrippen.

## References

* **Officiële documentatie:** [Ready.gov: Business Impact Analysis](https://www.ready.gov/business/planning/impact-analysis), [Ready.gov: Business Continuity Plan (pdf)](https://www.ready.gov/sites/default/files/2020-03/business-continuity-plan.pdf), [Ready.gov: IT Disaster Recovery Plan](https://www.ready.gov/business/emergency-plans/recovery-plan)

*[BIA]: Business Impact Analysis: welke verstoringen raken de organisatie het hardst
*[RPO]: Recovery Point Objective: hoeveel dataverlies, in tijd, acceptabel is
*[RTO]: Recovery Time Objective: hoe lang herstel mag duren
