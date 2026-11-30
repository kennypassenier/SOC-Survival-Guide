# Asymmetric Cryptography

Asymmetrische cryptografie gebruikt een key pair: een publieke sleutel die je deelt en een private sleutel die je geheimhoudt. Wat met de ene sleutel wordt gedaan, kan alleen met de andere worden teruggedraaid.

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
