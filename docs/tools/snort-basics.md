---
outline: [2, 3]
---

# Snort

Snort is een open source netwerk-IDS: het vergelijkt verkeer of een capture met regels en geeft alerts. Inline geplaatst werkt het als IPS. Het concept staat op [IDS & IPS](/security/ids-basics).

## Quick reference

| Taak | Commando |
| :--- | :--- |
| Configuratie testen | `sudo snort -T -c /etc/snort/snort.conf` |
| Capture analyseren, alleen alerts | `sudo snort -q -A console -c /etc/snort/snort.conf -r <bestand>.pcap` |
| Alerts tellen | `... -r <bestand>.pcap \| grep "<alerttekst>" \| wc -l` |
| Eigen regels live testen | `sudo snort -q -A console -c /etc/snort/rules/local.rules -i <interface>` |
| Logs naar een map schrijven | `sudo snort -c /etc/snort/snort.conf -r <bestand>.pcap -l <map>` |
| Unified2-log lezen | `sudo u2spewfoo snort.log` |

| Optie | Betekenis |
| :--- | :--- |
| `-c <bestand>` | Configuratie- of regelbestand; zet Snort in intrusion detection-modus |
| `-T` | Test de configuratie en stop |
| `-r <bestand>` | Lees een capture in plaats van een interface |
| `-i <interface>` | Luister op deze interface |
| `-q` | Stil: geen banner en statistieken |
| `-A console` | Toon alerts op het scherm |
| `-l <map>` | Logmodus: schrijf alerts en pakketten naar bestanden in deze map |

Alle parameters: [snort](/scripting/bash#sh-snort).

## Modes {#modi}

| Modus | Hoe starten | Wat je krijgt |
| :--- | :--- | :--- |
| **Sniffer** | `sudo snort` (zonder `-c`) | Pakketten op het scherm, zoals `tcpdump` |
| **Intrusion detection** | Met `-c snort.conf` | Verkeer wordt getoetst aan alle regels in `/etc/snort/rules` |
| **Logging** | Met `-l <map>` | `snort.alert.fast` (leesbaar), `snort.log` en `snort.alert` (unified2) |

Bij Ctrl+C toont Snort statistieken: gevangen, geanalyseerde en gedropte pakketten, een protocoloverzicht en in IDS-modus het aantal alerts, gelogde en doorgelaten pakketten.

## Commands

<<< @/snippets/bash/ids.sh#snort-run{bash}

### Captures analyseren {#captures}

<<< @/snippets/bash/ids.sh#snort-pcap{bash}

<<< @/snippets/bash/ids.sh#snort-count{bash}

::: tip Zoeken in alerts
Met `-q -A console` blijven alleen de alertregels over. Die kun je met `grep` filteren en met `wc -l` tellen, ook in grote captures.
:::

### Regels testen {#regels-testen}

<<< @/snippets/bash/ids.sh#snort-rules{bash}

Gebruik alleen `local.rules` (niet `snort.conf`) om nieuwe regels los van de rest te testen. Verkeer om de regels te laten afgaan:

<<< @/snippets/bash/ids.sh#snort-test-traffic{bash}

### Logs lezen {#logs-lezen}

<<< @/snippets/bash/ids.sh#snort-u2spewfoo{bash}

`snort.log` en `snort.alert` zijn binair (unified2) en lees je niet met een teksteditor. `u2spewfoo` toont per item een **Event** (alleen als een regel afging) en het bijbehorende **Packet**. Voeg `| less` toe om te bladeren.

## Rule syntax {#regelsyntax}

Een regel bestaat uit een header en opties tussen haakjes.

```txt :no-line-numbers
alert tcp 10.10.10.1 any -> 10.10.10.100 21 (msg:"User has accessed FTP"; sid:1000001;)
```

| Deel | Voorbeeld | Betekenis |
| :--- | :--- | :--- |
| **Actie** | `alert` | Wat Snort doet bij een match |
| **Protocol** | `tcp`, `udp`, `icmp`, `ip` | Welk verkeer |
| **Bron** | `10.10.10.1 any` | IP-adres en poort links van de pijl |
| **Richting** | `->` of `<>` | Eenrichting (bron links) of beide richtingen |
| **Bestemming** | `10.10.10.100 21` | IP-adres en poort rechts van de pijl |
| **msg** | `msg:"..."` | Tekst die in de alert verschijnt |
| **content** | `content:"\|5a 4f 4f 4d\|"` | Zoekt deze bytes (hex tussen `\|`) of tekst in de payload |
| **sid** | `sid:1000001;` | Uniek nummer per regel |

::: warning sid voor eigen regels
De waarden 0 tot 999999 zijn gereserveerd voor de regels die met Snort meekomen. Begin eigen regels bij `sid:1000000` en tel per regel één op. In het lab worden `sid:1` tot `sid:4` gebruikt; dat werkt, maar kan botsen met bestaande regels.
:::

### Voorbeeldregels {#voorbeeldregels}

```txt
# Elke ping, in beide richtingen (request en reply)
alert icmp any any -> any any (msg:"Ping Detected"; sid:1000001;)

# Verkeer naar en van een webserver, met twee eenrichtingsregels
alert tcp any any -> any 80 (msg:"Traffic to Insecure Web Server Detected"; sid:1000002;)
alert tcp any 80 -> any any (msg:"Traffic from Insecure Web Server Detected"; sid:1000003;)

# Hetzelfde met één regel in beide richtingen
alert tcp any any <> any 80 (msg:"Insecure Web Traffic Detected"; sid:1000004;)

# Verkeer naar FTP en MySQL
alert tcp any any -> any 21 (msg:"Traffic to FTP Server Detected"; sid:1000005;)
alert tcp any any -> any 3306 (msg:"Traffic to MySQL Server Detected"; sid:1000006;)

# Payload: alert op een bytepatroon in TCP-verkeer (voorbeeld voor de Zeus-botnet)
alert tcp any any -> any any (msg:"Botnet Detected"; content:"|5a 4f 4f 4d 00 00|"; sid:1000007;)
```

| Richting | Gebruik |
| :--- | :--- |
| `->` | Standaard. Fijnmaziger, lichter en minder false positives. Gebruik het als duidelijk is wie de verbinding start. |
| `<>` | Beide kanten zijn bron en bestemming. Nuttig waar je ook het antwoord wil zien, zoals C2-verkeer. |

::: details Waarom komen de antwoorden van de webserver eerst?
Bij een `wget` naar poort 80 verschijnen de alerts voor het verkeer *van* de server vóór die voor het verkeer *naar* de server, hoewel het verzoek eerst vertrok. Snort wacht tot de verbinding volledig is afgerond voor het die alerts toont.
:::

## SOC use

- Een capture uit een incident snel doorlichten: draai Snort met `snort.conf` en `-q -A console`, tel de alerts per type en kijk dan in [Wireshark](/tools/wireshark-basics) naar de pakketten erachter.
- Een eigen regel voor een IOC (een IP, poort of byte-patroon) eerst testen met alleen `local.rules` en testverkeer, pas daarna in `snort.conf` opnemen.
- Een netwerk-IDS geeft op een gewoon netwerk veel alerts die geen aanval zijn. Tuning (regels uitschakelen of verfijnen) hoort bij het werk.
- PING-alerts met de signatuur van Nmap wijzen op host discovery, zie [Nmap](/tools/nmap-basics).

## Scenarios

### Captures doorzoeken {#scenario-captures}

1. `sudo snort -q -A console -c /etc/snort/snort.conf -r apple.pcap` toont alle alerts.
2. `| grep ICMP` toont PING- en Destination Unreachable-alerts.
3. `| grep ICMP | grep PING | wc -l` telt de pings, die van Nmap blijken te komen.

### Eigen regels voor diensten op een Windows-server {#scenario-regels}

1. Op de Windows-server: `ipconfig` voor het IP-adres en `netstat -ant | Select-String "listening"` voor de open poorten (80, 21 en 3306). Het lab zet de Windows Defender Firewall uit met `Set-NetFirewallProfile`; doe dat nooit buiten een lab.
2. Op de Snort-host: `ip a` voor de interfacenaam, regels in `local.rules`, Snort live starten met `-i`.
3. Verkeer genereren met `ping`, `wget`, `ftp` en `mysql` en de alerts volgen.
4. Achteraf de capture opnieuw door `snort.conf` halen: die laadt ook `local.rules`, dus de nieuwe regels tellen mee.

## Related

- [IDS & IPS](/security/ids-basics): typen, detectiemethoden en plaatsing.
- [tcpdump & TShark](/tools/packet-capture) en [Wireshark](/tools/wireshark-basics) om de pakketten achter een alert te bekijken.
- [Verdacht netwerkverkeer](/guides/pcap-analysis): de gids voor het onderzoeken van een capture.
- [Poorten & Protocollen](/networking/ports-and-protocols) om de poorten in regels te duiden.

## References

* **Interne referenties:** [IDS & IPS](/security/ids-basics) (concept), [snort-referentie](/scripting/bash#sh-snort)
* **Officiële documentatie:** [SNORT Users Manual 2.9.16](http://manual-snort-org.s3-website-us-east-1.amazonaws.com/), [Snort 3 Rule Writing Guide: sid](https://docs.snort.org/rules/options/general/sid)

*[C2]: Command and Control: de server waarmee een aanvaller geïnfecteerde systemen aanstuurt
*[IDS]: Intrusion Detection System: detecteert verdacht verkeer of gedrag en geeft een alert, zonder in te grijpen
*[IOC]: Indicator of Compromise: een aanwijzing voor een inbreuk, zoals een hash, IP-adres of domein
*[IPS]: Intrusion Prevention System: detecteert verdacht verkeer zoals een IDS, maar staat inline en kan het blokkeren
