# IDS & IPS

Een IDS detecteert verdacht verkeer of gedrag en geeft een alert. Een IPS doet hetzelfde, maar staat inline en kan het verkeer ook blokkeren.

## Quick reference

| Type | Waar | Kan blokkeren | Voorbeeld |
| :--- | :--- | :--- | :--- |
| **NIDS** | Ergens in het netwerk, vaak op een SPAN-poort of tap | Nee, alleen alerten | Snort, Suricata in IDS-modus |
| **NIPS** | Inline in het verkeerspad | Ja: pakketten droppen, sessies afbreken | Snort of Suricata inline, IPS in een UTM-firewall |
| **HIDS** | Op één host | Nee | Bewaking van bestandswijzigingen en aanmeldingen |
| **HIPS** | Op één host | Ja | Endpointbescherming die processen blokkeert |

| Detectiemethode | Werking | Sterk | Zwak |
| :--- | :--- | :--- | :--- |
| **Signature-based** | Vergelijkt met bekende aanvalspatronen | Weinig false positives bij bekende aanvallen | Mist nieuwe aanvallen (zero-days) |
| **Anomaly-based** | Vergelijkt met een baseline of model van normaal gedrag | Kan onbekende aanvallen vinden | Meer false positives |
| **Hybrid** | Combineert beide | Bredere dekking | Meer tuning nodig |

Commando's en regels voor Snort staan op [Snort](/tools/snort-basics).

## SOC use

- Een alert is een aanwijzing, geen bewijs. Controleer bron, bestemming en payload in de capture of logs voor je escaleert.
- Een IDS zonder tuning op een normaal netwerk geeft veel alerts die geen aanval zijn. Ken de regels die het meest afgaan en waarom.
- Een NIDS ziet alleen wat langs zijn meetpunt komt. Versleuteld verkeer (TLS) en verkeer tussen hosts in hetzelfde segment kunnen buiten beeld vallen.
- Een IPS die legitiem verkeer blokkeert, ziet eruit als een netwerkstoring: denk eraan bij [Dienst onbereikbaar](/guides/service-unreachable).
- IDS-alerts voeden een SIEM samen met firewall- en hostlogs; de combinatie geeft de context.

## Concepts

### IDS of IPS

Beide analyseren verkeer of activiteit op bekende patronen en leveren logs en alerts op. Het verschil zit in de plaats en de actie: een IDS is passief en meldt alleen, een IPS staat in het pad en grijpt in.

Deze schets toont waar een NIDS en een NIPS in het netwerk staan.

```mermaid
flowchart LR
    I["Internet"] --> FW["Firewall / NIPS (inline)"]
    FW --> SW["Switch"]
    SW --> S["Servers"]
    SW -. "kopie van het verkeer (SPAN)" .-> N["NIDS"]
    N --> A["Alert naar analist of SIEM"]
```

Omdat een NIPS inline moet staan, zit hij vaak ingebouwd in moderne UTM-firewalls (zie [Firewalls](/security/firewall-basics)).

### Snort en Suricata

| Product | Kenmerken |
| :--- | :--- |
| **Snort** | Open source NIDS/NIPS, regelgebaseerd, grote set community rules, werkt als IPS wanneer inline geplaatst |
| **Suricata** | Open source IDS/IPS/NSM, multi-threaded, protocolparsers voor onder meer HTTP, DNS en TLS |

Beide draaien op Linux en zitten ingebouwd in firewalls zoals pfSense en OPNsense. Ze gebruiken hetzelfde soort regels (signatures).

## Related

- [Snort](/tools/snort-basics): commando's, regelsyntax en het lezen van alerts.
- [Firewalls](/security/firewall-basics): de firewall bepaalt wat binnenkomt, de IDS ziet wat er gebeurt met wat doorgelaten wordt.
- [Antivirus](/security/antivirus-basics): de hostgerichte tegenhanger van detectie op signatures en gedrag.
- [Verdacht netwerkverkeer](/guides/pcap-analysis): een capture stap voor stap onderzoeken.

## References

* **Interne referenties:** [Snort](/tools/snort-basics) (de praktijk), [Firewalls](/security/firewall-basics)
* **Standaarden:** [NIST SP 800-94: Guide to Intrusion Detection and Prevention Systems (IDPS)](https://csrc.nist.gov/pubs/sp/800/94/final)
* **Officiële documentatie:** [Snort 3 Rule Writing Guide](https://docs.snort.org/), [Suricata documentation](https://docs.suricata.io/)

*[HIDS]: Host-based Intrusion Detection System: een IDS op één host, die bijvoorbeeld bestandswijzigingen en aanmeldingen bewaakt
*[HIPS]: Host-based Intrusion Prevention System: een IPS op één host
*[IDS]: Intrusion Detection System: detecteert verdacht verkeer of gedrag en geeft een alert, zonder in te grijpen
*[IPS]: Intrusion Prevention System: detecteert verdacht verkeer zoals een IDS, maar staat inline en kan het blokkeren
*[NIDS]: Network-based Intrusion Detection System: een IDS die netwerkverkeer analyseert, bijvoorbeeld Snort
*[NIPS]: Network-based Intrusion Prevention System: een IPS die inline in het netwerk staat
*[NSM]: Network Security Monitoring: het verzamelen en analyseren van netwerkdata om inbraken te vinden
*[SIEM]: Security Information and Event Management: platform dat logs verzamelt en correleert
*[SPAN]: Switched Port Analyzer: een switchpoort die een kopie van het verkeer van andere poorten krijgt, bijvoorbeeld voor een NIDS
*[TLS]: Transport Layer Security: versleutelt verkeer, onder meer voor HTTPS
*[UTM]: Unified Threat Management: een firewall met ingebouwde IPS, antivirus en filtering
