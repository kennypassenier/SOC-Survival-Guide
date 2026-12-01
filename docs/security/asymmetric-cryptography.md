---
outline: [2, 3]
---

# Asymmetric Cryptography

Asymmetrische cryptografie gebruikt een key pair: een publieke sleutel die je deelt en een private sleutel die je geheimhoudt. Wat met de ene sleutel wordt gedaan, kan alleen met de andere worden teruggedraaid.

## Quick reference

| Taak | Commando |
| :--- | :--- |
| Privésleutel maken | `openssl genpkey -algorithm rsa -out <naam>private.key` |
| Publieke sleutel afleiden | `openssl rsa -pubout -in <naam>private.key -out <naam>public.key` |
| Versleutelen voor iemand | `openssl pkeyutl -encrypt -inkey <ontvanger>public.key -pubin -in <in> -out <uit>.enc` |
| Ontsleutelen | `openssl pkeyutl -decrypt -inkey <eigen>private.key -in <in>.enc -out <uit>` |

| Optie van `pkeyutl` | Betekenis |
| :--- | :--- |
| `-inkey` | De sleutel die gebruikt wordt |
| `-pubin` | Die sleutel is een publieke sleutel |
| `-in` / `-out` | Invoer- en uitvoerbestand; zonder `-out` naar het scherm |

| Eigenschap | Asymmetrisch |
| :--- | :--- |
| Lost op | Sleuteldistributie (de privésleutel gaat nooit weg) en sleutelbeheer (één paar per persoon) |
| Nadeel | Trager en minder efficiënt; niet geschikt voor lange sessies |
| Levert ook | Authenticiteit en non-repudiation via handtekeningen |

### Lab: een bericht voor Sally {#lab}

::: code-group

<<< @/snippets/bash/asymmetric.sh#asym-keys{bash} [1. Sleutels]

<<< @/snippets/bash/asymmetric.sh#asym-send{bash} [2. Versturen]

<<< @/snippets/bash/asymmetric.sh#asym-receive{bash} [3. Ontvangen]

:::

Cybrary versleutelt met `sallypublic.key`; Sally ontsleutelt met `sallyprivate.key`. Omgekeerd heeft Sally `cybrarypublic.key` nodig om iets voor Cybrary te versleutelen.

### Wat staat in een certificaat {#certificaat}

| Veld | Inhoud |
| :--- | :--- |
| **Issuer** | De CA die het certificaat uitgaf |
| **Subject** | De eigenaar (*subscriber*): persoon, organisatie, server, applicatie of apparaat |
| **Validity** | Datum van uitgifte en vervaldatum |
| **Public key** | De publieke sleutel van de subject |
| **Signature** | De digitale handtekening van de CA |

Netwerken gebruiken certificaten om alleen vertrouwde apparaten en applicaties toe te laten. Persoonlijke certificaten in Chrome staan onder **Settings > Privacy and Security > Security > Manage Certificates**.

## Concepts

### Key pairs

| Bewerking | Sleutel van de verzender | Sleutel van de ontvanger | Doel |
| :--- | :--- | :--- | :--- |
| **Versleutelen** | Publieke sleutel van de ontvanger | Eigen private sleutel | Vertrouwelijkheid |
| **Ondertekenen** | Eigen private sleutel | Publieke sleutel van de verzender | Authenticiteit en non-repudiation |

::: tip Ezelsbrug
Versleutelen doe je met de **publieke** sleutel van de ontvanger. Ondertekenen doe je met je **eigen private** sleutel.
:::

```mermaid
sequenceDiagram
    participant A as Verzender
    participant B as Ontvanger
    A->>A: Hash van het bericht berekenen
    A->>A: Hash ondertekenen met de eigen private sleutel
    A->>B: Bericht en handtekening
    B->>B: Handtekening controleren met de publieke sleutel van A
    B->>B: Eigen hash van het bericht vergelijken
    Note over B: Gelijk: authentiek en ongewijzigd
```

### Algoritmen

| Algoritme | Gebruik | Opmerking |
| :--- | :--- | :--- |
| **RSA** | Versleuteling en handtekeningen | Gangbaar, minimaal 2048 bit |
| **ECC / Ed25519** | Handtekeningen, SSH-sleutels | Kortere sleutels bij gelijke sterkte |
| **Diffie-Hellman** | Key exchange | Basis van TLS-sleutelafspraak |

### PKI en certificaten

- **Digitaal certificaat:** koppelt een publieke sleutel aan een identiteit en is ondertekend door een **Certificate Authority (CA)**.
- **Public Key Infrastructure (PKI):** het geheel van CA's, certificaten en regels voor uitgifte en intrekking.
- **Chain of trust:** een certificaat wordt vertrouwd als de keten naar een vertrouwde root-CA klopt.
- **Digitale handtekening:** gemaakt met de privésleutel van de afzender, gecontroleerd met diens publieke sleutel. E-signing-diensten zoals DocuSign steunen hierop.

```mermaid
flowchart TD
    R["Root-CA<br/>zelfondertekend, vertrouwd door het OS"] --> I["Intermediate CA"]
    I --> C["Servercertificaat<br/>www.voorbeeld.be"]
    C --> B["Browser controleert de keten<br/>tot de vertrouwde root"]
```

## Commands

Parameters staan bij [openssl](/scripting/bash#sh-openssl).

<<< @/snippets/bash/security.sh#openssl{bash}

::: details Voorbeeldscript: sleutels uitproberen
Dit script probeert een reeks versleutelde bestanden te ontsleutelen met alle beschikbare sleutels.

<<< @/snippets/bash/cryptography-keeper.sh#keeper{bash}
:::

## SOC use

- Verlopen of zelfondertekende certificaten in TLS-verkeer verdienen aandacht.
- Een private sleutel die in een repository of op een gedeelde schijf staat, moet als gecompromitteerd worden beschouwd.

*[CA]: Certificate Authority: de partij die certificaten uitgeeft en ondertekent
*[PKI]: Public Key Infrastructure: certificaten, CA's en regels voor vertrouwen
*[TLS]: Transport Layer Security: versleutelt verkeer, onder meer voor HTTPS
