---
outline: [2, 3]
---

# Prometheus & Grafana <Badge type="info" text="Monitoring" />

Metingen van servers en netwerken, verzameld en getoond als grafiek. Prometheus bewaart de getallen, Grafana tekent ze. Dit is **metrics**: tellers en waarden in de tijd, geen logs. Voor logs en alerts gebruik je een [SIEM](/detection/siem-basics).

## Quick reference

### Onderdelen en poorten

| Onderdeel | Taak | Poort | Controle |
| :--- | :--- | :--- | :--- |
| **node_exporter** | Toont de metrics van een Linux-host op `/metrics` | TCP 9100 | `curl http://<host>:9100/metrics` |
| **Prometheus** | Haalt de metrics op (*scrape*) en bewaart ze | TCP 9090 | `curl http://<host>:9090/api/v1/targets` |
| **Grafana** | Dashboards bovenop Prometheus | TCP 3000 | `curl http://<host>:3000/api/health` |
| Exporter voor Windows | Zelfde rol als node_exporter op Windows | TCP 9182 (windows_exporter) | `Invoke-WebRequest http://<host>:9182/metrics` |

### Pull-model

Prometheus **haalt** de metrics op bij elke exporter, standaard elke 15 seconden. Een exporter stuurt dus niets zelf. Een host die niet meer antwoordt, zie je aan de metric `up`.

```mermaid
flowchart LR
    N["Host met node_exporter<br/>poort 9100"] -- "scrape elke 15 s" --> P["Prometheus<br/>poort 9090"]
    P --> G["Grafana<br/>poort 3000"]
    U[Analist] --> G
```

### Bestanden

| Pad | Wat |
| :--- | :--- |
| `/etc/prometheus/prometheus.yml` | Configuratie: welke jobs en targets worden opgehaald |
| `/etc/grafana/grafana.ini` | Instellingen van Grafana |
| `/etc/apt/sources.list.d/` | Waar de Grafana-repository staat (met GPG-sleutel) |

### Prometheus-configuratie

```yaml
scrape_configs:
  - job_name: node
    static_configs:
      - targets: ['10.10.10.10:9100', '10.10.10.11:9100']
```

Elke `job_name` groepeert targets. Na een wijziging: `promtool check config`, dan herstarten.

### Commando's

::: code-group

<<< @/snippets/bash/monitoring.sh#mon-exporter{bash} [Exporter]

<<< @/snippets/bash/monitoring.sh#mon-prometheus{bash} [Prometheus]

<<< @/snippets/bash/monitoring.sh#mon-grafana{bash} [Grafana]

:::

### Queries (PromQL)

| Doel | Query |
| :--- | :--- |
| Welke targets zijn bereikbaar? | `up` |
| Welke targets zijn **niet** bereikbaar? | `up == 0` |
| CPU-gebruik per host in procenten | `100 * (1 - avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[1m])))` |

`rate(...[1m])` is de gemiddelde stijging per seconde over de laatste minuut. Elke metric heeft labels, zoals `instance` en `mode`, waarop je filtert en groepeert.

### Grafana instellen

1. Voeg Prometheus toe als **Data source** (`http://localhost:9090`).
2. **Import** een kant-en-klaar dashboard, bijvoorbeeld nummer `1860` (Node Exporter Full), en kies de data source.
3. Gebruik **Explore** om een query uit te proberen voor je hem in een paneel zet.

## Concepts

### Metrics, logs en een SIEM

| | Metrics | Logs | SIEM |
| :--- | :--- | :--- | :--- |
| Vorm | Getal in de tijd | Tekstregel per gebeurtenis | Gecorreleerde logs met regels |
| Vraag | Hoe vaak, hoe veel, hoe snel | Wat gebeurde er precies | Is dit verdacht |
| Voorbeeld | CPU, bytes per seconde | Een mislukte login | Alert na vijf mislukte logins |

Een metric zegt dat er iets afwijkt (netwerkverkeer verdubbeld), een log zegt wat er gebeurde.

### Veilig inrichten

Een exporter geeft veel over een host prijs: hostnaam, kernel, mounts, verkeer. Open poort 9100 daarom alleen voor de monitoringserver (firewall of security group), en bewaar wachtwoorden en tokens in een vault, niet in `prometheus.yml`.

## SOC use

- **Een open `/metrics`-endpoint zonder toegangsbeperking** (9100, 9090, 9182) is verkenning voor een aanvaller. Controleer of de poorten van buitenaf bereikbaar zijn, bijvoorbeeld met [Nmap](/tools/nmap-basics).
- **Een Grafana- of Prometheus-interface met standaardinlog of zonder login** laat iedereen data zien en soms zelf queries draaien. Controleer dat er een eigen beheerwachtwoord is ingesteld.
- Metrics helpen een baseline te maken (netwerkverkeer, CPU, geheugen). Een piek buiten kantooruren of een host die plotseling veel verstuurt kan exfiltratie of cryptomining zijn. Zie [Netwerk meten](/networking/network-measurement).
- `up == 0` voor een host betekent: host uit, dienst gestopt of firewall. Het is geen reden om meteen aan een incident te denken.
- Een nieuwe, onbekende exporter op een host kan legitiem zijn of een aanwijzing dat iemand de host in de gaten wil houden. Controleer wie hem installeerde.

## Related

- [Netwerk meten](/networking/network-measurement)
- [SIEM Basics](/detection/siem-basics) en [SIEM Dashboards](/detection/siem-dashboards)
- [Windows Services](/windows/windows-services): een exporter draait op Windows als service.

## References

* **Poorten en standaardwaarden:** [Default port allocations](https://github.com/prometheus/prometheus/wiki/Default-port-allocations) (9090 Prometheus, 9100 node_exporter, 9182 windows_exporter), [Monitoring Linux host metrics with node_exporter](https://prometheus.io/docs/guides/node-exporter/) (poort 9100, pad `/metrics`, voorbeeld van `scrape_configs`) en [Sign in to Grafana](https://grafana.com/docs/grafana/latest/setup-grafana/sign-in-to-grafana/) (poort 3000, eerste login `admin`/`admin` met verplichte wijziging).
* **Opdrachten:** [Prometheus HTTP API](https://prometheus.io/docs/prometheus/latest/querying/api/), [promtool](https://prometheus.io/docs/prometheus/latest/command-line/promtool/) en [windows_exporter](https://github.com/prometheus-community/windows_exporter).
* **Documentatie:** [Prometheus](https://prometheus.io/docs/introduction/overview/), [node_exporter](https://github.com/prometheus/node_exporter), [Grafana](https://grafana.com/docs/grafana/latest/), [PromQL](https://prometheus.io/docs/prometheus/latest/querying/basics/)

*[PromQL]: Prometheus Query Language
*[GPG]: GNU Privacy Guard
