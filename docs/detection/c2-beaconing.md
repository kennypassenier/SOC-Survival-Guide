# C2 & beaconing <Badge type="info" text="Detection" /> <Badge type="tip" text="Netwerk" />

**C2** (*command and control*) is het kanaal waarmee een aanvaller een geïnfecteerd systeem aanstuurt. Het besmette systeem meldt zich vaak met korte, **regelmatige verbindingen** bij de aanvaller om opdrachten op te halen: **beaconing**. Het patroon (interval, grootte, bestemming) is vaak makkelijker te vinden dan de inhoud, die meestal versleuteld is.

## Quick reference

| Vraag | Antwoord |
| :--- | :--- |
| Wat zie je? | Verbindingen naar dezelfde bestemming op een vast of bijna vast interval |
| Welk protocol? | Meestal HTTPS of HTTP (valt tussen het gewone verkeer), ook DNS, soms een eigen protocol |
| Wat is *jitter*? | Een willekeurige afwijking op het interval, zodat het patroon minder opvalt |
| Waar zoek je? | Proxy-, firewall-, DNS- en [EDR-logs](/detection/edr-basics), of in een [capture](/tools/packet-capture) |
| MITRE-tactiek | Command and Control (TA0011) |

## Kenmerken van beaconing

| Kenmerk | Wat je ziet |
| :--- | :--- |
| **Interval** | Bijvoorbeeld elke 60 seconden, met een kleine afwijking (jitter) |
| **Gelijke grootte** | Kleine, bijna gelijke verzoeken en antwoorden als er niets te doen is |
| **Eén bestemming** | Steeds hetzelfde IP-adres, domein of URL-pad |
| **Lange levensduur** | Dagen of weken lang, ook 's nachts en in het weekend |
| **Gelijke headers** | Dezelfde User-Agent, soms een rare of verouderde |
| **Ongewone proces** | Een proces dat normaal geen internet gebruikt (bijvoorbeeld `notepad.exe`) maakt de verbinding |
| **Jong domein** | Een zojuist geregistreerd domein, of een domein met een willekeurige naam (DGA) |

## Veelgebruikte kanalen

| Kanaal | Hoe het eruitziet | Zie ook |
| :--- | :--- | :--- |
| HTTP of HTTPS | Periodieke `GET`/`POST` naar een vast pad | [Web activity logs](/detection/web-activity-logs) |
| DNS | Regelmatige vragen, lange of willekeurige subdomeinen (tunneling) | [DNS](/networking/dns-basics) |
| ICMP | Pings met ongewoon grote of variërende payload | [Packet](/networking/packet) |
| Cloud- of chatdiensten | Verkeer naar een legitieme dienst, misbruikt als relay | [Network observables](/detection/network-observables) |
| Reverse shell | Een uitgaande verbinding die een shell aan de aanvaller geeft | Glossary: *Reverse shell* |

Door de **uitgaande** richting komt C2 gewoon door de firewall: de klant start de verbinding, dus wordt het antwoord toegestaan. Zie [NAT & connection tracking](/networking/nat).

## Opsporen

| Methode | Hoe |
| :--- | :--- |
| Verbindingen tellen per bestemming | Groepeer in de SIEM per bron, bestemming en uur en zoek naar een gelijkmatig aantal |
| Interval berekenen | Sorteer verzoeken op tijd en bekijk het verschil tussen opeenvolgende verzoeken. Is het (bijna) constant, dan is het een beacon |
| Conversaties in Wireshark | *Statistics, Conversations* en sorteer op aantal pakketten of duur |
| I/O-grafiek in Wireshark | *Statistics, I/O Graph*: een regelmatig patroon van pieken |
| Proces bij een verbinding | Windows: `netstat -ano`, dan `tasklist /svc /fi "pid eq <pid>"`. Linux: `ss -tanp` |
| DNS-patronen | Veel unieke subdomeinen van één domein, lange namen, `TXT`-vragen |
| TLS-vingerafdruk | Ongewoon certificaat of een JA3-hash van bekende tools |
| Sandbox | Voer een verdacht bestand uit in een veilige omgeving en bekijk het netwerkverkeer |

Een vast interval alleen is **geen bewijs**: updatechecks, monitoring en mailclients doen hetzelfde. Controleer de bestemming, het proces en de reputatie. Zie [Observables onderzoeken](/guides/observable-research).

## SOC use

- **Triage**: verbind het patroon met het proces en de gebruiker op de host. Zie [Verdacht proces onderzoeken](/guides/suspicious-process) en [Webverkeer van een host onderzoeken](/guides/web-activity-hunt).
- **Containment**: isoleer de host (EDR), blokkeer de bestemming en bewaar de logs en een geheugenkopie of capture voor onderzoek.
- **Zoek de rest van de keten**: een beacon is het gevolg van een eerdere stap (phishing, exploit) en de voorbode van lateral movement. Zie [Lateral movement](/detection/lateral-movement).
- **Aanvallers passen zich aan**: jitter, lange intervallen en gangbare domeinen maken beacons onopvallend. Combineer netwerkdata met hostdata.

## Related

- [Network observables](/detection/network-observables) en [IOC](/detection/ioc).
- [Webverkeer van een host onderzoeken](/guides/web-activity-hunt).
- [Packet capture](/tools/packet-capture) en [Wireshark](/tools/wireshark-basics).
- [MITRE ATT&CK](/security/attack-frameworks).

## References

- [MITRE ATT&CK: Command and Control (TA0011)](https://attack.mitre.org/tactics/TA0011/).
- [T1071, Application Layer Protocol](https://attack.mitre.org/techniques/T1071/) en [T1572, Protocol Tunneling](https://attack.mitre.org/techniques/T1572/).
- [T1573, Encrypted Channel](https://attack.mitre.org/techniques/T1573/) en [T1568, Dynamic Resolution](https://attack.mitre.org/techniques/T1568/) (waaronder DGA).
- [Wireshark User's Guide: Statistics](https://www.wireshark.org/docs/wsug_html_chunked/ChStatMenu.html).

*[DGA]: Domain Generation Algorithm: malware die automatisch veel domeinnamen genereert om haar C2-server te vinden
*[EDR]: Endpoint Detection and Response: bewaking en reactie op endpoints
