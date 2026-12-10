# Voorbeeldnamen

Alle voorbeelden in deze kennisbank gebruiken verzonnen namen en netwerken, nooit echte. Dit is de plek waar ze vastliggen, zodat een voorbeeld overal hetzelfde is en iemand zonder context direct begrijpt wat het is.

## Quick reference

| Wat | Voorbeeld | Betekenis |
|---|---|---|
| Gebruikersnaam | `@@user@@` | Verzonnen gewone gebruiker op Linux en Windows |
| Lokaal netwerk (standaard) | `@@net1@@.x` | Eerste lokale netwerk, bijvoorbeeld `@@net1@@.5` of `@@net1@@.0/24` |
| Extra lokaal netwerk | `@@net2@@.x` | Tweede netwerk, voor voorbeelden met meerdere netwerken |
| Domein (Active Directory) | `@@domain@@` | Verzonnen domein, `.example` is gereserveerd voor documentatie (RFC 2606) |
| Domein als DN | `@@domain_dn@@` | Dezelfde domeinnaam in LDAP-notatie |
| Externe aanvaller | `203.0.113.50` | Adres uit een gereserveerd documentatiebereik (RFC 5737) |
| Crypto-voorbeelden | `alice`, `bob` | Gebruikelijke namen voor de twee partijen |

## Placeholders

Waarden die je altijd zelf moet invullen staan tussen vierkante haken:

| Placeholder | Betekenis |
|---|---|
| `[username]` | Gebruikersnaam op het doelsysteem |
| `[password]` | Wachtwoord, nooit uitschrijven |
| `[hostname]` | Naam van het doelsysteem |
| `[host-alias]` | Korte naam in `~/.ssh/config` |
| `[client-hostname]` | Naam van het systeem waar je vandaan verbindt |
| `[server-name]` | Naam van de server, bijvoorbeeld in `id_ed25519_[server-name]` |

## Een voorbeeldnaam wijzigen

De waarden staan in één bestand: `docs/.vitepress/example-names.json`.

```json
{
  "user": "student",
  "net1": "10.10.10",
  "net2": "10.10.20",
  "domain": "company.example",
  "domain_dn": "DC=company,DC=example"
}
```

1. Pas de waarde aan, bijvoorbeeld `"user": "analyst"`.
2. De pagina's en de zoekindex gebruiken die waarde bij de volgende build. In de dev-server herlaadt VitePress vanzelf.

In de bronbestanden staat een sleutel als `@@at@@user@@at@@` (twee apenstaartjes aan beide kanten). Bij het renderen vervangt de configuratie die door de waarde, ook binnen codeblokken en snippets. Een sleutel die niet in het JSON-bestand staat blijft ongewijzigd staan. Een nieuwe voorbeeldnaam toevoegen kan door een sleutel in het JSON-bestand te zetten en `@@at@@sleutel@@at@@` in de tekst te gebruiken.

::: warning Let op
De ruwe bestanden in `docs/snippets` bevatten de sleutels, geen echte waarden. Bekijk en kopieer ze via de website, niet rechtstreeks uit het bestand.
:::

## Related

- [Glossary](/glossary)
- [IP-adressering basis](/networking/ip-addressing-basics)
