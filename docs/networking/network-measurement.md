---
outline: [2, 3]
---

# Netwerk meten <Badge type="info" text="Networking" /> <Badge type="tip" text="Lab" />

Meten is iets anders dan troubleshooten: je zet een getal tegenover een verwachting. Deze pagina toont hoe je doorvoer, vertraging en verlies meet, hoe je ze kunt veroorzaken om te leren wat ze doen, en wat je ervan afleest. Voor de volgorde bij een storing: [Troubleshooting per laag](/networking/troubleshooting-by-layer).

## Quick reference

### Wat meet je met wat

| Vraag | Tool | Commando |
| :--- | :--- | :--- |
| Hoeveel gaat er door een interface? Zijn er fouten? | Tellers | `ip -s link show <interface>` |
| Waar op het pad gaat tijd of verkeer verloren? | `mtr` | `mtr -n -c 2 -r <adres>` |
| Hoeveel doorvoer haalt een verbinding? | `iperf3` | `iperf3 -s` en `iperf3 -c <adres>` |
| Hoeveel verlies en jitter heeft UDP? | `iperf3` | `iperf3 -c <adres> -u -b 10M` |
| Wat gebeurt er bij beperkte snelheid, vertraging of verlies? | `tc` | `tc qdisc add ... tbf` of `netem` |

### Doorvoer meten met iperf3

<<< @/snippets/bash/netmeasure.sh#nm-iperf{bash}

| Optie | Betekenis |
| :--- | :--- |
| `-s`, `-c <adres>` | Server en client |
| `-1`, `-D` | Server voor één client en op de achtergrond |
| `-t <s>` | Duur in seconden |
| `-R` | Omgekeerde richting: de server stuurt |
| `-u`, `-b <snelheid>` | UDP met een vaste snelheid |
| `--get-server-output` | Ook het rapport van de server tonen |

### Tellers en pad

::: code-group

<<< @/snippets/bash/netmeasure.sh#nm-counters{bash} [Tellers]

<<< @/snippets/bash/netmeasure.sh#nm-mtr{bash} [mtr]

:::

### Snelheid, vertraging en verlies veroorzaken

::: code-group

<<< @/snippets/bash/netmeasure.sh#nm-tbf{bash} [Snelheid (tbf)]

<<< @/snippets/bash/netmeasure.sh#nm-netem{bash} [Vertraging en verlies (netem)]

:::

| Onderdeel | Betekenis |
| :--- | :--- |
| `tc qdisc` | Wachtrij (*queueing discipline*) van een interface |
| `tbf rate <snelheid> burst <bits> latency <ms>` | Begrenst de snelheid; `burst` moet minstens één frame van 1514 bytes bevatten |
| `netem delay 50ms 20ms` | Vertraging van 50 ms met 20 ms jitter |
| `netem loss 5%` | Verlies van 5 procent |
| `tc -s qdisc show` | De wachtrij met tellers |

Parameters staan ook in de [BASH-referentie](/scripting/bash#sh-mtu).

## Concepts

### Wat TCP en UDP onder vertraging en verlies doen

In het lab leverde een snelle link bijna 101 Gbit/s over TCP. Met 5 procent verlies zakte dat naar ongeveer 481 Mbit/s, met 11469 retransmissies. TCP herstelt verlies door opnieuw te sturen en vertraagt daarbij zijn eigen snelheid: een klein percentage verlies kost veel doorvoer. UDP herstelt niets: verlies, jitter en pakketten in de verkeerde volgorde zie je alleen aan de ontvangende kant. Daarom lees je bij UDP altijd het rapport van de server (`--get-server-output`).

| | TCP | UDP |
| :--- | :--- | :--- |
| Verlies | Opnieuw sturen, snelheid daalt | Pakket is weg |
| Vertraging | Lagere doorvoer per verbinding | Alleen later aangekomen |
| Waar zie je het | Retransmissies in de client | Verlies, jitter en volgorde bij de ontvanger |

### Vraag eerst wat je zelf hebt ingesteld

Een gemeten probleem kan van je eigen instelling komen. Controleer voor je een conclusie over het netwerk trekt: staat er een `tc qdisc` op de interface (`tc qdisc show`), zit er een snelheidsbeperking in de hypervisor of de VM-instellingen, en meet je in de goede richting? `netem` en `tbf` werken alleen op wat deze host **verstuurt**, niet op wat hij ontvangt.

### Valkuilen

- Een virtuele kabel (veth) heeft geen echte snelheid. Een hoge meting zegt dan niets over een echte link.
- `mtr` toont verlies per hop. Verlies dat alleen bij één hop optreedt en daarna verdwijnt, is meestal ICMP-rate-limiting van die router (op Linux `net.ipv4.icmp_ratelimit`, standaard 1000 ms) en geen echt verlies. Alleen verlies dat tot het einde doorloopt is echt.
- `burst` te klein bij `tbf`: verkeer loopt vast of komt niet door.
- Meet meer dan eens en noteer wat je veranderde tussen twee metingen.

## SOC use

- Een **baseline** van doorvoer en vertraging maakt afwijkingen zichtbaar: zonder getal van vroeger kun je niet zeggen dat iets traag is.
- Een interface waarvan de verzonden bytes plotseling veel hoger zijn dan normaal, of een eenrichtingsstroom naar één extern adres, kan **exfiltratie** zijn. Zie [Network Observables](/detection/network-observables).
- Veel verlies en veel retransmissies op een link kunnen een storing zijn, maar ook een **denial of service**. Kijk of het verlies bij één bron, één poort of het hele pad ligt.
- `ip -s link show` toont drops en fouten: stijgende `errors` wijzen op een fysiek probleem, stijgende `dropped` op overbelasting of regels.
- Een meting kan een capture nodig hebben om te verklaren: zie [Packet capture](/tools/packet-capture).

## Related

- [Troubleshooting per laag](/networking/troubleshooting-by-layer) en [Netwerk ligt plat](/guides/network-outage)
- [MTU & MSS](/networking/mtu-and-mss): pad-MTU meten met `ping -M do` en `tracepath`.
- [Tunnels & VPN's](/networking/tunnels-basics): overhead en pakketgrootte.
- [Prometheus & Grafana](/tools/prometheus-grafana): metingen op de lange termijn.

## References

* **Documentatie:** [iperf3 (ESnet)](https://software.es.net/iperf/), [iperf3](https://iperf.fr/iperf-doc.php), [tc-netem(8)](https://man7.org/linux/man-pages/man8/tc-netem.8.html), [tc-tbf(8)](https://man7.org/linux/man-pages/man8/tc-tbf.8.html), [mtr](https://github.com/traviscross/mtr)
* **Interne referenties:** [BASH: MTU, pad & doorvoer](/scripting/bash#sh-mtu)

*[ICMP]: Internet Control Message Protocol
*[MTU]: Maximum Transmission Unit
*[TCP]: Transmission Control Protocol
*[UDP]: User Datagram Protocol
*[DoS]: Denial of Service
