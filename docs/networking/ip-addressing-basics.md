---
outline: [2, 3]
---

# IP-Adressering & Connectiviteit

Fundamenten van IPv4-adressering, routering en het Address Resolution Protocol (ARP) voor netwerkbeheer en triage.

## Quick reference

| Taak | Linux | Windows |
| :--- | :--- | :--- |
| IP, masker en MAC | `ip a`, `ifconfig` | `ipconfig /all` |
| Default gateway | `netstat -r`, `ip route` | `route print` |
| Statische config (Debian) | `cat /etc/network/interfaces` | |
| Gateway testen | `ping -c 4 <gateway>` | `ping <gateway>` |
| ARP-cache | `arp -a` | `arp -a` |
| ARP in Wireshark | Displayfilter `arp` | |

| Begrip | Waarde |
| :--- | :--- |
| **IPv4** | 32 bit, vier octetten van 0 tot 255, bijvoorbeeld `192.168.10.100` |
| **IPv6** | 128 bit |
| **Subnetmasker** | `255` = netwerkdeel, `0` = hostdeel; `255.255.255.0` is `/24` |
| **MAC-adres** | 12 hexadecimale tekens, uniek op het lokale segment; hoofdletters maken niet uit |
| **Broadcast-MAC** | `ff:ff:ff:ff:ff:ff` |

### ifconfig lezen {#ifconfig}

| Veld (oude ifconfig) | Veld (`ip a`) | Betekenis |
| :--- | :--- | :--- |
| `HWaddr` | `link/ether` | MAC-adres |
| `inet addr` | `inet` | IPv4-adres |
| `Mask` | `/24` achter het adres | Subnetmasker |
| `lo` | `lo` | Loopback: het systeem praat met zichzelf |
| `eth0`, `ens5` | `eth0`, `ens5` | De netwerkkaart |

## Theorie & Concepten

### IPv4 Structuur
IPv4 gebruikt 32-bit adressen in vier octetten (0-255). Het subnetmasker bepaalt welk deel het netwerk identificeert en welk deel de host.
- **Netwerkdeel:** Gemarkeerd door `255` in het masker (bijv. `/24` of `255.255.255.0`).
- **Hostdeel:** Gemarkeerd door `0` in het masker.

Bij een prefix `/n` blijven $32 - n$ bits over voor hosts. Het aantal bruikbare hostadressen is:

$$\text{hosts} = 2^{32-n} - 2$$

De twee uitzonderingen zijn het netwerkadres (alle hostbits `0`) en het broadcastadres (alle hostbits `1`).

| Prefix | Masker | Bruikbare hosts |
| :--- | :--- | :--- |
| `/24` | `255.255.255.0` | $2^8 - 2 = 254$ |
| `/16` | `255.255.0.0` | $2^{16} - 2 = 65\,534$ |
| `/30` | `255.255.255.252` | $2^2 - 2 = 2$ (typisch voor punt-naar-punt) |

### Default Gateway
Voor communicatie buiten het eigen subnet is een router (default gateway) nodig. Zonder correcte gateway-configuratie kan een host alleen lokale apparaten bereiken.

### Address Resolution Protocol (ARP)

```mermaid
sequenceDiagram
    participant A as Host A (192.168.1.15)
    participant N as Alle hosts (broadcast)
    participant G as Gateway (192.168.1.1)
    A->>N: ARP-request: wie heeft 192.168.1.1?
    G-->>A: ARP-reply: 192.168.1.1 is CC:CC:CC:33:33:33
    Note over A: Slaat het resultaat op in de ARP-cache
```
ARP vertaalt Layer 3 IP-adressen naar Layer 2 MAC-adressen.
1. **Request:** Broadcast ("Wie heeft IP X?").
2. **Reply:** Unicast ("Ik ben X, hier is mijn MAC").
3. **Cache:** Resultaat wordt tijdelijk opgeslagen om netwerkverkeer te beperken.

::: tip SOC Insight
Meerdere IP-adressen die naar hetzelfde MAC-adres verwijzen in de ARP-cache kunnen duiden op **ARP Spoofing** (Man-in-the-Middle).
:::

## Commands

### Netwerkinterfaces
Gebruik `ip a` voor een gedetailleerd overzicht van interfaces en IP-adressen. `ifconfig` is verouderd maar komt nog voor op oudere systemen.

<<< @/snippets/bash/network.sh#network-config{bash}

### Routering & ARP
De routeringstabel toont de *default gateway*. De ARP-cache bevat de koppelingen tussen IP- en MAC-adressen binnen het lokale subnet.

<<< @/snippets/bash/network.sh#network-config{bash}

### Connectiviteit testen
Test de verbinding stapsgewijs: lokale gateway, extern IP, en tenslotte DNS-naam.

<<< @/snippets/bash/network.sh#dns{bash}

## Scenarios

### Netwerk Troubleshooting
Volg deze volgorde bij verbindingsproblemen:
1. **Lokaal:** Heeft de interface een IP? (`ip a`)
2. **Gateway:** Staat de default gateway in de tabel? (`ip route`)
3. **Punt-naar-punt:** Is de gateway bereikbaar? (`ping <gateway-ip>`)
4. **Extern:** Is een extern adres bereikbaar? (`ping 8.8.8.8`)

### ARP-analyse
- **Lokaal verkeer:** ARP-request gaat direct naar de doelhost.
- **Extern verkeer:** De host doet een ARP-request voor de **MAC van de gateway**, niet de uiteindelijke bestemming. De router handelt de rest af.
- **Wederzijds:** Na een ARP-reply stuurt de ontvanger vaak zelf een ARP-request terug naar de vrager, omdat hij verwacht dat er meer verkeer volgt. Twee pings naar twee bestemmingen geven zo vier ARP-requests.
- **Cache:** Pingt een host twee adressen in een ander netwerk, dan blijft de ARP-cache gelijk: er staat alleen de MAC van de router in.

### Labcommando's {#lab}

De oefening gebruikt GNS3 met vier Linux-hosts, twee switches en een router tussen `192.168.0.0/24` en `192.168.1.0/24`.

::: code-group

<<< @/snippets/bash/ip-addressing.sh#ipa-config{bash} [Configuratie]

<<< @/snippets/bash/ip-addressing.sh#ipa-test{bash} [Verbinding]

<<< @/snippets/bash/ip-addressing.sh#ipa-arp{bash} [ARP]

<<< @/snippets/bash/ip-addressing.sh#ipa-gns3{bash} [GNS3]

:::

- Staat de gateway verkeerd in `/etc/network/interfaces`, dan verschijnt hij niet als default gateway in `netstat -r`.
- Valt de router weg, dan bereikt `192.168.0.0/24` het andere netwerk niet meer; de hosts in het eigen netwerk blijven bereikbaar.
- In een virtuele omgeving zoals GNS3 veranderen MAC-adressen bij elke herstart. Echte hardware houdt zijn MAC, al kunnen smartphones een willekeurig MAC gebruiken voor privacy.

## Routering {#routering}

Een router heeft een IP-adres in elk netwerk dat hij verbindt, bijvoorbeeld `192.168.10.1` en `192.168.11.1`. Hosts in hetzelfde netwerk praten rechtstreeks (via ARP), hosts in een ander netwerk gaan via de gateway. Een router stuurt pakketten voor onbekende netwerken door naar zijn eigen gateway, bijvoorbeeld richting internet.

```mermaid
flowchart LR
    A["192.168.10.10"] --- S1["Switch"]
    B["192.168.10.20"] --- S1
    S1 --- R["Router<br/>192.168.10.1 | 192.168.11.1"]
    R --- S2["Switch"]
    S2 --- C["192.168.11.10"]
    S2 --- D["192.168.11.20"]
```

TCP, UDP en de bekende poorten staan op [Poorten & Protocollen](/networking/ports-and-protocols).

## SOC use

- Kan een host niets buiten zijn netwerk bereiken, controleer eerst de gateway: `netstat -r` en een ping ernaar. Zie [Netwerk ligt plat](/guides/network-outage).
- Een ARP-cache waarin het MAC van de gateway plots verandert, of waarin twee IP's hetzelfde MAC hebben, wijst op ARP-spoofing.
- Een onverwachte wijziging in `/etc/network/interfaces` of de routeringstabel kan verkeer omleiden.

*[GNS3]: Graphical Network Simulator 3: software om netwerken met routers, switches en hosts te simuleren

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[DNS]: Domain Name System: vertaalt namen naar IP-adressen
