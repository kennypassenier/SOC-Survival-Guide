---
outline: [2, 3]
---

# Kill Chain & MITRE ATT&CK

Twee modellen om te beschrijven wat een aanvaller in welke fase doet. Je gebruikt ze om een alert te plaatsen: hoe ver is de aanvaller, wat komt hierna, en waar kun je hem stoppen.

## Quick reference

### MITRE ATT&CK Enterprise: tactieken {#attack-tactics}

| ID | Tactiek | De aanvaller probeert |
| :--- | :--- | :--- |
| `TA0043` | **Reconnaissance** | Informatie over het doelwit te verzamelen, van buitenaf |
| `TA0042` | **Resource Development** | Middelen op te bouwen: infrastructuur, accounts, tools |
| `TA0001` | **Initial Access** | Binnen te komen in het netwerk |
| `TA0002` | **Execution** | Kwaadaardige code uit te voeren |
| `TA0003` | **Persistence** | Zijn plaats te behouden, ook na een herstart |
| `TA0004` | **Privilege Escalation** | Hogere rechten te krijgen |
| `TA0005` | **Stealth** | Zijn acties te verbergen en normaal te lijken |
| `TA0112` | **Defense Impairment** | Beveiliging en logging uit te schakelen of te misleiden |
| `TA0006` | **Credential Access** | Accountgegevens te stelen |
| `TA0007` | **Discovery** | De omgeving te leren kennen |
| `TA0008` | **Lateral Movement** | Zich door het netwerk te bewegen |
| `TA0009` | **Collection** | Data te verzamelen die hij nodig heeft |
| `TA0011` | **Command and Control** | Gecompromitteerde systemen aan te sturen |
| `TA0010` | **Exfiltration** | Data naar buiten te brengen |
| `TA0040` | **Impact** | Systemen en data te manipuleren, te onderbreken of te vernietigen |

::: info 14 of 15 tactieken
De cursus noemt 14 tactieken, met **Defense Evasion** op de plaats van `TA0005`. In de huidige versie van ATT&CK (v20) heet `TA0005` **Stealth** en is **Defense Impairment** (`TA0112`) erbij gekomen. Oudere rapporten en detectieregels gebruiken nog Defense Evasion.
:::

### Lockheed Martin Cyber Kill Chain {#kill-chain}

| Fase | Wat de aanvaller doet | Voorbeeld van een spoor |
| :--- | :--- | :--- |
| **1. Reconnaissance** | Informatie verzamelen over het doelwit | Scans, bezoeken aan de website |
| **2. Weaponization** | De aanval of malware voorbereiden | Niet zichtbaar voor de verdediger |
| **3. Delivery** | De malware bij het slachtoffer krijgen | Phishingmail, besmette link of USB-stick |
| **4. Exploitation** | Een kwetsbaarheid misbruiken om code te laten lopen | Exploit-alert, crash van een dienst |
| **5. Installation** | Malware, backdoors en andere tools installeren | Nieuwe service, run key, gedropt bestand |
| **6. Command and Control** | Contact houden met de geïnstalleerde malware | Beaconing naar een onbekend domein |
| **7. Actions on Objectives** | Het eigenlijke doel uitvoeren | Datadiefstal, versleuteling, sabotage |

Een aanvaller volgt de stappen niet altijd in volgorde en kan stappen herhalen.

## SOC use

- Benoem een alert met de tactiek en, als je die kent, de techniek (`T1078 Valid Accounts`). Collega's en tools spreken dezelfde taal.
- Vraag je bij elke bevinding af welke fase ervoor en erna komt. Een C2-verbinding betekent dat Delivery en Installation al gebeurd zijn: zoek die sporen.
- Hoe vroeger in de kill chain je een aanval stopt, hoe minder schade.
- TTP (*Tactics, Techniques and Procedures*) beschrijft hoe een bepaalde aanvaller werkt. Detecties op TTP's houden langer stand dan detecties op een IP-adres of hash.

## Concepts

### Tactieken, technieken en procedures {#ttp}

| Niveau | Vraag | Voorbeeld |
| :--- | :--- | :--- |
| **Tactiek** | Wat wil de aanvaller bereiken? | Persistence |
| **Techniek** | Hoe doet hij dat? | Een Windows-service aanmaken |
| **Procedure** | Hoe deed een echte groep dat in de praktijk? | De concrete commando's uit een incidentrapport |

ATT&CK toont tactieken als kolommen van een matrix, met de technieken eronder. MITRE houdt aparte matrices bij voor Enterprise, Mobile en ICS en werkt ze bij als er nieuwe technieken opduiken.

Het verloop van een aanval volgens de kill chain:

```mermaid
flowchart LR
    R["Reconnaissance"] --> W["Weaponization"] --> D["Delivery"] --> E["Exploitation"]
    E --> I["Installation"] --> C["Command and Control"] --> A["Actions on Objectives"]
```

### Aanvallen uit het nieuws {#voorbeelden}

| Aanval | Technieken |
| :--- | :--- |
| Phishingmails met links naar Google Cloud Storage die zich voordoen als Best Buy | Spoofing en phishing, filters omzeilen via een vertrouwd domein |
| Sms'en aan medewerkers van Cloudflare en Twilio om het wachtwoord te "wijzigen" | Phishing en man-in-the-middle op de aanmelding |
| Overheidswebsites in Taiwan overspoeld met verkeer | DDoS |
| Zoom: rechten verhogen via het updateproces, code uitvoeren via chat (XMPP) | Privilege escalation en remote code execution |

## Related

- [Security Fundamentals](/security/security-fundamentals): de begrippen en verdedigingsmiddelen.
- [IDS & IPS](/security/ids-basics): detectie in Reconnaissance, Delivery en Command and Control.
- [Windows-triage](/guides/windows-triage): sporen van Persistence en Execution op een host.

## References

* **Interne referenties:** [Security Fundamentals](/security/security-fundamentals), [Windows-triage](/guides/windows-triage)
* **ATT&CK:** [Enterprise Tactics](https://attack.mitre.org/tactics/enterprise/), [TA0005: Stealth](https://attack.mitre.org/tactics/TA0005/), [TA0112: Defense Impairment](https://attack.mitre.org/tactics/TA0112/)
* **Officiële documentatie:** [Lockheed Martin: Cyber Kill Chain](https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html)

*[C2]: Command and Control: de server waarmee een aanvaller geïnfecteerde systemen aanstuurt
*[DDoS]: Distributed Denial of Service: een dienst platleggen met verkeer van veel systemen tegelijk
*[ICS]: Industrial Control Systems: systemen die industriële installaties aansturen
*[TTP]: Tactics, Techniques and Procedures: de manier waarop een aanvaller werkt
