---
outline: [2, 3]
---

# Netwerkapparatuur & Infrastructuur

Overzicht van actieve netwerkcomponenten, van fysieke bekabeling tot intelligente firewalls en routers.

## Quick reference

| Apparaat | Laag | Doet |
| :--- | :--- | :--- |
| **NIC** | 1, 2 | Netwerkkaart die een server of client met het netwerk verbindt |
| **UTP-kabel en patchpaneel** | 1 | NIC naar wandcontactdoos, naar patchpaneel in de serverruimte, naar de switch |
| **Switch** | 2 | Verkeer binnen het LAN; kent per poort welke hosts erachter zitten |
| **Layer 3 switch** | 2, 3 | Switch die ook VLAN's maakt en ertussen routeert |
| **Router** | 3 | Verkeer tussen LAN's en naar andere routers |
| **Wireless access point** | 2 | Laat draadloze clients via een kabel naar de switch op het LAN |
| **Firewall** | 3 tot 7 | Regelt verkeer tussen vertrouwd en onvertrouwd, doet NAT |
| **Proxy** | 7 | Haalt webinhoud op voor clients en blokkeert slechte sites |
| **VPN** | 3 | Een "virtuele kabel" (bijvoorbeeld IPsec) zodat externe clients op het LAN zitten |
| **Hub, bridge, repeater** | 1, 2 | Verouderd: zie [Legacy Apparatuur](#legacy-apparatuur) |

Veel firewalls hebben ook VPN- en proxyfuncties.

| Taak (host) | Commando |
| :--- | :--- |
| Configuratiebestand | `cat /etc/network/interfaces` |
| IP en MAC | `ifconfig`, `ip a` |
| Default gateway | `netstat -rn` (regel met `0.0.0.0`) |

## Kerncomponenten

### Layer 2: Switches
Een switch verbindt apparaten binnen een lokaal netwerk (LAN) en stuurt frames op basis van MAC-adressen naar de juiste poort.
- **VLANs:** Virtuele scheiding van netwerken op dezelfde fysieke switch.
- **Layer 3 Switch:** Kan ook routeren tussen VLANs.

### Layer 3: Routers
Verbindt verschillende netwerken en bepaalt de optimale route voor IP-pakketten. De **default gateway** is de eerste router die een pakket tegenkomt wanneer het naar een ander netwerk moet.

### Beveiliging: Firewalls & Proxy's
- **Firewall:** Filtert verkeer op basis van regels (IP, poort, protocol). Werkt vaak met *Stateful Inspection* (onthoudt uitgaande verzoeken om antwoorden door te laten).
- **Proxy:** Treedt op als tussenpersoon voor clients; verbergt interne IP's en kan content filteren.
- **NAT (Network Address Translation):** Vertaalt private IP's naar een publiek IP-adres (Many-to-one) of koppelt een publiek IP aan een interne server (One-to-one).

### Endpoints & servers
- **Endpoint:** Het apparaat waarmee een gebruiker werkt: desktop, laptop, smartphone, printer. Endpoints zijn vaak het eerste doelwit.
- **Server:** Een computer die een dienst levert aan iedereen, zoals mail, web of printen.

### Legacy Apparatuur
- **Hub:** Stuurt alle verkeer naar alle poorten (inefficiënt, veel collisies).
- **Bridge:** Verbindt twee LAN-segmenten.
- **Repeater:** Versterkt elektrische signalen over lange afstanden.

### Typische opbouw

```mermaid
flowchart TD
    I["Internet"] --> FW["Firewall met NAT"]
    FW --> R["Router<br/>default gateway"]
    R --> SW["Layer 3 switch"]
    SW --> V10["VLAN 10<br/>werkstations"]
    SW --> V20["VLAN 20<br/>servers"]
    SW --> V30["VLAN 30<br/>gasten"]
```

## Commands

### Interface Inspectie
Controleer of interfaces statisch zijn geconfigureerd of via DHCP een IP ontvangen.

<<< @/snippets/bash/network.sh#network-config{bash}

### Routering & Connectiviteit
De routeringstabel bepaalt hoe pakketten het lokale netwerk verlaten.

<<< @/snippets/bash/network.sh#network-config{bash}
<<< @/snippets/bash/network.sh#dns{bash}

## Scenarios

### Statische Routes in pfSense
Wanneer een nieuw subnet (`10.10.10.0/24`) achter een interne router wordt geplaatst, moet de centrale firewall (bijv. pfSense) hiervan op de hoogte zijn:
1. **Gateway aanmaken:** Voeg het IP van de interne router toe als nieuwe gateway op de LAN-interface.
2. **Static Route:** Routeer het subnet `10.10.10.0/24` via deze nieuwe gateway.
3. **Firewall Regels:** Sta verkeer vanaf het nieuwe subnet toe op de LAN-interface (standaard staat dit vaak op `LAN net` alleen).

::: warning Asymmetrische Routering
Zonder statische route bereiken pakketten vanaf het nieuwe subnet de firewall wel, maar weet de firewall niet waar het antwoord heen moet. Het pakket wordt dan naar de ISP gestuurd en gaat verloren.
:::

### pfSense-lab stap voor stap {#pfsense-lab}

De oefening gebruikt GNS3 met een pfSense-firewall (ook router en DHCP-server en default gateway van het LAN), een interne router, twee Linux-hosts, een ISP en een webserver "op internet".

| Waar in pfSense | Wat je ziet of doet |
| :--- | :--- |
| **Interfaces > LAN (em1)** | Intern IPv4-adres (Static IPv4 Configuration) |
| **Interfaces > WAN (em0)** | Extern IPv4-adres en de **IPv4 Upstream gateway** (de ISP) |
| **Diagnostics > Ping** | Ping vanaf de firewall zelf, bijvoorbeeld naar de ISP |
| **Services > DHCP Server** | DHCP aan, bereik (in het lab `.100` tot `.200` van `192.168.1.0/24`), gateway die de clients krijgen |
| **Firewall > Rules > WAN** | Geen regels: alles inkomend wordt geweigerd |
| **Firewall > Rules > LAN** | Anti-lockout (webinterface op poort 80), allow LAN net naar any voor IPv4 en IPv6 |
| **System > Routing > Gateways** | Nieuwe gateway: interface LAN, naam Router, adres `192.168.1.254` |
| **System > Routing > Static Routes** | `10.10.10.0/24` via gateway Router |

Stappen om het subnet `10.10.10.0/24` achter de interne router bereikbaar te maken:

1. Router: `eth0` `192.168.1.254/24` met gateway `192.168.1.1`, `eth1` `10.10.10.1/24`.
2. Linux-2: `10.10.10.100/24` met gateway `10.10.10.1`.
3. Linux-2 pingt de router wel, de firewall niet: de firewall krijgt de ping, maar kent de weg terug niet.
4. In pfSense: gateway **Router** toevoegen, statische route naar `10.10.10.0/24`, telkens **Apply Changes**.
5. LAN-regel: bron **LAN net** vervangen door **any** (in het lab; in productie een aparte regel voor het nieuwe subnet).
6. Linux-2 bereikt nu de firewall en de webserver.

Een statische of DHCP-configuratie in `/etc/network/interfaces` (een regel met `#` staat uit):

```txt
# Static config for eth0
auto eth0
iface eth0 inet static
    address 192.168.1.254
    netmask 255.255.255.0
    gateway 192.168.1.1

# DHCP config for eth0
auto eth0
iface eth0 inet dhcp
```

Gebruik een van beide, niet allebei voor dezelfde interface.

::: details Waarom staat er geen regel op WAN en werkt internet toch?
Elke interface heeft een onzichtbare laatste regel "deny everything". pfSense is stateful: het onthoudt verzoeken van binnen en laat het antwoord van buiten door zonder aparte regel. Een nieuwe verbinding van buiten wordt geweigerd; daarom kan de webserver de ISP wel pingen, maar de firewall niet.
:::

### Labcommando's {#lab}

::: code-group

<<< @/snippets/bash/network-devices.sh#ndev-host{bash} [Host]

<<< @/snippets/bash/network-devices.sh#ndev-test{bash} [Testen]

:::

## SOC use

- Een standaardregel "LAN net naar any" laat malware vrij naar buiten. In productie beperk je uitgaand verkeer, bijvoorbeeld tot HTTPS via de proxy.
- Weet waar een host zijn adres en gateway vandaan haalt: DHCP of een statisch bestand. Een gewijzigde gateway kan verkeer langs een aanvaller sturen.
- Firewall- en proxylogs tonen wat een host naar buiten probeerde; de proxy kent de URL's, de firewall de verbindingen.

## Concepts

### LAN en WAN {#lan-wan}

Een LAN verbindt computers in een beperkt gebied. Vroeger had elke leverancier zijn eigen technologie (Arcnet, Token Ring); vandaag is Ethernet over twisted pair de standaard, met 1 Gbps (1000Base-T) tot aan de werkplek. Draadloos gaat van 54 Mbps (802.11g) tot veel hogere snelheden in recente standaarden.

Een WAN verbindt locaties over grote afstand via een gehuurde verbinding van een provider, bijvoorbeeld Frame Relay met routers in een ster- of meshtopologie. WAN-verkeer is veel trager dan het LAN: bescherm het tegen verzadiging.

Zo hangen de apparaten samen in een klein kantoor.

```mermaid
flowchart LR
    PC["Client (NIC)"] -- UTP --> W["Wandcontactdoos"] --> P["Patchpaneel"] --> SW["Switch"]
    AP["Access point"] --> SW
    SW --> R["Router"] --> FW["Firewall"] --> I["Internet"]
```

## Related

- [IP-adressering](/networking/ip-addressing-basics): netwerk, host en gateway.
- [Firewalls](/security/firewall-basics): regels en statefulness.
- [DHCP](/networking/dhcp-basics): hoe hosts hun adres krijgen.
- [VPN](/networking/vpn-basics) en [Routering](/networking/routing-basics).

*[NIC]: Network Interface Card: de netwerkkaart van een computer
*[UTP]: Unshielded Twisted Pair: de gangbare netwerkkabel
*[WAN]: Wide Area Network: een netwerk over grote afstand tussen locaties
*[LAN]: Local Area Network: een netwerk in een beperkt gebied
*[ISP]: Internet Service Provider: de partij die de verbinding met internet levert

*[DHCP]: Dynamic Host Configuration Protocol: kent automatisch IP-adres, gateway en DNS-server toe
*[NAT]: Network Address Translation: vervangt private adressen en poorten door een publiek adres

*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
