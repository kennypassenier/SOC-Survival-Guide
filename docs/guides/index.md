# Guides

Stappenplannen voor een situatie: wat je eerst controleert en wat daarna. Een onderwerppagina zegt wat iets is; een gids zegt in welke volgorde je het nakijkt. Elke gids begint met een overzicht op één scherm en eindigt met een afvinklijst.

## Netwerk

| Gids | Wanneer |
| :--- | :--- |
| [Netwerk ligt plat](/guides/network-outage) | Eén host heeft geen verbinding, of geen internet. |
| [Website of dienst onbereikbaar](/guides/service-unreachable) | Het netwerk werkt, maar één website of dienst niet. |
| [VPN-tunnel werkt niet](/guides/vpn-tunnel) | De tunnel komt niet op, of staat op "Established" en er gaat niets door. |

## Onderzoek

| Gids | Wanneer |
| :--- | :--- |
| [Verdacht Windows-systeem](/guides/windows-triage) | Een Windows-host is mogelijk gecompromitteerd en je wilt snel vastleggen wat er draait. |
| [Verdacht netwerkverkeer](/guides/pcap-analysis) | Je hebt een capture, of maakt er een, en zoekt wat er gebeurde. |
| [Observables onderzoeken](/guides/observable-research) | Een ticket bevat IP-adressen of domeinen en je moet beoordelen of het IOC's zijn. |

## Beheer

| Gids | Wanneer |
| :--- | :--- |
| [Een systeem patchen](/guides/patching) | Updates installeren op Windows, Debian of Ubuntu en in een Docker-container. |

## Related

- De commando's in de gidsen komen uit de [CLI-referentie](/scripting/), waar ook alle parameters staan.
- [Troubleshooting per laag](/networking/troubleshooting-by-layer) is de interactieve beslisboom naast de netwerkgidsen.
