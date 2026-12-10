# Container security <Badge type="info" text="Security" /> <Badge type="tip" text="Docker" />

Een **container** is een afgeschermd proces op een gedeelde kernel, met een eigen bestandssysteem, netwerk en procesweergave. Het is lichter dan een virtuele machine, maar **de isolatie is zwakker**: containers delen de kernel van de host. Wie in een container kan breken of een slecht geconfigureerde container misbruikt, kan dus bij de host komen. Voor een SOC-analist zijn containers vooral relevant als logbron, als doelwit en als plek om je te verstoppen.

## Quick reference

| Begrip | Wat het is |
| :--- | :--- |
| **Image** | Een alleen-lezen sjabloon met de software; bestaat uit lagen |
| **Container** | Een draaiende instantie van een image |
| **Registry** | De plek waar images vandaan komen (Docker Hub, een eigen registry) |
| **Namespaces** | Geven elk proces een eigen kijk op processen, netwerk, mounts en gebruikers |
| **cgroups** | Begrenzen CPU, geheugen en I/O van een container |
| **Capabilities** | Het opgedeelde root-recht; een container krijgt er standaard maar een deel van |
| **Docker-daemon** | Draait als root op de host en beheert alle containers |

## Waar het misgaat

| Risico | Waarom het gevaarlijk is |
| :--- | :--- |
| `--privileged` | De container krijgt bijna alle rechten en toegang tot de hostapparaten: een uitbraak is eenvoudig |
| `/var/run/docker.sock` gemount in een container | Wie die socket bedient, kan nieuwe containers met hostrechten starten: effectief root op de host |
| Host-mappen gemount (bijvoorbeeld `-v /:/host`) | De container kan hostbestanden lezen of wijzigen |
| `--cap-add` of `--net=host` | Meer rechten, of toegang tot de netwerkinterfaces van de host |
| Draaien als **root** in de container | Een kwetsbaarheid levert direct hogere rechten op |
| Onbetrouwbare of verouderde image | Bevat malware of bekende kwetsbaarheden (CVE's) |
| Geheimen in de image of in omgevingsvariabelen | Zichtbaar met `docker inspect` of `docker history` voor iedereen met toegang |
| Poorten publiek gepubliceerd (`-p 0.0.0.0:...`) | Een interne dienst staat open op internet. Docker past de firewallregels aan, zodat een gewone host-firewall dit soms niet blokkeert |
| Geen limieten op resources | Een gekaapte container kan voor cryptojacking of een DoS zorgen |

## Handige commando's

| Doel | Commando |
| :--- | :--- |
| Draaiende containers | `docker ps` (alle: `docker ps -a`) |
| Wat draait erin | `docker top <naam>` |
| Configuratie, mounts, poorten, omgeving | `docker inspect <naam>` |
| Logs van een container | `docker logs <naam>` (`--since 1h`) |
| Wat is er in het bestandssysteem gewijzigd | `docker diff <naam>` |
| Hoe is een image gebouwd | `docker history <image>` |
| Een shell in een container | `docker exec -it <naam> sh` |
| Verkeer en resources | `docker stats` |
| Een container stoppen zonder te wissen | `docker stop <naam>` (of `docker pause <naam>`) |

Twee velden uit `docker inspect` zijn voor een onderzoek extra belangrijk: of de container *privileged* draait en welke mappen van de host erin gemount zijn.

```bash
docker inspect --format '{{.HostConfig.Privileged}}' <naam>
docker inspect --format '{{json .Mounts}}' <naam>
```

Bewaar bewijs voordat je een container verwijdert: `docker diff`, `docker logs` en `docker export <naam> > container.tar` staan na `docker rm` weg.

## Containers als logbron

| Bron | Inhoud |
| :--- | :--- |
| `docker logs` of de logging-driver | Wat het programma naar stdout en stderr schrijft |
| Daemon-logs op de host (`journalctl -u docker`) | Starten, stoppen en fouten van containers |
| Auditd of Sysmon voor Linux | Welke commando's op de host en in containers draaien |
| Netwerklogs | Een container deelt vaak het IP-adres van de host (NAT, zie [NAT](/networking/nat)) of heeft een intern IP |

Een container heeft meestal **geen eigen agent**: laat de logs van de host en de logging-driver naar de SIEM sturen.

## SOC use

- **Onverwachte container**: een container die niemand heeft gestart, bijvoorbeeld een cryptominer of een tool voor verkenning. Check `docker ps -a`, de image en het commando waarmee hij gestart is.
- **Verbinding vanaf een container naar buiten**: het bronproces staat in een container; gebruik `docker top` of `ss -tanp` op de host om het proces te vinden.
- **Container met toegang tot de Docker-socket of `--privileged`**: behandel als een host-compromittering.
- **Een container die `exec` krijgt van een onbekende gebruiker**: kijk in de auditlogs en de bash-geschiedenis van de host.
- **Een kwetsbare image**: zoek de CVE's van de gebruikte softwareversies op. Zie [Vulnerability scanning](/security/vulnerability-scanning-basics).
- **MITRE-technieken**: Deploy Container (T1610), Escape to Host (T1611).

## Veilig draaien (checklist)

- [ ] Gebruik officiële of eigen, bijgewerkte images met een vaste versie (geen `latest`).
- [ ] Draai als niet-root (`USER`) en laat capabilities weg die niet nodig zijn (`--cap-drop=ALL`).
- [ ] Gebruik geen `--privileged` en mount de Docker-socket niet.
- [ ] Beperk mounts en maak ze `:ro` (alleen lezen) waar het kan.
- [ ] Stel resource-limieten in (`--memory`, `--cpus`).
- [ ] Publiceer poorten alleen op wat nodig is (`-p 127.0.0.1:8080:80`).
- [ ] Zet geheimen niet in de image of de omgeving; gebruik een secrets-voorziening.
- [ ] Stuur de logs naar de SIEM en patch host en images.

## Related

- [Patching](/security/patching-basics): geldt ook voor images.
- [Vulnerability scanning](/security/vulnerability-scanning-basics).
- [Firewalls](/security/firewall-basics) en [NAT](/networking/nat): hoe Docker verkeer doorstuurt.
- [Linux CLI](/linux/linux-cli-basics): de host waarop containers draaien.

## References

- [Docker Engine security](https://docs.docker.com/engine/security/): isolatie, daemon, capabilities.
- [Docker CLI reference](https://docs.docker.com/reference/cli/docker/): `ps`, `inspect`, `diff`, `logs`, `top`.
- [Docker and iptables](https://docs.docker.com/engine/network/packet-filtering-firewalls/): hoe Docker verkeer via iptables doorstuurt en waarom gepubliceerde poorten de regels van een host-firewall zoals ufw omzeilen.
- [OWASP Docker Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html).
- [MITRE ATT&CK T1610, Deploy Container](https://attack.mitre.org/techniques/T1610/) en [T1611, Escape to Host](https://attack.mitre.org/techniques/T1611/).

*[CVE]: Common Vulnerabilities and Exposures: een uniek nummer voor een bekende kwetsbaarheid
*[cgroups]: Control groups: een Linux-functie die resources voor processen begrenst
