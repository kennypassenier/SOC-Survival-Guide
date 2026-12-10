# Tools

Tools voor netwerkanalyse en verkenning. Gebruik ze alleen op systemen waarvoor je toestemming hebt.

## Onderwerpen

| Tool | Doel | Typisch gebruik |
| :--- | :--- | :--- |
| [Wireshark](/tools/wireshark-basics) | Pakketanalyse en protocoldecodering | Verdacht verkeer onderzoeken in een capture |
| [tcpdump & TShark](/tools/packet-capture) | Pakketten vangen, bewaren en teruglezen op de opdrachtregel | Een capture maken op een server of router en later analyseren |
| [Nmap](/tools/nmap-basics) | Host discovery en poortscanning | Inventariseren welke diensten bereikbaar zijn |
| [Snort](/tools/snort-basics) | Netwerk-IDS met regels | Een capture op bekende aanvallen controleren, eigen regels testen |
| [OpenVAS](/tools/openvas-basics) | Vulnerability scanner met webinterface | Systemen scannen en een kwetsbaarhedenrapport lezen |
| [Prometheus & Grafana](/tools/prometheus-grafana) | Metrics verzamelen en tonen: node_exporter, PromQL, dashboards | Een baseline van een host of netwerk maken |

## Kiezen tussen de tools

- **Wireshark** kijkt naar bestaand verkeer en laat zien wat er daadwerkelijk over de lijn gaat, met een grafische omgeving.
- **tcpdump en TShark** doen hetzelfde op de opdrachtregel: ze vangen op een server of router en lezen captures terug.
- **Nmap** stuurt zelf pakketten om te achterhalen wat een host aanbiedt.
- **Snort** legt verkeer of een capture naast regels en meldt wat overeenkomt met bekende aanvallen.
- **OpenVAS** zoekt op systemen naar kwetsbaarheden en rangschikt ze op ernst.

## Related

- [Poorten & Protocollen](/networking/ports-and-protocols) om uitkomsten te duiden.
- [OSI-model](/networking/osi-model) en [TCP/IP-model](/networking/tcp-ip-model) voor de lagen waarop filters werken.
- [BASH Referentie](/scripting/bash) voor `tcpdump`, `tshark` en `nc`.
