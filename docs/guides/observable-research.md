# Observables onderzoeken <Badge type="info" text="Gids" />

Een ticket bevat IP-adressen en domeinen. Zoek per observable op wat er bekend is, noteer het in het ticket en beslis of het een IOC is. Raak de infrastructuur zelf nooit aan.

## Overview

| Stap | Vraag | Waar | Verdacht |
| :--- | :--- | :--- | :--- |
| [1. Ticket lezen](#stap-ticket) | Wat is de context, wat mag ik delen en doen? | Description, TLP, PAP | |
| [2. Observables](#stap-observables) | Welke IP's en domeinen? | Tab **Observables** | |
| [3. IP-adres](#stap-ip) | Wat weet VirusTotal over dit IP? | Detection, Details, Relations | Veel *malicious*-verdicts, onverwacht land, kwaadaardige communicating files |
| [4. Domein](#stap-domein) | Wat weet VirusTotal over dit domein? | Detection, Details (DNS, Whois), Relations | Recent aangemaakt, verdachte registrant |
| [5. Beslissen](#stap-beslissen) | Genoeg om IOC te markeren? | Schakelaar **IoC** | |
| [6. Vastleggen](#stap-vastleggen) | Kan een collega mijn oordeel volgen? | Description van elke observable | |

## Steps

### 1. Ticket lezen {#stap-ticket}

- Lees de **Description**: wat is er gebeurd en waarom is het ticket gemaakt? Zie de [5 W's](/soc/security-ticketing#de-beschrijving-lezen-5-w-s).
- **TLP** bepaalt met wie je informatie mag delen, **PAP** welke acties je mag ondernemen. Bij PAP AMBER mag je VirusTotal gebruiken, bij RED alleen logs lezen. Zie [TLP en PAP](/detection/network-observables#tlp-en-pap).

### 2. Observables openen {#stap-observables}

Tab **Observables** in de case. Waarden zijn meestal gedefangd (`123[.]123[.]123[.]123`, `badguy[.]com`); laat dat zo.

### 3. Een IP-adres onderzoeken {#stap-ip}

Open [VirusTotal](https://www.virustotal.com) > **Search** en plak het gedefangde IP.

| Tab | Noteer |
| :--- | :--- |
| **Detection** | Aantal malicious-verdicts, bv. "VirusTotal: 7 malicious" |
| **Details** > *Basic Properties* | Land en AS-label, bv. "ASN Label: Prager Connect GmbH. Country: DE" |
| **Relations** > *Passive DNS Replication* | Domeinen bij dit IP (maximaal 3 noteren, gedefangd) |
| **Relations** > *Communicating Files* | Aantal bestanden en welke kwaadaardig zijn; bij grote aantallen volstaat "veel (1 miljoen+), deels malicious" |

Snel het AS controleren vanaf de commandline kan via Team Cymru (een DNS-vraag aan Team Cymru, niet aan het IP zelf):

::: code-group

<<< @/snippets/bash/netdiag.sh#netdiag-asn{bash} [Linux]

<<< @/snippets/ps/netdiag.ps1#netdiag-ps-asn{powershell} [PowerShell]

<<< @/snippets/cmd/netdiag.bat#netdiag-cmd-asn{cmd} [CMD]

:::

Houd rekening met [tegenindicaties](/detection/network-observables#adjudicatie-wat-maakt-een-observable-verdacht): een cloud- of CDN-IP draagt veel onschuldige diensten.

### 4. Een domein onderzoeken {#stap-domein}

| Tab | Noteer |
| :--- | :--- |
| **Detection** | Aantal malicious-verdicts |
| **Details** > *Last DNS Records* | IP('s) van het A-record, bv. "DNS A Record: 123.123.123.123" |
| **Details** > *Whois* | Admin Organization en aanmaakdatum, bv. "Admin Org: GitHub, Inc. Domain Created: Feb-6 2014" |
| **Relations** > *Communicating Files* | Aantal bestanden die met het domein communiceren |

Een domein dat kort voor de eerste waarneming werd geregistreerd is verdacht; schrijf dat letterlijk op ("aangemaakt 2 weken voor de eerste waarneming").

### 5. Beslissen {#stap-beslissen}

Is er zonder verdere context genoeg om dit als IOC te markeren? Zet dan de schakelaar **IoC** aan. Er is niet altijd een juist antwoord; weeg verdicts, relaties en tegenindicaties af.

### 6. Vastleggen {#stap-vastleggen}

Hover over **Description** > **Edit**, vul je bevindingen in en klik **Save**. Herhaal voor elke observable.

## Checklist

- [ ] Description, TLP en PAP van het ticket gelezen
- [ ] Elk IP: verdicts, land, AS-label, passive DNS, communicating files genoteerd
- [ ] Elk domein: verdicts, A-record, Whois (organisatie, aanmaakdatum), communicating files genoteerd
- [ ] Tegenindicaties overwogen (cloud, CDN, VPN, herallocatie)
- [ ] IOC-schakelaar gezet waar het bewijs volstaat
- [ ] Geen enkele observable rechtstreeks benaderd

## Related

- [Network Observables](/detection/network-observables): theorie, Pyramid of Pain, TLP en PAP
- [Security Ticketing](/soc/security-ticketing): TheHive en closure codes

*[IOC]: Indicator of Compromise: een spoor dat op een compromittering wijst, zoals een IP-adres of hash
*[TLP]: Traffic Light Protocol: regels voor het delen van informatie
*[PAP]: Permissible Actions Protocol: welke acties toegestaan zijn bij een onderzoek
*[CDN]: Content Delivery Network
