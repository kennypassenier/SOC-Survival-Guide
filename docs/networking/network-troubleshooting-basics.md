---
outline: [2, 3]
---

# Netwerk Troubleshooting Fundamenten

Een gestructureerde aanpak voor het diagnosticeren en oplossen van netwerkproblemen, van fysieke verbindingen tot DNS-resolutie.

::: tip Interactieve versie
Met de [beslisboom per laag](/networking/troubleshooting-by-layer) beantwoord je vragen met ja of nee en kom je bij de laag waar de fout zit, met de commando's erbij.
:::

## Quick reference

### Checklist

1. Probleem definiëren
2. Getroffen systemen bepalen (één gebruiker, één applicatie, een afdeling, een segment of alles?)
3. Probleem isoleren
4. Fysieke verbinding controleren
5. Configuratie nakijken (IP, subnet, VLAN, ACL's op routers, switches, firewalls)
6. Ping en traceroute, van lokaal naar buiten
7. DNS en naamresolutie controleren
8. Netwerkverkeer bekijken (Wireshark, tcpdump)

### Gereedschap

| Tool | Windows | Linux | Waarvoor |
| :--- | :--- | :--- | :--- |
| Bereikbaarheid | `ping` | `ping` | ICMP, bereikbaarheid en round-trip time |
| Pad | `tracert` | `traceroute` | Waar vertraging of uitval zit |
| Verbindingen en routes | `netstat` | `netstat`, `ss`, `ip route` | Open poorten, verbindingen, routetabel |
| DNS | `nslookup` | `dig`, `nslookup` | Namen naar IP en omgekeerd |
| Interfaceconfig | `ipconfig` | `ip a`, `ifconfig` | IP, masker, gateway |
| Pakketten | Wireshark | `tcpdump`, Wireshark | Fouten en afwijkend verkeer |
| Fysiek | Kabeltester | Kabeltester | Kabels en connectoren |

### Symptoom naar oorzaak (uit het lab)

| Symptoom | Oorzaak | Oplossing |
| :--- | :--- | :--- |
| `apk add` geeft *temporary error*, ping op IP werkt, op naam niet | Geen nameserver in `/etc/resolv.conf` | `echo "nameserver 192.168.1.5" > /etc/resolv.conf` |
| Geen IP, `udhcpc` blijft *sending discover* | DHCP-server staat uit op pfSense | **Services > DHCP Server > LAN**: Enable, range, DNS en gateway |
| `FILESERVER` niet gevonden, ook niet als FQDN | Geen A-record in de zone `office.example` | A-record (en PTR) toevoegen op de DNS-server |
| FQDN werkt, korte naam niet | Geen zoekdomein | `echo "search office.example" >> /etc/resolv.conf` |
| Naam werkt, host over de VPN onbereikbaar | IPsec-tunnel *Disconnected* (SA verlopen) | **Status > IPsec > Connect P1 and P2s** |

### Labcommando's

::: code-group

<<< @/snippets/bash/troubleshooting-lab.sh#ts-dns-client{bash} [DNS-client]

<<< @/snippets/bash/troubleshooting-lab.sh#ts-dhcp{bash} [DHCP]

<<< @/snippets/bash/troubleshooting-lab.sh#ts-names{bash} [Namen en hosts]

:::

## Troubleshooting Methode

```mermaid
flowchart TD
    A["Geen verbinding"] --> B{"Link-led brandt<br/>en kabel zit vast?"}
    B -- nee --> B1["Layer 1: kabel, poort, wifi controleren"]
    B -- ja --> C{"Eigen IP-adres<br/>en gateway aanwezig?"}
    C -- nee --> C1["Layer 2/3: DHCP, VLAN en interface controleren"]
    C -- ja --> D{"Ping naar<br/>default gateway?"}
    D -- nee --> D1["Layer 2: ARP, switchpoort, VLAN"]
    D -- ja --> E{"Ping naar extern IP<br/>zoals 8.8.8.8?"}
    E -- nee --> E1["Layer 3: routering, NAT, firewall van de gateway"]
    E -- ja --> F{"Ping naar<br/>domeinnaam?"}
    F -- nee --> F1["Layer 7: DNS-server en resolv.conf"]
    F -- ja --> G["Netwerk werkt: probleem zit in de applicatie"]
```

Gebruikers melden vaak dat "alles" kapot is. Het eerste doel is de **scope verkleinen**: verzamel informatie bij gebruikers en monitoring, bepaal welke systemen getroffen zijn en of het lokaal of systemisch is.

Volg de OSI-lagen van beneden naar boven om de oorzaak te isoleren:

### Layer 1: Physical
- **Check:** Branden de lampjes op de netwerkkaart? Is de kabel aangesloten?
- **Actie:** Vervang kabels, test andere poorten op de switch.

Faalt layer 1, dan faalt alles erboven.

- **NIC:** kijk in de OS-logs naar hardwarefouten. Vervang de kaart of test met een USB-netwerkkaart.
- **Kabels:** vervang de UTP-kabel van host naar wandcontact en van patchpaneel naar switchpoort. Ook de kabel in de muur (wandcontact naar patchpaneel) kan stuk zijn; zonder kabeltester probeer je een ander wandcontact.
- **Switchpoort:** kan defect of bewust geblokkeerd zijn, bijvoorbeeld port security die maar één MAC-adres toelaat. Test op een andere poort in **hetzelfde VLAN**.

### Layer 2: Data Link (MAC & VLAN)
- **Check:** Kan ik andere hosts in hetzelfde subnet pingen?
- **Actie:** Controleer de ARP-cache (`arp -a`). Controleer of de switchpoort in het juiste VLAN zit.

- Controleer de ARP-cache op **beide** hosts op een foute MAC-naar-IP-koppeling.
- De **MAC-adrestabel** (CAM-tabel) van de switch koppelt MAC-adressen aan poorten. Verouderde of foute entries wis je.

### Layer 3: Network (IP, DHCP & DNS)
- **Check:** Heb ik een IP-adres? Klopt de default gateway?
- **DHCP:** Vernieuw de lease als er geen of een foutief (APIPA) IP-adres is.
- **DNS:** Controleer `/etc/resolv.conf`. Staat de juiste nameserver ingesteld?

Vijf vragen op layer 3:

1. Klopt het IP-adres van de host?
2. Klopt het subnetmasker?
3. Klopt de default gateway?
4. Bereikt de host de gateway?
5. Bereikt de gateway de host?

- **DHCP** leent adressen uit een pool. Naast IP, masker en gateway kan DHCP ook een DNS-server en een domeinnaam meegeven, zodat clients korte hostnamen kunnen gebruiken. Na het verlopen van de lease vraagt de client een nieuwe aan. Release en renew lost veel problemen op.
- **Werkt het op IP maar niet op naam**, dan is het naamresolutie. Veel ingewikkeld ogende problemen blijken DNS. Controleer eerst of de client een DNS-server heeft (`/etc/resolv.conf`), daarna de DNS-server zelf: ontbrekend of fout A-record in de zone, of een service die herstart moet worden.

## Commands

### Connectiviteit & Routing
Gebruik `ping` voor basisbereikbaarheid en `traceroute` om bottlenecks in het pad naar de bestemming op te sporen.

<<< @/snippets/bash/network.sh#dns{bash}

### Interface & IP Inspectie
<<< @/snippets/bash/network.sh#network-config{bash}

### DNS & Naamresolutie
Als pingen op IP werkt maar op naam niet, ligt het probleem bij de DNS-configuratie.

<<< @/snippets/bash/network.sh#dns{bash}

### Lab
Alle commando's uit het lab in volgorde staan bij [Network Troubleshooting Basics](/scripting/bash#sh-troubleshooting-lab).

## Scenarios

### Geen Internet (Linux)
- [ ] **1. IP Check:** `ip a` (Heb ik een adres?)
- [ ] **2. Gateway Check:** `ip route` (Is de gateway bekend?)
- [ ] **3. Ping Gateway:** `ping <gateway-ip>` (Is de router bereikbaar?)
- [ ] **4. Ping Extern IP:** `ping 8.8.8.8` (Werkt internet?)
- [ ] **5. Ping Naam:** `ping google.com` (Werkt DNS?)

### DHCP & DNS op pfSense
- **DHCP Server:** Controleer of de pool groot genoeg is en de juiste gateway/DNS meegeeft.
- **DNS Resolver:** Zorg dat de service actief is en lokale hostnames (A-records) correct zijn geregistreerd.

In het lab: **Services > DHCP Server > LAN**, *Enable DHCP server on LAN interface*, range @@net1@@.100 tot @@net1@@.110, DNS-server en gateway @@net1@@.1. Controleer daarna dat **Services > DNS Resolver** aanstaat.

::: info DNS resolver of DNS-server
Een resolver doet DNS-opvragingen voor de lokale clients, maar host zelf geen zonebestanden. Een DNS-server met zones (zoals `office.example`) bevat de A-, NS- en SOA-records van een domein.
:::

### Naamresolutie op een client
- Een **A-record** per host die je op naam wil bereiken; vink bij het aanmaken ook de **PTR** (reverse) aan.
- `search <domein>` in `/etc/resolv.conf` laat korte namen werken.
- Eén client in een ander netwerk? Een regel in **`/etc/hosts`** voorkomt dat alle DNS-verkeer over de VPN moet. `/etc/hosts` heeft voorrang op DNS.

### IPsec VPN Tunnels
Als verbindingen tussen locaties wegvallen:
- Controleer de status van **Phase 1** (Security Association) en **Phase 2**.
- Herstart de tunnel indien de status op *Disconnected* staat.

::: tip DNS Search Domain
Door een `search` domein toe te voegen in `/etc/resolv.conf` (bijv. `search bedrijf.local`), kun je servers bereiken via hun korte naam (`FILESERVER`) in plaats van de volledige FQDN.
:::

::: warning Test voor je afsluit
In het lab werkte de Samba-client na de DNS-fix, maar de verbinding met de share nog niet. Test altijd de eigenlijke taak van de gebruiker voor je een ticket sluit.
:::

## SOC use

- Een host die plots een andere DNS-server gebruikt of een onverwachte regel in `/etc/hosts` heeft, kan gemanipuleerd zijn (DNS-hijacking).
- Een onbekende DHCP-server op het netwerk (rogue DHCP) kan clients een kwaadaardige gateway of DNS-server geven.
- Weet hoe het netwerk normaal werkt: dat maakt afwijkingen in logs en captures zichtbaar.

## Related

- [Netwerk ligt plat](/guides/network-outage): dezelfde aanpak als stappenplan, met de commando's per stap en een afvinklijst.
- [DNS](/networking/dns-basics)
- [VPN](/networking/vpn-basics)
- [Wireshark](/tools/wireshark-basics)

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[DHCP]: Dynamic Host Configuration Protocol: kent automatisch IP-adres, gateway en DNS-server toe
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
*[FQDN]: Fully Qualified Domain Name: de volledige naam, zoals www.voorbeeld.be
*[VLAN]: Virtual LAN: een logische scheiding van een netwerk op layer 2
*[VPN]: Virtual Private Network: een versleutelde tunnel over een onvertrouwd netwerk
*[CAM]: Content Addressable Memory: de MAC-adrestabel van een switch
*[NIC]: Network Interface Card: de netwerkkaart
*[PTR]: Pointer record: DNS-record dat een IP-adres naar een naam vertaalt
