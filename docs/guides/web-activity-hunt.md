# Webverkeer van een besmette host onderzoeken <Badge type="info" text="Gids" /> <Badge type="tip" text="Proxy & DNS" />

Een alert noemt een kwaadaardige URL of een geblokkeerd domein. Zo volg je de aanvaller door proxy- en DNS-logs: hoe kwam de host binnen, wat probeerde hij daarna, en wat lukte.

## Overview

| Stap | Vraag | Waar | Verdacht |
| :--- | :--- | :--- | :--- |
| [1. Alert](#stap-alert) | Welke URL, welke host? | `wazuh-alerts-*`, veld `data.url` | `rule.description` over een kwaadaardig domein |
| [2. Geblokkeerd?](#stap-geblokkeerd) | Lukte het verzoek? | `data.action`, `data.id` | `TCP_DENIED` bewijst een poging |
| [3. Alles van de host](#stap-host) | Wat deed deze host nog meer? | `wazuh-archives-*`, `data.srcip` | Andere verzoeken vlak na de blokkade |
| [4. Begin](#stap-begin) | Hoe kwam het binnen? | Eerste verzoeken in het venster | Een `200` naar een site die niemand herkent |
| [5. DNS](#stap-dns) | Alleen een lookup, zonder verzoek? | `named-query` | Subdomein zoals `ftp.` zonder proxyverzoek |
| [6. Vervolg](#stap-vervolg) | Is er extra tooling gedownload? | Pastebin of vergelijkbaar | Succesvol verzoek na de blokkade |
| [7. Interval](#stap-interval) | Gebeurt het regelmatig? | Tijden van de verzoeken | Vaste interval (beaconing) |
| [8. Afsluiten](#stap-afsluiten) | Conclusie en acties | Ticket | |

## Steps

### 1. Begin bij het alert {#stap-alert}

Open **Security Events** > **Events**, index pattern `wazuh-alerts-*`, en kies een tijdvenster (bijvoorbeeld de laatste 24 uur). Klik links op `data.url`: de tooltip toont de unieke waarden. Klik het plusje bij een URL uit het dreigingsrapport en lees `rule.description` en het level.

### 2. Lukte het verzoek? {#stap-geblokkeerd}

Open de rij en lees:

| Veld | Betekenis |
| :--- | :--- |
| `data.action` | `TCP_DENIED` is geblokkeerd door Squid; `TCP_MISS` is doorgelaten |
| `data.id` | HTTP-statuscode. Squids eigen foutpagina is ook een `200` |
| `data.srcip` | De besmette host |
| `rule.mitre.id` | De ATT&CK-techniek bij de regel |

Een `200` in het log is dus geen bewijs van een geslaagde verbinding: kijk naar `data.action`. Een geblokkeerd verzoek bewijst wel dat de client het probeerde, en zegt niets over de rest van het verkeer.

### 3. Zoek alles van de host {#stap-host}

Wissel naar index pattern `wazuh-archives-*`: dat bevat alle events, niet alleen de alerts. Voeg twee filters toe:

1. `data.srcip` **is** `<besmette host>`
2. `data.url` **exists**

Voeg de kolommen `data.url`, `decoder.name`, `data.id` en `data.srcip` toe via het plusje bij elk veld. `decoder.name` toont de bron: `squid-accesslog` of `named-query`.

### 4. Zoek het begin {#stap-begin}

Scrol naar het begin van het venster. Een `200` naar een site vlak voor de eerste geblokkeerde C2-call is waarschijnlijk de Initial Access (bijvoorbeeld [T1189: Drive-by Compromise](https://attack.mitre.org/techniques/T1189/)). Noteer het pad dat de gebruiker bezocht.

### 5. Zoek de lookups zonder verzoek {#stap-dns}

Wijzig het filter op `data.srcip` naar **is one of**: de besmette host en het IP van de proxy. De proxy doet de DNS-lookups voor de client, dus zo zie je ook de DNS-queries.

DNS-lookups zonder bijbehorend proxyverzoek wijzen op een ander protocol of een ander pad naar buiten, bijvoorbeeld een `ftp.`-subdomein na een geblokkeerde call. Bevestigen vraagt de logs van firewall of IDS.

### 6. Zoek het vervolg {#stap-vervolg}

Zoek of er na de blokkade een URL succesvol bereikt is (`200`) die in het dreigingsrapport staat als tooling of update, bijvoorbeeld een Pastebin-URL. Dat wijst op een geslaagde registratie of download via een andere route. Zoek ook een URL die zowel in het proxy- als in het DNS-log voorkomt.

Het proxylog bevat de volledige URL, het DNS-log alleen het domein. Blokkeren op URL is nodig voor schadelijke bestanden op populaire diensten.

### 7. Kijk naar het interval {#stap-interval}

Sorteer de verzoeken op tijd. Verzoeken naar dezelfde bestemming op een vast interval zijn beaconing ([T1071.001: Web Protocols](https://attack.mitre.org/techniques/T1071/001/)). Een RSS-feed die elke paar minuten wordt opgehaald is een voorbeeld van C2-verkeer in gewoon HTTP.

### 8. Sluit af {#stap-afsluiten}

Noteer: besmette host, eerste en laatste verzoek, welke verzoeken geblokkeerd en welke geslaagd waren, de URL's als defanged observables, en de gebruikte filters. Zoek dezelfde URL's en domeinen bij andere hosts. Escaleer als een tooling-URL geslaagd is: de host kan extra malware hebben.

::: tip Privacy
Webmonitoring raakt privacy. Stem het af met de leiding en laat juridisch toetsen wat je mag bewaren en inzien.
:::

## Checklist

- [ ] Alert gelezen: URL, `data.srcip`, `rule.description`
- [ ] `data.action` en `data.id` bekeken (geblokkeerd of geslaagd)
- [ ] Naar `wazuh-archives-*` gewisseld en gefilterd op de host
- [ ] Begin van de aanval gezocht (eerste verdachte `200`)
- [ ] DNS-lookups zonder proxyverzoek bekeken
- [ ] Gezocht naar geslaagde verzoeken naar tooling-URL's
- [ ] Interval van de verzoeken bekeken
- [ ] Zelfde URL's en domeinen bij andere hosts gezocht
- [ ] Observables en filters in het ticket

## Related

- [Web Activity Logs](/detection/web-activity-logs): Squid- en DNS-logs lezen, het scenario in detail.
- [SIEM Search Expressions](/detection/siem-search-expressions)
- [Verdachte mail onderzoeken](/guides/phishing-mail)
- [Verdacht netwerkverkeer](/guides/pcap-analysis)
- [Observables onderzoeken](/guides/observable-research)

## References

* **ATT&CK:** [T1189: Drive-by Compromise](https://attack.mitre.org/techniques/T1189/), [T1071.001: Web Protocols](https://attack.mitre.org/techniques/T1071/001/), [T1105: Ingress Tool Transfer](https://attack.mitre.org/techniques/T1105/)

*[C2]: Command and Control: de server waarmee een aanvaller geïnfecteerde systemen aanstuurt
*[IDS]: Intrusion Detection System
