# Unquoted service path opsporen en verhelpen <Badge type="info" text="Gids" /> <Badge type="tip" text="Windows" />

Een service start een programma via een pad met spaties en zonder aanhalingstekens. Windows probeert dan eerst een korter pad, en een aanvaller kan daar een eigen programma neerzetten. Zo vind je zulke services, begrijp je het risico en dicht je het lek.

## Overview

| Stap | Vraag | Commando | Verdacht |
| :--- | :--- | :--- | :--- |
| [1. Zoeken](#stap-zoeken) | Welke automatische services hebben een pad met spaties zonder quotes? | `wmic service` of `Get-CimInstance Win32_Service` | Pad onder `Program Files` zonder quotes |
| [2. Begrijpen](#stap-begrijpen) | Welk programma probeert Windows eerst? | | `C:\Program.exe` bestaat |
| [3. Bewijs zoeken](#stap-bewijs) | Staat er al een programma op een kortere plek? | Bestandscontrole | Onbekend `.exe` op `C:\` |
| [4. Verhelpen](#stap-verhelpen) | Hoe dicht je het? | Registry, `ImagePath` | |
| [5. Controleren](#stap-controleren) | Is het opgelost? | Opnieuw zoeken | |

## Steps

### 1. Zoek kwetsbare services {#stap-zoeken}

::: code-group

<<< @/snippets/cmd/windows-services.bat#scenario-1-stap-1{cmd} [CMD]

<<< @/snippets/ps/services.ps1#service-unquoted-path{powershell} [PowerShell]

:::

De uitvoer toont services die automatisch starten, buiten `C:\Windows` staan en een spatie in het pad hebben zonder aanhalingstekens.

### 2. Begrijp het risico {#stap-begrijpen}

Neem het pad `C:\Program Files\my service\WindowsService1.exe` zonder quotes. Windows probeert achtereenvolgens:

1. `C:\Program.exe`
2. `C:\Program Files\my.exe`
3. `C:\Program Files\my service\WindowsService1.exe`

Heeft een aanvaller schrijfrechten op `C:\`, dan kan hij `C:\Program.exe` plaatsen. De service draait dat programma, meestal met hoge rechten. Zie [Windows Services](/windows/windows-services#windows-services-als-attack-vector-privilege-escalation) voor de volledige uitleg en een labopzet.

### 3. Zoek bewijs dat het misbruikt is {#stap-bewijs}

Controleer of er op de kortere plekken al een programma staat (`C:\Program.exe`, `C:\Program Files\my.exe`) dat daar niet hoort. Zoek ook nieuwe services (`7045`) en verdachte procescreatie met dat pad (`4688`). Bij een misbruikte service zie je in de Application-log een fout van de service, bijvoorbeeld Event ID `0`.

Zie [Nieuwe service of taak](/guides/new-persistence) en [Verdacht proces](/guides/suspicious-process).

### 4. Verhelp het {#stap-verhelpen}

1. Open `regedit.exe` en ga naar `HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Services\<servicenaam>`.
2. Dubbelklik op de waarde **`ImagePath`** en plaats dubbele aanhalingstekens om het volledige pad naar het uitvoerbare bestand, bijvoorbeeld `"C:\Program Files\my service\WindowsService1.exe"`.
3. Verwijder het kwaadaardige bestand (na de hash en het pad te noteren) en herstart de service.

### 5. Controleer {#stap-controleren}

Voer de zoekopdracht van stap 1 opnieuw uit: de service hoort niet meer in de lijst te staan. Noteer in het ticket welke services je vond, wat je wijzigde en de oude waarde van `ImagePath`.

## Checklist

- [ ] Automatische services zonder aanhalingstekens in het pad gezocht
- [ ] Gecontroleerd of op `C:\` of in een tussenmap een programma staat dat daar niet hoort
- [ ] Nieuwe services en procescreatie bekeken
- [ ] `ImagePath` in het register met aanhalingstekens gecorrigeerd
- [ ] Zoekopdracht herhaald en resultaat genoteerd

## Related

- [Windows Services](/windows/windows-services): architectuur, standaardservices en de labopzet.
- [Verdacht Windows-systeem](/guides/windows-triage#stap-services)
- [Nieuwe service of taak](/guides/new-persistence)

## References

* **ATT&CK:** [T1574.009: Path Interception by Unquoted Path](https://attack.mitre.org/techniques/T1574/009/)
