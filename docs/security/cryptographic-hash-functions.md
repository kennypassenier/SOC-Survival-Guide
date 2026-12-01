---
outline: [2, 3]
---

# Cryptographic Hash Functions

Een hashfunctie zet data van elke grootte om in een vaste, korte waarde: de hash of vingerafdruk. Hashes controleren integriteit en identificeren bestanden zonder de inhoud te delen.

## Quick reference

| Platform | Commando |
| :--- | :--- |
| OpenSSL (Linux, macOS) | `openssl dgst -md5 <bestand>`, `openssl dgst -sha256 <bestand>` |
| Linux | `md5sum <bestand>`, `sha256sum <bestand>` |
| PowerShell | `Get-FileHash <bestand>` |
| CMD | `certutil -hashfile <bestand> SHA256` |

| Wat verandert de hash? | |
| :--- | :--- |
| Naam, extensie of map | Nee |
| Eén teken in de inhoud, ook een spatie | Ja, volledig |

| Functie | Sterkte | Gebruikt voor |
| :--- | :--- | :--- |
| **MD5** | 128 bit | Wachtwoordopslag en handtekeningen in oudere systemen, snelle vingerafdruk |
| **SHA-1** | 160 bit | Digitale handtekeningen (verouderd) |
| **SHA-2** | 256 tot 512 bit | TLS, integriteit, IOC's |
| **CRC** | | Foutdetectie, geen beveiliging |

### Lab {#lab}

::: code-group

<<< @/snippets/bash/hash-lab.sh#hash-prepare{bash} [Voorbereiden]

<<< @/snippets/bash/hash-lab.sh#hash-dgst{bash} [MD5 en SHA-256]

<<< @/snippets/bash/hash-lab.sh#hash-avalanche{bash} [Avalanche]

:::

::: info Typfouten in de cursus
De cursus noemt `sha556sum` en "OpenSLL". Bedoeld zijn `sha256sum` en OpenSSL.
:::

## Concepts

### Eigenschappen

- **Deterministisch:** dezelfde invoer geeft altijd dezelfde hash.
- **Avalanche effect:** een minimale wijziging in de invoer verandert de hash volledig.
- **One-way:** uit een hash is de oorspronkelijke data niet terug te rekenen.
- **Collision resistant:** het is praktisch onmogelijk twee verschillende invoeren met dezelfde hash te vinden.

### Veelgebruikte algoritmen

| Algoritme | Lengte | Status |
| :--- | :--- | :--- |
| **MD5** | 128 bit | Onveilig tegen botsingen, nog bruikbaar voor een snelle vingerafdruk |
| **SHA-1** | 160 bit | Onveilig, uit gebruik |
| **SHA-256** | 256 bit | Standaard voor integriteit en IOC's |
| **SHA-512** | 512 bit | Sterker, grotere uitvoer |

### Toepassingen

- **File integrity:** controleren of gedownloade software ongewijzigd is.
- **Malware-analyse:** een hash opzoeken in VirusTotal zonder het bestand te uploaden.
- **Wachtwoordopslag:** wachtwoorden worden gehasht opgeslagen, bij voorkeur met *salt* en een trage functie zoals bcrypt of Argon2.
- **Digitale handtekeningen:** de hash wordt ondertekend in plaats van het hele bestand.

```mermaid
flowchart LR
    F["Gedownload bestand"] --> H["SHA-256 berekenen"]
    H --> V{"Gelijk aan de hash<br/>van de leverancier?"}
    V -- ja --> OK["Bestand is ongewijzigd"]
    V -- nee --> BAD["Bestand is gewijzigd of beschadigd"]
```

## Commands

Per platform staat de hash-opdracht in de referenties: [sha256sum](/scripting/bash#sh-sha256sum), [Get-FileHash](/scripting/powershell#ps-get-filehash) en [certutil](/scripting/cmd#cmd-certutil).

::: code-group

<<< @/snippets/bash/security.sh#hashes{bash} [Linux]

<<< @/snippets/ps/file.ps1#hash{powershell} [PowerShell]

<<< @/snippets/cmd/processing.bat#certutil{cmd} [CMD]

:::

## SOC use

- Vergelijk de hash van een verdacht bestand met bekende IOC's voordat je het uitvoert.
- Een andere hash dan de officiële van de leverancier wijst op een gewijzigd bestand.
- Malware hernoemen verandert de hash niet: een vertrouwde naam (`svchost.exe`) met een bekende malwarehash blijft malware.
- Bij een incident hash je elke IOC die je op een systeem vindt. Forensisch onderzoekers hashen ook hun eigen tools, om te bewijzen dat die bekend en veilig zijn.
- Een hash is niet terug te rekenen, maar een gehasht wachtwoord valt wel te raden met een *dictionary attack*: woorden hashen en vergelijken. Tools: John the Ripper, Hashcat.

## Collisions {#collisions}

Er zijn oneindig veel mogelijke bestanden en maar een eindig aantal hashes, dus twee bestanden kunnen ooit dezelfde hash geven: een *collision*. Hoe sterker de functie, hoe kleiner die kans. MD5 is zwakker dan SHA-2, maar snel en nog veel gebruikt.

*[IOC]: Indicator of Compromise: een aanwijzing voor een inbreuk, zoals een hash, IP-adres of domein
