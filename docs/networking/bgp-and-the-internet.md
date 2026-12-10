---
aside: false
---

# BGP & het echte internet <Badge type="info" text="Networking" /> <Badge type="tip" text="Animatie" />

Hoe netwerken van verschillende organisaties routes uitwisselen, hoe BGP een pad kiest, hoe je van een IP-adres naar een AS komt en wat RPKI wel en niet beschermt.

## Concepts

### AS, prefix en wie wat uitgeeft
Een **AS** (*autonomous system*) is een netwerk met één routeringsbeleid, met een AS-nummer (ASN). Een **prefix** is een adresblok, zoals `1.1.1.0/24`. Met BGP vertelt een AS aan zijn buren welke prefixen het kan bereiken.

IANA verdeelt AS-nummers en adresblokken over vijf regionale registers (RIR's): AFRINIC, APNIC, ARIN, LACNIC en RIPE NCC. Een bedrijf of school krijgt zijn adressen meestal van een LIR (een lid van een RIR, meestal een provider), niet rechtstreeks van de RIR.

| AS-nummers | Waarvoor | Bron |
| :--- | :--- | :--- |
| 64496 t/m 64511 en 65536 t/m 65551 | documentatie en voorbeelden | RFC 5398 |
| 64512 t/m 65534 en 4200000000 t/m 4294967294 | privégebruik | RFC 6996 |
| de meeste andere | publiek, door een RIR aan één organisatie uitgegeven | IANA |

Private AS-nummers horen uit het AS_PATH te verdwijnen voor een route aan het internet wordt doorgegeven (RFC 6996). Een prefix en een AS-nummer zijn twee aparte dingen uit het register: een AS mag een prefix uit een andere regio aankondigen.

### Transit, peering en een IXP
Tussen twee AS'en ligt meestal een afspraak. BGP zelf vervoert alleen routes; de afspraken bepalen welke routes een AS aan wie doorgeeft, met filters en route-maps.

| Afspraak | Wat het is |
| :--- | :--- |
| **Transit** | Een klant betaalt een provider. De provider brengt het verkeer van de klant naar het hele internet en kondigt de prefixen van de klant aan iedereen aan. |
| **Peering** | Twee netwerken wisselen alleen verkeer uit voor elkaars eigen klanten, meestal zonder geld. Ze geven elkaars routes niet door aan hun andere buren. |
| **IXP** | Een gedeeld switchnetwerk (een *Internet Exchange Point*) waar veel netwerken op aansluiten, zodat ze met één kabel met veel anderen kunnen peeren. |

### Een BGP-sessie
BGP draait over **TCP, poort 179**. De berichten hebben een type: **1** OPEN (AS-nummer, hold time, router-ID), **2** UPDATE (routes), **3** NOTIFICATION (een fout; de sessie valt) en **4** KEEPALIVE. Een buur doorloopt de toestanden Idle, Connect, Active, OpenSent, OpenConfirm en Established. In de meting zagen we alleen Idle, Active en Established: OpenSent en OpenConfirm duren samen minder dan een milliseconde.

| Toestand | Betekenis |
| :--- | :--- |
| `Idle` | Doet niets, probeert te beginnen. |
| `Active` | De TCP-verbinding is mislukt (bijvoorbeeld een RST op poort 179) en FRR wacht 30 seconden voor een nieuwe poging. |
| `Established` | De routers praten met elkaar. Dat zegt nog niets over routes. |
| `(Policy)` in de plaats van het aantal prefixen | De sessie is op, maar er is geen beleid: er gaat niets over (RFC 8212). |

::: warning Established is geen route
Een eBGP-sessie zonder policy neemt niets aan en geeft niets door. Zo gaat een vergeten filter niet per ongeluk het halve internet op. In FRR staat dit aan met `bgp ebgp-requires-policy` (de standaard bij `frr defaults traditional`).
:::

### Hoe BGP een pad kiest
Een router kan meerdere paden naar hetzelfde prefix kennen. BGP kiest met een vaste volgorde van regels. De belangrijkste twee:

1. **Local-preference** (hoger wint, standaard 100). Alleen binnen het eigen AS; dit is het beleid dat een beheerder instelt.
2. **De kortste AS_PATH.** Elke router zet zijn eigen AS vooraan als hij een route aan een eBGP-buur geeft. Het kortste pad wint.

Local-preference komt vóór de lengte van het AS_PATH: beleid wint van de kortste weg. Met AS_PATH-prepend maak je een pad bewust langer, zodat anderen het minder snel kiezen.

**Lusbescherming:** een router die zijn eigen AS al in het AS_PATH ziet staan, neemt de route niet aan. Zo kan een route niet rondgaan in een ring.

**Herstel:** FRR breekt een eBGP-sessie direct af als de interface naar de buur wegvalt, en kiest dan het pad dat al klaarstond. In de meting vervangt de kernel de route 67 ms na de breuk. Valt de verbinding weg zonder dat de interface uitgaat (een storing verderop bij de provider), dan telt de *hold time* en duurt het veel langer.

### RPKI en route leaks
Een BGP-router gelooft zijn buren. Twee dingen kunnen daardoor misgaan:

- **Een hijack:** een AS kondigt een prefix aan dat niet van hem is, bijvoorbeeld een specifieker prefix (BGP kiest bij het doorsturen de meest specifieke route).
- **Een route leak:** een route gaat verder dan de afspraak toestaat (RFC 7908), bijvoorbeeld een klant die routes van de ene provider aan een andere doorgeeft. Dan kan verkeer tussen twee grote netwerken ineens via een klein netwerk lopen.

**RPKI** (*Resource Public Key Infrastructure*, RFC 6480) laat de houder van een prefix ondertekend vastleggen welk AS dat prefix mag aankondigen: een **ROA**. Een router met *origin validation* (RFC 6811) toetst elke route:

| Uitkomst | Betekenis |
| :--- | :--- |
| **Valid** | Een ROA past: dit AS mag dit prefix aankondigen. |
| **Invalid** | Er is een ROA voor het prefix, maar die past niet (ander AS, of een te specifiek prefix). |
| **NotFound** | Er is geen ROA voor dit prefix. |

RPKI beoordeelt alleen de **origin**. Een route leak met een kloppende origin ziet RPKI niet; daarvoor zijn filters nodig op wat je aanneemt en doorgeeft.

## Animatie

Een BGP-sessie van begin tot einde in een lab met drie AS'en: een sessie die opkomt zonder beleid, routes die over de sessie gaan, een ring met lusbescherming, een kabel die breekt, local-preference die het pad verandert en een hijack met RPKI.

<PacketWizard scenario="bgp" />

::: info Wat is gemeten en wat niet
De stappen over de sessie, de routes, de ring, het herstel en local-preference zijn gemeten (FRR 10.3, 26 november 2026). De laatste twee stappen, de hijack en RPKI, zijn protocol (RFC 6811 en RFC 7908) in hetzelfde lab en niet gemeten.
:::

## Van een IP-adres naar een AS
Welk AS kondigt het prefix van een publiek adres aan? `whois` staat niet overal op, maar de dienst van Team Cymru beantwoordt dezelfde vraag via DNS: je vraagt een TXT-record op een naam die het adres bevat, met de octetten **omgekeerd**.

<<< @/snippets/bash/netdiag.sh#netdiag-asn{bash}

Het antwoord heeft vijf velden met `|` ertussen: origin-AS, prefix, land, RIR en datum van uitgifte. Bij `1.1.1.1` is dat AS 13335 (Cloudflare) en prefix `1.1.1.0/24`; bij `8.8.8.8` is het AS 15169 (Google) en `8.8.8.0/24`. Het land komt uit het register en is niet geschikt voor geolocatie; de datum is de datum van uitgifte, niet van de laatste wijziging.

::: code-group

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-asn{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#netdiag-cmd-asn{cmd} [CMD]

:::

Welke paden de verzamelpunten van RIPE NCC (RIS) nu naar een prefix kennen, toont de *looking glass* van RIPEstat. In de meting waren er 365 paden naar `1.1.1.0/24`, gezien vanaf 23 verzamelpunten; één daarvan was het kortst.

## Een prefix en zijn origin controleren {#praktijk}

RIPEstat geeft twee antwoorden die je bij een verdacht adres kunt gebruiken. De eerste toont de paden die de verzamelpunten van RIS kennen, de tweede toetst de origin tegen RPKI.

<<< @/snippets/bash/bgp-lookup.sh#bgp-lg{bash}

In de looking glass zijn `rrcs` de verzamelpunten, `peers` de buren daarvan en `as_path` het pad. In de meting kwamen alle 365 paden naar `1.1.1.0/24` uit bij AS 13335 als laatste AS. Verschillende origins voor hetzelfde prefix zijn een reden om verder te kijken.

<<< @/snippets/bash/bgp-lookup.sh#bgp-rpki{bash}

| Status | Betekenis |
| :--- | :--- |
| `valid` | Een ROA past: dit AS mag dit prefix aankondigen |
| `invalid_asn` | Er is een ROA, maar voor een ander AS |
| `invalid_length` | Het aangekondigde prefix is specifieker dan de ROA toestaat |
| `unknown` | Er is geen ROA voor dit prefix (*NotFound*) |

::: warning Een geldige origin is geen geldig pad
RPKI toetst alleen wie het prefix aankondigt. Een route leak met een kloppende origin geeft toch `valid`. Een afwijkend `as_path` in de looking glass is dan het enige spoor.
:::

## Commands

De commando's met parameters staan in de referenties:

- [Tunnels & routering (FRR)](/scripting/bash#sh-tunnels): `show bgp summary`, `show bgp ipv4 unicast`
- [DNS met dig](/scripting/bash#sh-dig), [DNS-onderzoek](/scripting/powershell#ps-dns) en [nslookup](/scripting/cmd#cmd-dns) voor de AS-opzoeking

<<< @/snippets/bash/netdiag.sh#netdiag-frr{bash}

## SOC use

- **Verrijk een IOC met zijn AS.** Bij een verdacht IP-adres vertelt het AS en de organisatie erachter of het om een hostingprovider, een bekende dienst of een onverwachte regio gaat. Een nieuw gevonden C2-adres in een hostingnetwerk is iets anders dan hetzelfde adres in een groot cloudnetwerk.
- **Een hijack of leak ziet een organisatie vaak niet zelf.** Verkeer dat via een onverwacht AS loopt, of een prefix van jullie dat een ander AS aankondigt, ontdek je met routemonitoring (zoals RIPEstat of een BGP-monitoringdienst). Laat een ROA maken voor eigen prefixen en controleer de status.
- **Filter wat je van buren aanneemt.** Een prefixfilter op elke buur, het maximum aantal prefixen en RPKI-validatie op de rand verkleinen de kans op een leak. Dit is een afspraak per buur, niet iets wat BGP zelf doet.
- **Private AS-nummers of private adressen op het internet** (bijvoorbeeld `10.0.0.0/8` met AS 65000 in het pad) horen er niet te staan; zie je ze, dan is er een lek in de configuratie van een leverancier.
- **BGP-sessies die op en neer gaan** (flapping) en NOTIFICATION-berichten in de logs zijn het eerste teken van een storing of misbruik.

## References

* **Interne referenties:** [Routering, OSPF & VRRP](/networking/routing-basics), [Tunnels](/networking/tunnels-basics) en [VPN-basics](/networking/vpn-basics).
* **Standaarden:**
  * [RFC 4271: BGP-4](https://datatracker.ietf.org/doc/html/rfc4271) en [RFC 8212: standaard-beleid voor eBGP](https://datatracker.ietf.org/doc/html/rfc8212).
  * [RFC 6480: RPKI](https://datatracker.ietf.org/doc/html/rfc6480), [RFC 6811: origin validation](https://datatracker.ietf.org/doc/html/rfc6811) en [RFC 7908: route leaks](https://datatracker.ietf.org/doc/html/rfc7908).
  * [RFC 5398](https://datatracker.ietf.org/doc/html/rfc5398) en [RFC 6996](https://datatracker.ietf.org/doc/html/rfc6996) voor documentatie- en private AS-nummers.
* **RIPEstat:** [Data API](https://stat.ripe.net/docs/02.data-api/), [rpki-validation](https://stat.ripe.net/docs/02.data-api/rpki-validation.html) (parameters `resource` en `prefix`; statussen `valid`, `invalid_asn`, `invalid_length`, `unknown`) en [looking-glass](https://stat.ripe.net/docs/02.data-api/looking-glass.html).
* **Meetgegevens:** FRR 10.3, Debian 13, gemeten op 26 november 2026.

*[ASN]: Autonomous System Number: het nummer van een AS.
*[IXP]: Internet Exchange Point: een gedeeld switchnetwerk waar netwerken met elkaar peeren.
*[RPKI]: Resource Public Key Infrastructure: ondertekende gegevens over wie een prefix mag aankondigen.
*[ROA]: Route Origin Authorization: een RPKI-verklaring dat een AS een prefix mag aankondigen.
*[RIR]: Regional Internet Registry: een van de vijf registers die adressen en AS-nummers uitgeven.

*[BGP]: Border Gateway Protocol: het protocol waarmee netwerken van verschillende organisaties routes uitwisselen, over TCP-poort 179
*[C2]: Command and Control: de server waarmee een aanvaller geïnfecteerde systemen aanstuurt
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[IOC]: Indicator of Compromise: een aanwijzing voor een inbreuk, zoals een hash, IP-adres of domein
*[OSPF]: Open Shortest Path First: een link-state routeringsprotocol binnen één netwerk
*[VPN]: Virtual Private Network: een versleutelde tunnel over een onvertrouwd netwerk
*[VRRP]: Virtual Router Redundancy Protocol: twee routers delen één virtueel gateway-adres, en de Backup neemt over als de Master uitvalt
