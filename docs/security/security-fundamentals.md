---
outline: [2, 3]
---

# Security Fundamentals

De basisbegrippen van informatiebeveiliging, de soorten maatregelen en de tools van een verdediger, op één plek om snel op te zoeken.

## Quick reference

### CIA triad {#cia}

| Doel | Betekenis | Aanval die het raakt |
| :--- | :--- | :--- |
| **Confidentiality** | Alleen wie mag, kan de informatie zien | Datalek, meelezen van verkeer |
| **Integrity** | Informatie wordt niet ongemerkt gewijzigd of vernietigd | Gemanipuleerde bestanden of transacties |
| **Availability** | Informatie en systemen zijn tijdig bruikbaar | DDoS, ransomware |

### Wie ben je, wat mag je {#aaa}

| Begrip | Betekenis |
| :--- | :--- |
| **Identification** | Een identiteit opgeven, zoals een gebruikersnaam |
| **Authentication** | Bewijzen dat je bent wie je zegt (wachtwoord, token, biometrie) |
| **Authorization** | Bepalen waar die identiteit toegang toe heeft |
| **Non-repudiation** | Niet kunnen ontkennen dat je iets deed, bijvoorbeeld een bericht verstuurde |

### Risicobegrippen {#risico}

| Begrip | Betekenis |
| :--- | :--- |
| **Vulnerability** | Een zwakte die ongewenste acties mogelijk kan maken |
| **Threat** | Een bron van schade die een kwetsbaarheid misbruikt |
| **Threat actor** | Een persoon of groep die kwetsbaarheden misbruikt |
| **Risk** | De kans op een negatieve gebeurtenis: een threat die een vulnerability raakt |
| **Insider threat** | Iemand met legitieme toegang die, bewust of onbewust, schade doet |

Meer over risico inschatten: [Vulnerability Scanning](/security/vulnerability-scanning-basics#risico) en [GRC](/security/grc-basics).

### Tools van de verdediger {#tools}

| Tool | Doet |
| :--- | :--- |
| **IDS** | Detecteert verdachte activiteit en geeft een alert, grijpt niet in. Zie [IDS & IPS](/security/ids-basics) |
| **IPS** | Detecteert en blokkeert. Zie [IDS & IPS](/security/ids-basics) |
| **SIEM** | Verzamelt logs uit het hele netwerk, maakt ze doorzoekbaar en waarschuwt bij afwijkingen. Voorbeelden: Splunk, Elastic (ELK), Sumo Logic, LogRhythm |
| **EDR** | Bewaakt endpoints op malware en reageert erop |
| **SOAR** | Automatiseert taken van de SOC, zoals reageren op een incident |
| **Honeypot** | Een lokaas-systeem of -bestand dat aanvallers aantrekt en hun gedrag zichtbaar maakt |

## SOC use

- Weet wat normaal is. Een reeks mislukte aanmeldingen is pas een IOC als je weet hoeveel er normaal zijn.
- Benoem in een ticket welk deel van de CIA triad geraakt is; dat bepaalt mee de ernst.
- Een account dat na een functiewissel zijn oude rechten houdt (*privilege creep*) of na vertrek niet uitgeschakeld werd, is een geliefd doelwit. Controleer dat bij elk incident met een account.
- Een geslaagde phishing bij een gewone gebruiker geeft de aanvaller meteen toegang tot alles wat die gebruiker mag; daarna zoekt hij hogere rechten.

## Concepts

### Defense in depth {#defense-in-depth}

Beveiliging in lagen: mensen, technologie en processen vormen samen meerdere barrières, zodat één mislukte maatregel niet alles openzet. Bekijk het netwerk laag per laag (zie [OSI-model](/networking/osi-model)) en vraag per laag wat er is en hoe het beveiligd is.

### Soorten maatregelen {#controls}

| Soort | Voorbeelden |
| :--- | :--- |
| **Administratief** | Beleid, security awareness training, segregation of duties |
| **Technisch (logisch)** | Wachtwoordbeleid afdwingen, versleuteling, firewall |
| **Fysiek** | Sloten, bewaking, mantrap |

| Principe | Betekenis |
| :--- | :--- |
| **Least privilege** | Elke persoon of dienst krijgt alleen de rechten die nodig zijn voor zijn taak |
| **Need to know** | Toegang tot informatie alleen als je ze nodig hebt voor je werk |
| **Segregation of duties** | Een taak vraagt meer dan één persoon, zoals twee handtekeningen voor een uitgave |
| **Dual control** | Twee personen samen nodig voor één risicovolle actie |
| **Mantrap** | Ingang met twee deuren waarvan er maar één tegelijk open kan |

### Security awareness (SETA) {#seta}

Een programma voor Security Education, Training and Awareness geldt voor iedereen, ook externen, schoonmaak, bewaking en nachtploeg, minstens jaarlijks en gedocumenteerd. Het leert onder meer:

- iedereen is verantwoordelijk voor beveiliging;
- een *clean desk* houdt gevoelige informatie uit het zicht van bezoekers;
- vertrouwelijk papier gaat in de versnipperaar;
- sterke wachtwoorden volgens het beleid;
- gevoelige bijlagen versleutelen;
- voorzichtig zijn met links en bijlagen, en verdachte berichten melden aan IT.

### Toegangsbeheer {#access-management}

| Begrip | Betekenis |
| :--- | :--- |
| **Provisioning** | Een account aanmaken na controle van de identiteit, met alleen de nodige rechten |
| **User life cycle** | Aanmaken, aanpassen bij een nieuwe functie, tijdelijk uitschakelen bij afwezigheid, verwijderen bij vertrek |
| **Privilege creep** | Rechten die blijven hangen na een functiewissel |
| **PAM** | Privileged Access Management: beheerdersrechten alleen gebruiken wanneer nodig, wat het aanvalsoppervlak verkleint |

Rechten op bestanden en mappen staan op [Access Control](/security/access-control-basics).

## Related

- [Kill Chain & MITRE ATT&CK](/security/attack-frameworks): hoe een aanval verloopt.
- [Access Control](/security/access-control-basics): toegangsmodellen en NTFS-rechten.
- [GRC](/security/grc-basics) en [Continuïteit](/security/continuity-planning): beleid, risico en plannen voor als het misgaat.

## References

* **Interne referenties:** [Access Control](/security/access-control-basics), [IDS & IPS](/security/ids-basics)
* **Standaarden:** [NIST CSRC Glossary](https://csrc.nist.gov/glossary)

*[DDoS]: Distributed Denial of Service: een dienst platleggen met verkeer van veel systemen tegelijk
*[EDR]: Endpoint Detection and Response: bewaakt endpoints op malware en reageert erop
*[IDS]: Intrusion Detection System: detecteert verdacht verkeer of gedrag en geeft een alert, zonder in te grijpen
*[IOC]: Indicator of Compromise: een aanwijzing voor een inbreuk, zoals een hash, IP-adres of domein
*[IPS]: Intrusion Prevention System: detecteert verdacht verkeer zoals een IDS, maar staat inline en kan het blokkeren
*[PAM]: Privileged Access Management: beheerdersrechten afschermen en alleen gebruiken wanneer nodig
*[SETA]: Security Education, Training and Awareness: het bewustmakingsprogramma voor alle medewerkers
*[SIEM]: Security Information and Event Management: platform dat logs verzamelt en correleert
*[SOAR]: Security Orchestration, Automation and Response: automatiseert taken van de SOC
