# DNSSEC <Badge type="info" text="Networking" /> <Badge type="tip" text="DNS" />

**DNSSEC** (*DNS Security Extensions*) voegt aan DNS een **digitale handtekening** toe, zodat een resolver kan controleren dat een antwoord echt van de eigenaar van de zone komt en onderweg niet is aangepast. DNSSEC zorgt voor **authenticiteit en integriteit**, niet voor geheimhouding: de vragen en antwoorden zijn nog steeds leesbaar.

## Quick reference

| Vraag | Antwoord |
| :--- | :--- |
| Probleem dat het oplost | Een nepantwoord of een vergiftigde cache (*cache poisoning*): de client krijgt een vals IP-adres |
| Hoe | Elk record krijgt een handtekening (RRSIG), te controleren met de publieke sleutel van de zone (DNSKEY) |
| Vertrouwen | Een keten van de root-zone naar de TLD en daarna naar het domein (via DS-records) |
| Wat het niet doet | Versleutelen. Daarvoor zijn DNS over TLS (DoT) en DNS over HTTPS (DoH) |
| Wie controleert | De **validerende resolver**, niet de client zelf |
| Wat de client merkt | Bij een mislukte controle een `SERVFAIL` in plaats van een antwoord |

## Recordtypen

| Record | Wat het is |
| :--- | :--- |
| **DNSKEY** | De publieke sleutel van de zone |
| **RRSIG** | De handtekening over een set records (RRset) |
| **DS** | *Delegation Signer*: een hash van de DNSKEY van een kindzone, opgeslagen in de bovenliggende zone. Dit bouwt de vertrouwensketen |
| **NSEC / NSEC3** | Bewijs dat een naam of recordtype **niet bestaat** (zodat ook een `NXDOMAIN` echt is). NSEC3 maakt het opsommen van de zone lastiger |

## Hoe de keten werkt

```text
root-zone (.)  --DS-->  TLD (bijvoorbeeld .be)  --DS-->  voorbeeld.be  --RRSIG-->  www.voorbeeld.be A
   |                          |                               |
 trust anchor            DNSKEY + RRSIG                 DNSKEY + RRSIG
```

De resolver kent de sleutel van de root-zone (*trust anchor*) en volgt de DS-records omlaag. Klopt een handtekening of een schakel niet, dan antwoordt de resolver met `SERVFAIL`. Een domein zonder DNSSEC is **onsigned** (*insecure*): dat geeft geen fout, maar ook geen bescherming.

## Commando's

| Doel | Commando |
| :--- | :--- |
| Handtekeningen meevragen | `dig +dnssec voorbeeld.example A` |
| Is het antwoord gevalideerd? | Kijk in `dig` naar de vlag `ad` (*authenticated data*) in de header |
| De sleutel van een zone | `dig DNSKEY voorbeeld.example +short` |
| De DS in de bovenliggende zone | `dig DS voorbeeld.example +short` |
| Volledige keten controleren | `delv voorbeeld.example` (hoort bij BIND) |
| Controleren wat een resolver doet zonder validatie | `dig +cd voorbeeld.example` (*checking disabled*) |
| In Wireshark | `dns.flags.authenticated == 1`, of filter op `dns.qry.type == 46` (RRSIG) en `== 48` (DNSKEY) |

Als een domein met `dig` een `SERVFAIL` geeft, maar met `+cd` wel een antwoord: de validatie is mislukt (verlopen handtekening, ontbrekende DS). Dan is het DNSSEC, niet de zone zelf, die faalt.

## Typische fouten

| Symptoom | Oorzaak |
| :--- | :--- |
| `SERVFAIL` voor één domein, rest werkt | Verlopen RRSIG, of een DS in de bovenliggende zone die niet bij de DNSKEY past (na een sleutelwissel of een verhuizing naar een andere provider) |
| `SERVFAIL` voor alle gesigneerde domeinen | De resolver heeft een verkeerde klok of een verouderde trust anchor |
| Antwoord zonder `ad`-vlag | Het domein is niet gesigneerd, of de resolver valideert niet |
| Grote UDP-antwoorden die wegvallen | DNSSEC-antwoorden zijn groot; een firewall die DNS over UDP boven 512 bytes of over TCP blokkeert, breekt het. Zie [MTU & MSS](/networking/mtu-and-mss) |

## SOC use

- **DNS-hijack of cache poisoning**: zonder DNSSEC kan een aanvaller een vals antwoord in de cache van een resolver krijgen. Met DNSSEC faalt zo'n antwoord de validatie. Zie [DNS](/networking/dns-basics).
- **`SERVFAIL`-pieken** in resolver-logs voor één domein: kan een aanval (aanvaller probeert vals antwoord) of een misconfiguratie zijn. Vergelijk met `+cd`.
- **Betrouwbaarheid van een domein beoordelen**: een domein met DNSSEC is moeilijker te kapen, maar zegt niets over of het zelf goedaardig is. Phishing-domeinen zijn soms gewoon gesigneerd.
- **DoH/DoT omzeilen je DNS-logging**: DNSSEC verandert dat niet. Zie [Network observables](/detection/network-observables).
- **Zone walking**: met NSEC (niet met NSEC3) kan een aanvaller alle namen in een zone opsommen; relevant bij verkenning.

## Related

- [DNS](/networking/dns-basics): de basis van vragen, antwoorden en foutcodes.
- [Network observables](/detection/network-observables): domeinen en DNS als observable.
- [BGP & het internet](/networking/bgp-and-the-internet): RPKI is voor routes wat DNSSEC voor namen is.

## References

- [RFC 4033, DNS Security Introduction and Requirements](https://www.rfc-editor.org/rfc/rfc4033), [RFC 4034, Resource Records](https://www.rfc-editor.org/rfc/rfc4034) en [RFC 4035, Protocol Modifications](https://www.rfc-editor.org/rfc/rfc4035).
- [RFC 5155, NSEC3](https://www.rfc-editor.org/rfc/rfc5155).
- [BIND 9 documentation: dig](https://bind9.readthedocs.io/en/latest/manpages.html#dig-dns-lookup-utility): `+dnssec`, `+cd` en de vlag `ad`.
- [BIND 9 documentation: delv](https://bind9.readthedocs.io/en/latest/manpages.html#delv-dns-lookup-and-validation-utility).
- [Wireshark display filter reference: DNS](https://www.wireshark.org/docs/dfref/d/dns.html).

*[DoH]: DNS over HTTPS: DNS-verkeer versleuteld in HTTPS
*[DoT]: DNS over TLS: DNS-verkeer versleuteld met TLS, standaard op poort 853
*[DS]: Delegation Signer: record in de bovenliggende zone met een hash van de sleutel van de kindzone
