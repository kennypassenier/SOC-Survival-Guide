# Security

De concepten achter detectie en verdediging. Elke pagina combineert theorie met de commando's om het onderwerp in de praktijk te controleren.

## Verdediging & continuïteit

| Pagina | Inhoud |
| :--- | :--- |
| [Access Control](/security/access-control-basics) | Toegangsmodellen, NTFS-permissies en overerving |
| [Firewall Basics](/security/firewall-basics) | Firewalltypen, regels en best practices |
| [IDS & IPS](/security/ids-basics) | Typen, detectiemethoden en plaatsing in het netwerk |
| [Antivirus Basics](/security/antivirus-basics) | Detectiemethoden, quarantaine en Microsoft Defender |
| [Data Backup & Recovery](/security/data-backup-and-recovery-basics) | Back-uptypen en de 3-2-1-1-0-regel |

## Kwetsbaarheden

| Pagina | Inhoud |
| :--- | :--- |
| [Vulnerability Scanning](/security/vulnerability-scanning-basics) | Risico, CVE en CVSS, soorten kwetsbaarheden |
| [Patching](/security/patching-basics) | Windows, apt en Docker patchen, change control |
| [Container security](/security/container-security) | Risico's van Docker, onderzoek van een container en een checklist om veilig te draaien |

## Basis

| Pagina | Inhoud |
| :--- | :--- |
| [Security Fundamentals](/security/security-fundamentals) | CIA triad, AAA, maatregelen, toegangsbeheer, tools van de verdediger |
| [Kill Chain & MITRE ATT&CK](/security/attack-frameworks) | Fasen en tactieken van een aanval |
| [GRC](/security/grc-basics) | Governance, risicobeheer, wetten en standaarden |
| [IR, BC & DR](/security/continuity-planning) | Incident response, business continuity, disaster recovery |

## Cryptografie

| Pagina | Inhoud |
| :--- | :--- |
| [Cryptography Basics](/security/cryptography-basics) | Kernbegrippen en het verschil tussen symmetrisch en asymmetrisch |
| [Symmetric Cryptography](/security/symmetric-cryptography) | Gedeelde sleutels, AES en het sleuteluitwisselingsprobleem |
| [Asymmetric Cryptography](/security/asymmetric-cryptography) | Key pairs, RSA en PKI |
| [Cryptographic Hash Functions](/security/cryptographic-hash-functions) | Integriteit, eigenschappen en toepassingen |

## Leerpad

1. Begin met [Cryptography Basics](/security/cryptography-basics) en werk door naar symmetrisch, asymmetrisch en hashing.
2. Lees daarna de pagina's over verdediging, te beginnen met [Access Control](/security/access-control-basics).
3. Sluit af met [Data Backup & Recovery](/security/data-backup-and-recovery-basics) voor herstelscenario's.

## Related

- [Nmap](/tools/nmap-basics) om je eigen verdediging te testen.
- [Windows Services](/windows/windows-services) en [Active Directory](/windows/active-directory-basics) voor attack vectors.

*[AES]: Advanced Encryption Standard: het gangbare symmetrische versleutelingsalgoritme, meestal met een sleutel van 256 bit
*[NTFS]: Het standaard bestandssysteem van Windows, met ACL's en Alternate Data Streams
*[PKI]: Public Key Infrastructure: certificaten, CA's en regels voor vertrouwen

*[ACL]: Access Control List: de lijst van ACE's op een bestand, map of ander object
*[CA]: Certificate Authority: de partij die certificaten uitgeeft en ondertekent
