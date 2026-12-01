---
outline: [2, 3]
---

# Cryptography Basics

Cryptografie beschermt vertrouwelijkheid, integriteit en authenticiteit van data. Als SOC-analist ben je geen cryptograaf, maar je moet wel herkennen wat versleuteld, gehasht of alleen gecodeerd is.

## Quick reference

| Algoritme | Sleutellengte | Type | Gebruik |
| :--- | :--- | :--- | :--- |
| **3DES** | 168 bit | Symmetrisch | Oudere producten |
| **AES** | 256 bit | Symmetrisch | Wifi, VPN, bestandssystemen |
| **RSA** | 512 tot 4096 bit | Asymmetrisch | Publieke-sleutelversleuteling, SSL/TLS, digitale handtekeningen |

| Begrip | Betekenis |
| :--- | :--- |
| **Encryption / decryption** | Plaintext omzetten naar ciphertext en terug |
| **Cipher** | Het algoritme dat versleutelt en ontsleutelt |
| **Key** | De invoer die bepaalt hoe de cipher de tekst omzet; moderne sleutels zijn pseudo-willekeurig en 128 tot 4096 bit lang |
| **Symmetrisch / asymmetrisch** | Eén gedeelde sleutel of een sleutelpaar |

::: info RSA-sleutels
512 bit en andere korte RSA-sleutels gelden vandaag als onveilig. Kies minstens 2048 bit.
:::

### Caesar-cipher {#caesar}

Een *shift cipher*: elke letter schuift *n* plaatsen op in het alfabet (0 tot 25). De sleutel is *n*. Met sleutel 3 wordt A een D en B een E; `frph phhw ph!` wordt terug `come see me!`.

<<< @/snippets/bash/symmetric.sh#crypto-caesar{bash}

| Stap in `caesar.py` | Invoer |
| :--- | :--- |
| Modus | `encrypt`, of iets anders voor decrypt |
| Tekst | De plaintext of ciphertext |
| Sleutel | Een getal, of `n` als je de sleutel niet kent |
| Zonder sleutel | Het programma probeert alle 26 sleutels; kies de zin die leesbaar is |

Alleen letters A tot Z worden verschoven. Leestekens zoals `!` blijven staan, wat een Caesar-tekst gemakkelijk herkenbaar maakt. Met maar 26 sleutels is brute force direct mogelijk.

## Concepts

### Begrippen

- **Plaintext en ciphertext:** leesbare data tegenover versleutelde, onleesbare data.
- **Cipher en sleutel:** het algoritme en het geheim dat het aanstuurt.
- **Kerckhoffs' principe:** de veiligheid moet berusten op de geheimhouding van de **sleutel**, nooit op het algoritme.

### Doelen (CIA)

| Doel | Betekenis | Middel |
| :--- | :--- | :--- |
| **Confidentiality** | Alleen bevoegden kunnen lezen | Encryptie |
| **Integrity** | Data is niet gewijzigd | Hashfuncties, handtekeningen |
| **Authenticity** | De afzender is wie hij zegt te zijn | Digitale handtekeningen, certificaten |

### Encoding, encryptie en hashing

| Methode | Omkeerbaar | Sleutel | Doel |
| :--- | :--- | :--- | :--- |
| **Encoding** (Base64) | Ja | Nee | Data transporteerbaar maken |
| **Encryptie** (AES, RSA) | Ja, met sleutel | Ja | Vertrouwelijkheid |
| **Hashing** (SHA-256) | Nee | Nee | Integriteit, vingerafdruk |

::: warning Base64 is geen beveiliging
Iedereen kan Base64 zonder sleutel decoderen. Aanvallers gebruiken het veel om payloads te verbergen in scripts en logs.
:::

### Symmetrisch versus asymmetrisch

| Eigenschap | [Symmetrisch](/security/symmetric-cryptography) | [Asymmetrisch](/security/asymmetric-cryptography) |
| :--- | :--- | :--- |
| Sleutels | Eén gedeelde sleutel | Publiek en privaat key pair |
| Snelheid | Snel | Langzaam |
| Probleem | Key exchange | Rekenkracht en key management |
| Voorbeeld | AES | RSA, Ed25519 |

In de praktijk gebruikt TLS beide: asymmetrisch om een sleutel af te spreken en symmetrisch voor de data. Zie ook [Hashfuncties](/security/cryptographic-hash-functions).

### Doel en geschiedenis {#geschiedenis}

Cryptografie laat twee partijen communiceren zonder dat een derde het begrijpt, ook als die het bericht onderschept, tenzij hij cipher en sleutel kent. In de Tweede Wereldoorlog versleutelde Duitsland berichten met de Enigma-machine; wie de exacte instellingen niet kende, kon ze niet lezen. Marian Rejewski en later Alan Turing kraakten Enigma, wat de geallieerde marine hielp om U-boten te ontwijken. Moderne algoritmen combineren meestal modulaire rekenkunde met XOR.

## Commands

Parameters staan bij [base64 & tr](/scripting/bash#sh-base64) en [openssl](/scripting/bash#sh-openssl).

<<< @/snippets/bash/processing.sh#encoding{bash}

## SOC use

- Base64, hex en ROT13 of een Caesar-shift zien eruit als "versleuteld", maar zijn met een klik terug te zetten. Probeer dat eerst bij verdachte tekst in een script of log.
- Een algoritme met een korte sleutel (3DES, RSA onder 2048 bit) in een scanrapport of certificaat is een bevinding.

## References

* **Interne referenties:** [Symmetric](/security/symmetric-cryptography), [Asymmetric](/security/asymmetric-cryptography), [Hash functions](/security/cryptographic-hash-functions)
* **Standaarden:** [NIST SP 800-131A Rev. 2: Transitioning the Use of Cryptographic Algorithms and Key Lengths](https://csrc.nist.gov/pubs/sp/800/131/a/r2/final)

*[3DES]: Triple DES: verouderd symmetrisch algoritme dat DES drie keer toepast
*[AES]: Advanced Encryption Standard: het gangbare symmetrische versleutelingsalgoritme, meestal met een sleutel van 256 bit
*[TLS]: Transport Layer Security: versleutelt verkeer, onder meer voor HTTPS
