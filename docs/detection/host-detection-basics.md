---
outline: [2, 3]
---

# Host Detection Basics

Een host is elk individueel systeem: laptop, server, kassa, tablet, telefoon. Host-based detection zoekt op die systemen zelf naar kwaadaardige code, verdachte acties en afwijkingen. Het vult netwerkdetectie aan: wat het netwerk mist, kan een agent op het toestel nog zien.

## Quick reference

### Wat zoek je op een host

| Categorie | Voorbeeld |
| :--- | :--- |
| **Malicious code** | Bestand met de hash van bekende malware, of herkenbare stukken code |
| **Adversary TTP's** | Een reeks discovery-commando's (`netstat`, `ipconfig`, `route`) vlak na elkaar |
| **Anomalieën** | Een gebruiker die om 1 uur 's nachts aanmeldt terwijl dat nooit gebeurt |
| **Observables uit threat intel** | Bestandshash, IP of domein die bij een bekende aanval hoort |
| **Onversleutelde gevoelige data** | Creditcardnummers in een tekstbestand |
| **Verdachte configuratie** | Een onverwachte service, autostart of geplande taak |

### Agent-based of agent-less

| | Agent-based | Agent-less |
| :--- | :--- | :--- |
| Hoe | Een programma draait permanent op de host (AV, EDR, log forwarder, RMM-agent) | De host maakt zelf telemetrie (logs) of wordt regelmatig bevraagd |
| Tijdigheid | Het dichtst bij real-time; kan een actie onderscheppen voor die uitgevoerd wordt | Beperkter, vaak achteraf |
| Past bij | Beheerde endpoints | Hosts waar je geen beheerrechten of agent hebt: mainframes, IoT |

"Real-time" betekent hier dat telemetrie ontstaat terwijl de activiteit plaatsvindt en direct beoordeeld wordt. Tussen gebeurtenis en een analist die de alert beoordeelt zit altijd vertraging.

### De drie soorten data op een host

| Data | Wat het is | Waar malware zit |
| :--- | :--- | :--- |
| **Processen** | Container voor draaiende code en de bijbehorende resources, beheerd door het OS, vooral in geheugen | Malware draait als of in een proces; elke actie is de actie van een proces |
| **Bestanden** | Data op schijf, met metadata zoals aanmaakdatum (`.docx`, `.exe`, `.dll`) | Malware staat meestal als of in een bestand |
| **Systeemconfiguratie** | Lokale gebruikers en rechten, services en autostart, geplande taken | Persistentie. Windows: Registry. Andere platformen: tekstbestanden |

### Visibility op een host

| Factor | Wat het bepaalt |
| :--- | :--- |
| **Permissions** | Een agent draait onder een account en heeft alleen de rechten van dat account. Als standaardgebruiker kan hij `C:\Windows\System32` niet scannen |
| **Position** | De context waarin de agent draait: alleen als gewone user-mode-applicatie, of met een component in de kernel |

### Hoe de agent bij de data komt

| Techniek | Hoe | Opmerking |
| :--- | :--- | :--- |
| **Scanning** | Een object openen en de inhoud beoordelen, ad hoc of op schema | Het minst belastend; ziet niet wat tussen twee scans gebeurt |
| **Event auditing** | Het OS legt gebeurtenissen vast in een log, de agent leest mee | Windows: aanmelden en afmelden in `Security.evtx`. Gedetailleerder: Event Tracing for Windows (ETW) |
| **Hooking** | Communicatie tussen programma's onderscheppen om te bekijken of te wijzigen | Gebruiken zowel agents als aanvallers |

### Soorten detectieregels

| Type | Wat | Voorbeeld |
| :--- | :--- | :--- |
| **Static value** | Tekst (string) of ruwe data (hex) die in kopieën van malware gelijk blijft | De string `sekurlsa` (Mimikatz) |
| **Static condition** | Een toestand op dit moment, geen gebeurtenis | "Binnen een executable" |
| **Event** | Een actie op het systeem | Meer dan 5 mislukte aanmeldingen op rij voor één account |
| **Correlation** | Een link tussen delen van de detectie | Executable én de string `sekurlsa` |
| **Anomaly** | Afwijking van de normale waarde of het normale gedrag | VPN-aanmelding om 1 uur op zondagochtend |
| **Trend** | Verandering over tijd | Tien keer meer VPN-mislukkingen dan op een gewone dag |

Een regel heet ook *signature* of *detection use case*. Een reeks waarden kan met een zoekexpressie, bijvoorbeeld de reguliere expressie `[Ss]ekurlsa` voor beide schrijfwijzen.

## SOC use

- Een agent die niets meldt bewijst niet dat een host schoon is. Aanvallers saboteren agents ([T1562.001: Disable or Modify Tools](https://attack.mitre.org/techniques/T1562/001/)).
- Een agent in user mode ziet weinig: geen binnenkant van andere processen, geen kernel (rootkits), geen bestanden zonder rechten, geen acties van andere processen en kan een host niet van het netwerk isoleren. Controleer bij een nieuwe agent of er een driver bij hoort.
- Beperk een regel met een conditie (bijvoorbeeld alleen executables) als snelheid telt. Het kost dekking: malware kan ook in andere bestandstypen zitten.
- Discovery-commando's (`netstat`, `ipconfig`, `route`) vlak na elkaar passen bij [TA0007: Discovery](https://attack.mitre.org/tactics/TA0007/).
- Veel mislukte aanmeldingen op rij of onmenselijk snelle pogingen zijn typisch voor [T1110: Brute Force](https://attack.mitre.org/techniques/T1110/).
- Onversleutelde creditcardnummers in een tekstbestand kunnen betekenen dat een aanvaller data verzamelt voor exfiltratie.
- Meerdere vantage points (netwerk én host) horen bij defense-in-depth: wat de ene mist, ziet de andere soms.

## Concepts

### Waarom hostmonitoring

- Aanvallers nemen vaak een of meer hosts over en voeren daar acties uit (malware draaien, commando's, accounts overnemen). Elke actie is een detectiekans.
- Gevoelige data staat op hosts in bestanden of databases.
- Belangrijke applicaties draaien op servers en moeten beschermd zijn tegen aanvallen die langs de netwerkverdediging komen.

### Monitoring en scanning

Monitoring volgt elementen terwijl ze ontstaan of veranderen. Dat is bij de schaal van een host zwaar, dus wordt er ook periodiek gescand. Beide samen is het gebruikelijke compromis.

### Uitdagingen

| Uitdaging | Toelichting |
| :--- | :--- |
| **Volume per host** | Duizenden bestanden, duizenden configuratie-instellingen en tientallen processen met duizenden acties per minuut |
| **Aantal hosts** | Grote organisaties hebben tienduizenden hosts; kleine hebben minder, maar ook minder budget en minder mensen |
| **Privacy** | Werkhosts bevatten werk en privé door elkaar |
| **Controle** | Bij BYOD mag je misschien geen monitoringsoftware installeren |
| **Variatie** | Windows is goed gedekt, maar embedded Linux in een klimaatregeling of IP-camera's ondersteunen vaak geen standaardagent |

### Windows: user mode en kernel mode

Windows scheidt logisch twee werelden. De **kernel** is de kern van het OS: hij praat met de hardware en beheert processen. Programma's in **user mode** zijn beperkter en moeten de kernel via de **Windows API** vragen om iets te doen, ook voor iets simpels als een bestand opslaan. Een browser schrijft dus nooit zelf naar de schijf: hij vraagt de API, de API vraagt de kernel, de kernel stuurt de schijf aan.

```mermaid
flowchart TB
    A["Browser en andere applicaties<br/>(user mode)"] --> W["Windows API"]
    G["Agent zonder driver<br/>(user mode)"] --> W
    W --> K["Kernel<br/>(kernel mode)"]
    K --> H["Hardware: schijf, geheugen"]
    D["Driver van de agent<br/>(kernel mode)"] -. "kijkt mee en grijpt in" .-> K
```

Een agent die alleen in user mode draait kijkt tegen de randen van andere applicaties aan en ziet de kernel niet. Daarom bestaan veel endpointagents uit meerdere delen: een user-applicatie, een service en een **driver** (een kernelmodule). De driver geeft zicht op bijna alle code en OS-structuren. Dat is geen volledig zicht: wat een agent ziet hangt ook af van waarvoor hij gebouwd is en welke OS-onderdelen hij gebruikt.

Bij **hooking** loopt een verzoek van de browser eerst langs de agent voor het door de Windows API wordt verwerkt. Zo kan de agent ongewenste acties blokkeren en alerts maken.

Agent-less werkt via vragen aan het OS (bijvoorbeeld `netstat` voor open verbindingen) of via een tijdelijke applicatie of driver die na het verzamelen weer verdwijnt. Het OS heeft theoretisch overal toegang toe, maar moderne systemen bieden geen volledige inspectie van alle elementen. Blijft het programma permanent draaien, dan is het een agent.

### Regelvoorbeelden

Een static value in context: `sekurlsa` is een opdracht van het post-exploitationprogramma Mimikatz. De tekst is geen woord in een taal en komt zelden elders voor, dus een treffer is reden om verder te kijken. Met de conditie "in een executable" erbij wordt het een correlation.

Een van de bekendste open formaten voor host-detectieregels is YARA. Een eigen voorbeeld met een static value en een static condition (de eerste twee bytes `MZ` van een Windows-executable):

```text
rule Mimikatz_sekurlsa
{
    meta:
        description = "String sekurlsa in een Windows-executable"
    strings:
        $s1 = "sekurlsa" nocase
    condition:
        uint16(0) == 0x5A4D and $s1
}
```

### Sysmon

De cursus noemt Sysmon van Microsoft Sysinternals als goede agent om mee te experimenteren: hij maakt ruwe eventtelemetrie over processen, bestanden, netwerkacties en de Registry.

## Related

- [Network Detection Basics](/detection/network-detection-basics): hetzelfde idee op het netwerk (visibility, positie)
- [Windows Event Logs](/detection/windows-event-logs): event auditing in de praktijk
- [Antivirus](/security/antivirus-basics): scannen en agents
- [SIEM Basics](/detection/siem-basics): waar de telemetrie van agents samenkomt
- [Windows Services](/windows/windows-services): systeemconfiguratie en persistentie

## References

- **Interne referenties:** [Network Detection Basics](/detection/network-detection-basics) (voorkennis), [Windows Event Logs](/detection/windows-event-logs)
- **Officiële documentatie:** [Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon), [Event Tracing for Windows](https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/event-tracing-for-windows--etw-), [YARA: writing rules](https://yara.readthedocs.io/en/stable/writingrules.html), [NIST: host](https://csrc.nist.gov/glossary/term/host)
- **ATT&CK:** [T1562.001](https://attack.mitre.org/techniques/T1562/001/), [T1110](https://attack.mitre.org/techniques/T1110/), [TA0007](https://attack.mitre.org/tactics/TA0007/)

*[TTP]: Tactics, Techniques and Procedures
*[AV]: Antivirus
*[EDR]: Endpoint Detection and Response
*[RMM]: Remote Monitoring and Management
*[IoT]: Internet of Things
*[BYOD]: Bring Your Own Device
*[ETW]: Event Tracing for Windows
*[SIEM]: Security Information and Event Management
