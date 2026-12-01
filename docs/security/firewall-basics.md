---
outline: [2, 3]
---

# Firewalls

Een firewall filtert netwerkverkeer op basis van regels. Ze zijn de eerste verdedigingslinie en een belangrijke logbron bij het reconstrueren van een incident.

## Quick reference

### iptables

| Onderdeel | Betekenis |
| :--- | :--- |
| `-L` | Regels per chain tonen |
| `-A INPUT` | Regel **achteraan** de INPUT-chain toevoegen |
| `-s <ip of net>` | Bronadres |
| `-p tcp` | Protocol |
| `--dport <poort>` | Doelpoort |
| `-j ACCEPT` / `-j DROP` | *Jump*: stop met verwerken en voer de actie uit |
| `-F` | *Flush*: alle regels wissen |

| Chain | Verkeer |
| :--- | :--- |
| **INPUT** | Naar de host |
| **OUTPUT** | Van de host |
| **FORWARD** | Door de host heen (routering, NAT) |

- Regels worden **van boven naar beneden** gelezen; de **eerste match** wint.
- De standaard **policy** van iptables is `ACCEPT`: wat geen regel matcht, mag door. Dat is de uitzondering op het default-deny-principe.
- `-A` voegt altijd onderaan toe. Een ACCEPT na een DROP die al matcht, heeft geen effect.
- `-I INPUT <n>` voegt een regel in op positie *n*; `--line-numbers` toont de posities.
- `-P INPUT DROP` maakt van de policy een echte default deny. Laat eerst bestaande verbindingen (en je eigen SSH) toe, anders sluit je jezelf buiten.

<<< @/snippets/bash/firewall.sh#fw-iptables-order{bash}

<<< @/snippets/bash/firewall.sh#fw-iptables-policy{bash}

### Uiteindelijke regelset van het lab

Admin (10.0.0.1): TCP 22 en 80. User (10.0.0.2): TCP 21, 22 en 80. Vijf regels, zonder aparte DROP per dienst:

<<< @/snippets/bash/firewall.sh#iptables{bash}

### Labcommando's

::: code-group

<<< @/snippets/bash/firewall-lab.sh#fw-lab-granular{bash} [Deel 1: regels]

<<< @/snippets/bash/firewall-lab.sh#fw-lab-test{bash} [Deel 2: testen]

:::

## Concepts

Een firewall verkleint het aanvalsoppervlak. De hoofdtaak is toegang **mogelijk maken** van een onvertrouwd naar een vertrouwd netwerk of host, op een gecontroleerde manier.

### Firewalltypen

| Type | Werking | Toepassing |
| :--- | :--- | :--- |
| **Packet filtering** | Filtert op IP, poort en protocol, zonder status (stateless) | Snelle basisfilter |
| **Stateful inspection** | Houdt de status van verbindingen bij | Standaard voor moderne firewalls |
| **Application layer (WAF/proxy)** | Inspecteert de payload, zoals HTTP | Bescherming van webservers |
| **Next-generation (NGFW)** | Combineert het bovenstaande met IPS en applicatieherkenning | Perimeterbeveiliging |

| | Netwerkgebaseerd | Hostgebaseerd |
| :--- | :--- | :--- |
| Plaats | Tussen netwerken | Op de host zelf, met de resources van de host |
| Beheer | Op afstand vanaf enkele beveiligde beheerhosts | Lokaal met scripts of GUI |
| Voorbeelden | Cisco ASA, Palo Alto Networks, Juniper, Smoothwall, pfSense | Windows Defender Firewall, iptables, de firewall in de meeste AV-suites |

- **Packet filtering** is wat verouderd maar nog in gebruik, zoals Cisco-ACL's tussen VLAN's: snel en efficiënt.
- **Stateful:** je schrijft regels in één richting; antwoorden op toegelaten sessies mogen automatisch terug.
- **Application layer:** controleert bijvoorbeeld of verkeer op poort 80 echt HTTP is. Of dat nog een firewall of al een proxy is, is een eeuwige discussie.
- **NGFW:** een pakket kan door de regels raken maar alsnog tegengehouden worden door deep packet inspection, IPS of anti-malware.
- Een **WAF** regelt geen verkeersstromen maar filtert HTTP op typische webaanvallen.

### Regels en principes

- **Default deny:** wat niet expliciet is toegestaan, wordt geblokkeerd.
- **Volgorde telt:** regels worden van boven naar beneden verwerkt en de eerste match wint.
- **Inbound en outbound:** filter inkomend verkeer streng en beperk uitgaand verkeer om C2 en datalekken te bemoeilijken.
- **Minimaal openen:** open per dienst alleen de nodige poorten en bronnen.
- Elke firewall heeft zijn eigen syntax. Schrijf eerst in gewone taal uit wat de firewall moet doen, daarna pas de regels.

::: tip Waar draait wat
Linux gebruikt `iptables` of `nftables`. Windows gebruikt de *Windows Defender Firewall with Advanced Security*. Netwerkapparaten zoals pfSense draaien `pf`.
:::

```mermaid
flowchart TD
    P["Binnenkomend pakket"] --> R1{"Regel 1 komt overeen?"}
    R1 -- ja --> A1["Actie van regel 1: allow of deny"]
    R1 -- nee --> R2{"Regel 2 komt overeen?"}
    R2 -- ja --> A2["Actie van regel 2"]
    R2 -- nee --> RN["... verdere regels ..."]
    RN --> DD["Default deny: pakket wordt geblokkeerd"]
```

### Lessen uit het iptables-lab

- Een nieuwe regel met `-A` belandt onder de DROP-regels en wordt nooit bereikt. Oplossing in het lab: `-F` en de hele set opnieuw in de juiste volgorde plakken. Sneller en zonder moment waarop de firewall openstaat: de regel invoegen met `-I`.
- Met een afsluitende DROP voor het subnet zijn aparte DROP-regels per dienst overbodig.
- Test met een poortscan vanaf elke client (`nmap -sT`) of de firewall doet wat de eisen zeggen.
- Een default policy `DROP` kan op een systeem met consoletoegang, maar op een remote systeem sluit je jezelf makkelijk buiten.

::: warning DROP ALL is hier geen DROP ALL
De cursus noemt de laatste regel "DROP ALL", maar `-s 10.0.0.0/24 -j DROP` weigert alleen verkeer uit dat subnet. Andere bronnen vallen terug op de policy `ACCEPT` en mogen nog steeds alles. Een echte DROP ALL maak je met `-P INPUT DROP`.
:::

## Commands

Parameters staan in de referenties: [iptables & VPN](/scripting/bash#sh-iptables), [netsh](/scripting/cmd#cmd-netstat) en [Netwerkcmdlets](/scripting/powershell#ps-netwerkcmdlets).

::: code-group

<<< @/snippets/bash/firewall.sh#iptables{bash} [Regelset]

<<< @/snippets/bash/firewall-lab.sh#fw-lab-granular{bash} [Lab deel 1]

<<< @/snippets/bash/firewall-lab.sh#fw-lab-test{bash} [Lab deel 2]

:::

## SOC use

- Veel geweigerde pakketten van één bron wijzen op scanning, zie [Nmap](/tools/nmap-basics).
- Plotseling uitgeschakelde of aangepaste regels zijn een indicator voor aanvallers die zich verbergen. Op Windows toont `Get-NetFirewallProfile` per profiel of de firewall aanstaat, zie [Netwerkcmdlets](/scripting/powershell#ps-netwerkcmdlets).
- Een ACCEPT-regel onderaan een chain die nooit matcht, is een klassieke misconfiguratie: controleer de volgorde.
- Zie [Poorten & Protocollen](/networking/ports-and-protocols) om geblokkeerd verkeer te duiden.

## Related

- [IDS](/security/ids-basics)
- [VPN](/networking/vpn-basics)
- [Nmap](/tools/nmap-basics)

## References

- [iptables(8) man page](https://man7.org/linux/man-pages/man8/iptables.8.html)

*[C2]: Command and Control: de server waarmee een aanvaller geïnfecteerde systemen aanstuurt
*[VPN]: Virtual Private Network: een versleutelde tunnel over een onvertrouwd netwerk
*[WAF]: Web Application Firewall: filtert HTTP-verkeer op applicatieniveau
*[NGFW]: Next-Generation Firewall
*[NAT]: Network Address Translation
