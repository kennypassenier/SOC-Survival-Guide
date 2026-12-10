# Guides

Stappenplannen voor een situatie: wat je eerst controleert en wat daarna. Een onderwerppagina zegt wat iets is; een gids zegt in welke volgorde je het nakijkt. Elke gids begint met een overzicht op één scherm en eindigt met een afvinklijst.

## Netwerk

| Gids | Wanneer |
| :--- | :--- |
| [Netwerk ligt plat](/guides/network-outage) | Eén host heeft geen verbinding, of geen internet. |
| [Website of dienst onbereikbaar](/guides/service-unreachable) | Het netwerk werkt, maar één website of dienst niet. |
| [VPN-tunnel werkt niet](/guides/vpn-tunnel) | De tunnel komt niet op, of staat op "Established" en er gaat niets door. |
| [Onbekend netwerk verkennen](/guides/unknown-network) | Je zit op een netwerk dat je niet kent en wilt weten wie en wat er is, eerst passief, dan met toestemming actief. |
| [SSH-login lukt niet](/guides/ssh-login-fails) | `REMOTE HOST IDENTIFICATION HAS CHANGED`, `Permission denied (publickey)` of een sleutel die te ruim leesbaar is. |

## Onderzoek

| Gids | Wanneer |
| :--- | :--- |
| [Verdacht Windows-systeem](/guides/windows-triage) | Een Windows-host is mogelijk gecompromitteerd en je wilt snel vastleggen wat er draait. |
| [Verdacht netwerkverkeer](/guides/pcap-analysis) | Je hebt een capture, of maakt er een, en zoekt wat er gebeurde. |
| [Observables onderzoeken](/guides/observable-research) | Een ticket bevat IP-adressen of domeinen en je moet beoordelen of het IOC's zijn. |
| [Alert in de SIEM of EDR beoordelen](/guides/siem-alert-triage) | Er staat een alert in de queue en je moet beslissen of het een incident is. |
| [Inlogpogingen onderzoeken](/guides/login-attempts) | Veel mislukte aanmeldingen, of een geslaagde login die er niet hoort. |
| [Nieuw of gewijzigd account](/guides/new-account) | Een account is aangemaakt, ingeschakeld of aan een beheerdersgroep toegevoegd. |
| [Nieuwe service, taak of opstartitem](/guides/new-persistence) | Een service, geplande taak of Run-sleutel die niemand herkent. |
| [Verdacht proces](/guides/suspicious-process) | Een proces met een vreemde naam, ouder of verbinding. |
| [Webverkeer van een besmette host](/guides/web-activity-hunt) | Een alert noemt een kwaadaardige URL of een geblokkeerd domein. |
| [Verdachte mail onderzoeken](/guides/phishing-mail) | Een gebruiker meldt een mail met een link of bijlage. |
| [Onbekend logbestand analyseren](/guides/log-analysis) | Je krijgt een log (bijvoorbeeld `auth.log`) en moet vinden wat er gebeurde. |

## Beheer

| Gids | Wanneer |
| :--- | :--- |
| [Een systeem patchen](/guides/patching) | Updates installeren op Windows, Debian of Ubuntu en in een Docker-container. |
| [Unquoted service path](/guides/unquoted-service-path) | Services opsporen waarvan het pad spaties zonder aanhalingstekens bevat, en het lek dichten. |

## Related

- De commando's in de gidsen komen uit de [CLI-referentie](/scripting/), waar ook alle parameters staan.
- [Troubleshooting per laag](/networking/troubleshooting-by-layer) is de interactieve beslisboom naast de netwerkgidsen.
