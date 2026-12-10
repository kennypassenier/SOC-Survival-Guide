# IOC <Badge type="info" text="Detection" /> <Badge type="tip" text="Threat intel" />

Een **IOC** (*Indicator of Compromise*) is een gegeven dat erop wijst dat een systeem is aangevallen of gecompromitteerd: een bestandshash, een IP-adres, een domein, een URL, een bestandsnaam of een registersleutel. Je zoekt IOC's op in je logs en tools om te bepalen of een bedreiging **al** in je omgeving is. Een IOC is een observable met een oordeel: "dit is bekend kwaadaardig".

## Quick reference

| Vraag | Antwoord |
| :--- | :--- |
| Wat is het? | Een concreet, controleerbaar spoor van een aanval |
| Verschil met een observable? | Een [observable](/detection/network-observables) is elk gegeven dat je ziet. Pas als het aan kwaad gekoppeld is, is het een IOC |
| Verschil met een IOA? | Een **IOA** (*Indicator of Attack*) beschrijft gedrag (bijvoorbeeld Word dat PowerShell start), een IOC een achtergebleven spoor |
| Verschil met een TTP? | Een **TTP** (*tactics, techniques, procedures*) is de werkwijze van de aanvaller. Zie [MITRE ATT&CK](/security/attack-frameworks) |
| Houdbaarheid | Kort voor een IP of hash, lang voor een TTP. Zie de Pyramid of Pain |
| Hoe zoek je ze? | In de SIEM, EDR, proxy- en DNS-logs en op de host |

## Soorten IOC's

| Type | Voorbeeld (fictief) | Waar zoek je | Levensduur |
| :--- | :--- | :--- | :--- |
| **Bestandshash** | SHA-256 van een malwarebestand | EDR, Sysmon (event 1, hashes), antivirus | Zeer kort: één wijziging, nieuwe hash |
| **IP-adres** | `203.0.113.50` | Firewall, proxy, netflow, DNS | Kort: aanvallers wisselen vaak |
| **Domein** | `bad-example[.]test` | DNS-logs, proxy, SIEM | Kort tot middel |
| **URL** | `hxxp://bad-example[.]test/a.php` | Proxy- en webserverlogs | Kort |
| **E-mailkenmerken** | Afzenderadres, onderwerp, bijlagenaam | Mailgateway, SIEM | Kort |
| **Bestandsnaam of pad** | `C:\Users\Public\update.exe` | EDR, bestandssysteem | Middel |
| **Registersleutel of taak** | Een onbekende `Run`-sleutel, een geplande taak | Registry, Sysmon (event 13), Windows-logs | Middel |
| **Netwerkartefact** | Ongewone User-Agent, JA3-hash, certificaat | Proxy, IDS, capture | Middel |
| **Gedrag (TTP)** | Een reeks commando's, een bepaalde toolchain | EDR, SIEM-correlatie | Lang |

## De Pyramid of Pain

De piramide van David Bianco toont hoeveel moeite het een aanvaller kost om een indicator te vervangen. Hoe hoger je detecteert, hoe meer pijn het de aanvaller doet.

| Niveau | Voor de aanvaller |
| :--- | :--- |
| Hashwaarden | Triviaal: één byte wijzigen |
| IP-adressen | Makkelijk |
| Domeinnamen | Eenvoudig |
| Netwerk- en hostartefacten | Lastig |
| Tools | Uitdagend |
| TTP's | Taai: het vraagt een andere werkwijze |

Een blocklist met hashes en IP's is nuttig voor snelle containment en voor het vinden van bekende zaken, maar vangt geen aanvaller die zijn infrastructuur wisselt. Detectie op gedrag (IOA, TTP) levert meer op. Zie [Network observables](/detection/network-observables).

## Een IOC verwerken

1. **Controleer de bron**: waar komt de indicator vandaan en hoe betrouwbaar is die? Noteer ook het TLP-label voor delen. Zie [Observables onderzoeken](/guides/observable-research).
2. **Defang** de waarde in tickets en berichten: `bad-example[.]test`, `hxxp://`, `203[.]0[.]113[.]50`.
3. **Zoek terug in de tijd** in de SIEM: is de indicator al eens voorgekomen, en op welke hosts?
4. **Verrijk**: VirusTotal, URLhaus, passieve DNS en WHOIS geven context. Een enkele detectie is nog geen bewijs.
5. **Bepaal de impact**: welke hosts, accounts en data raakt het? Is het een **true positive** of een **false positive**?
6. **Neem maatregelen**: blokkeer, isoleer, reset wachtwoorden, en leg alles vast in het ticket. Zie [Security ticketing](/soc/security-ticketing).
7. **Bewaar het**: zet bevestigde IOC's in je threat-intelplatform, met bron, datum en vervaldatum.

## Valkuilen

| Valkuil | Waarom |
| :--- | :--- |
| Een oud IOC blokkeren zonder vervaldatum | Een IP of domein kan inmiddels aan een onschuldige partij toebehoren |
| Een gedeeld IP (CDN, cloud, NAT) blokkeren | Je blokkeert ook legitiem verkeer. Zie [NAT](/networking/nat) |
| Alleen op hashes vertrouwen | Dezelfde malware met een andere hash glipt erdoor |
| Een IOC als bewijs zien | Het geeft een spoor, geen bewijs van schuld of omvang |
| Live klikken | Niet-gedefangde links of IP's in tickets zijn een risico |

## SOC use

- Een **match op een IOC in de logs** is een reden voor triage, geen eindoordeel. Zie [SIEM-alert beoordelen](/guides/siem-alert-triage).
- **Zoek je IOC's op alle relevante bronnen**: één IP kan in firewall, proxy, DNS en VPN-logs staan.
- **Een IOC en een IOA samen** geven de beste detectie: de hash vangt de bekende variant, de gedragsregel vangt de nieuwe.
- **Bewaar niet alleen de waarde, ook de context**: wie meldde het, wanneer, in welk incident.

## Related

- [Network observables](/detection/network-observables): theorie, Pyramid of Pain, TLP en PAP.
- [Observables onderzoeken](/guides/observable-research): stappenplan voor een enkele indicator.
- [MITRE ATT&CK](/security/attack-frameworks): TTP's.
- [Glossary](/glossary): IOA, IOC, TTP, Defangen, Observable.

## References

- [The Pyramid of Pain, David Bianco](https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html): het origineel.
- [MITRE ATT&CK](https://attack.mitre.org/): technieken en procedures.
- [NIST SP 800-61 Rev. 3, Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final): hoe IOC's in incidentrespons passen.
- [FIRST Traffic Light Protocol (TLP)](https://www.first.org/tlp/): regels voor het delen van indicatoren.
- [VirusTotal](https://docs.virustotal.com/docs/how-it-works) en [URLhaus](https://urlhaus.abuse.ch/): bronnen voor verrijking.

*[IOA]: Indicator of Attack: een gedragspatroon dat op een lopende aanval wijst
*[TLP]: Traffic Light Protocol: label dat aangeeft met wie informatie gedeeld mag worden
*[TTP]: Tactics, Techniques and Procedures: de werkwijze van een aanvaller
