# Glossary

Afkortingen en vaktermen uit de kennisbank.

## A

| Term | Betekenis |
| :--- | :--- |
| **ACE** | *Access Control Entry*: één regel in een ACL die zegt wie welke rechten heeft. |
| **ACL** | *Access Control List*: de lijst van ACE's op een bestand, map of ander object. Zie [Access Control](/security/access-control-basics). |
| **AD DS** | *Active Directory Domain Services*: de serverrol die een domein met centrale accounts en beleid mogelijk maakt. Zie [Active Directory](/windows/active-directory-basics). |
| **Adaptive antivirus** | Antivirus die heuristiek en gedragsanalyse combineert, bijleert en zelf signatures aanmaakt en deelt. Vaak verkocht als machine learning. Zie [Antivirus](/security/antivirus-basics). |
| **ADUC** | *Active Directory Users and Computers* (`dsa.msc`): de console om OU's, gebruikers en groepen te beheren. |
| **AES** | *Advanced Encryption Standard*: het gangbare symmetrische versleutelingsalgoritme, meestal met een sleutel van 256 bit. |
| **AGDLP** | *Accounts, Global groups, Domain Local groups, Permissions*: de aanbevolen volgorde om rechten via groepen toe te kennen. |
| **AH** | *Authentication Header*: IPsec-protocol voor authenticatie en integriteit, zonder versleuteling. |
| **Alias** | Een korte naam die naar een commando wijst, zoals `cd` voor `Set-Location` in PowerShell. Zie [PowerShell Basics](/scripting/powershell-basics). |
| **Anomaly-based detection** | Detectie van afwijkingen van een baseline van normaal gedrag. |
| **apk** | Pakketbeheerder van Alpine Linux, vergelijkbaar met `apt`. |
| **AppArmor** | Linux-beveiligingsmodule die per programma beperkt wat het mag. |
| **AQL** | *Ariel Query Language*: querytaal van IBM QRadar. |
| **ARP** | *Address Resolution Protocol*: koppelt een IP-adres aan een MAC address binnen het lokale netwerk. |
| **ASN** | *Autonomous System Number*: het nummer van een AS, een netwerk met één routeringsbeleid. Zie [BGP](/networking/bgp-and-the-internet). |
| **Atomic Red Team** | Bibliotheek van scripts (atomics) die ATT&CK-technieken nabootsen om detecties te testen. Zie [EDR Basics](/detection/edr-basics#atomic-red-team). |
| **Attack vector** | De route waarlangs een aanvaller binnenkomt of rechten verhoogt, zoals een kwetsbare service. |
| **Audit Success / Audit Failure** | Niveaus in het Security-log: een gebruikersrecht werd met succes of zonder succes uitgeoefend. |
| **Authentication** | Bewijzen dat je bent wie je zegt, met een wachtwoord, token of biometrie. Zie [Security Fundamentals](/security/security-fundamentals#aaa). |
| **Authorization** | Bepalen waar een geïdentificeerde gebruiker toegang toe heeft. Zie [Security Fundamentals](/security/security-fundamentals#aaa). |
| **authorized_keys** | Bestand op de server (`~/.ssh/authorized_keys`) met de public keys die op dat account mogen inloggen. Een bekende plek voor persistence. Zie [SSH-sleutels & bestanden](/linux/ssh-keys). |

## B

| Term | Betekenis |
| :--- | :--- |
| **Bare metal backup** | Full back-up van een volledige server (OS, apps en data) die op nieuwe hardware of een VM teruggezet kan worden. |
| **Base64** | Een encoding die binaire data omzet naar tekst. Het is geen encryptie. |
| **Beaconing** | Regelmatig terugkerend verkeer van een geïnfecteerd systeem naar een C2-server. Zie [C2 & beaconing](/detection/c2-beaconing). |
| **BGP** | *Border Gateway Protocol*: het protocol waarmee netwerken van verschillende organisaties routes uitwisselen, over TCP-poort 179. Zie [BGP](/networking/bgp-and-the-internet). |
| **BIA** | *Business Impact Analysis*: welke verstoringen raken de organisatie het hardst. Zie [IR, BC & DR](/security/continuity-planning). |
| **BPDU** | *Bridge Protocol Data Unit*: het bericht waarmee switches spanning tree onderhandelen. Zie [Switching](/networking/switching-basics). |
| **BPF** | *Berkeley Packet Filter*: de syntax voor capture filters in `tcpdump`. |
| **Brace expansion** | BASH-syntax die reeksen maakt: `{1..5}` wordt `1 2 3 4 5`. Zie [BASH Scripting Basics](/scripting/bash-scripting-basics#lussen). |
| **Broadcast storm** | Een broadcast die eindeloos rondgaat in een lus, omdat een Ethernet-frame geen TTL heeft. Zie [Switching](/networking/switching-basics). |
| **Brute force** | Alle mogelijkheden proberen, bijvoorbeeld wachtwoorden of sleutels. |
| **BYOD** | *Bring Your Own Device*: eigen toestellen van medewerkers die voor werk gebruikt worden. Zie [Host Detection Basics](/detection/host-detection-basics#uitdagingen). |

## C

| Term | Betekenis |
| :--- | :--- |
| **C2** | *Command and Control*: de server waarmee een aanvaller geïnfecteerde systemen aanstuurt. Zie [C2 & beaconing](/detection/c2-beaconing). |
| **CA** | *Certificate Authority*: de partij die certificaten uitgeeft en ondertekent. |
| **Call tree** | De lijst van wie je in welke volgorde contacteert bij een ramp. Zie [IR, BC & DR](/security/continuity-planning). |
| **CAM table** | De MAC-adrestabel van een switch: welk MAC-adres zit op welke poort. |
| **Capture filter** | Filter (BPF-syntax) die bepaalt welke pakketten überhaupt worden vastgelegd. |
| **Carrier file** | Een gewoon ogend document (PDF, Office) waarin een aanvaller code verbergt. Zie [Spearphishing with an Attachment](/detection/spearphishing-with-an-attachment). |
| **CDN** | *Content Delivery Network*: netwerk van servers dat content voor veel websites levert, zoals Akamai. |
| **CIA triad** | *Confidentiality, Integrity, Availability*: de drie basisdoelen van informatiebeveiliging. |
| **CIDR** | *Classless Inter-Domain Routing*: de notatie `192.168.1.0/24` die netwerk en prefix lengte aangeeft. |
| **Closure code** | Eindstatus van een afgesloten ticket, zoals True positive, False positive of Indeterminate. |
| **Cmdlet** | Een PowerShell-commando in de vorm werkwoord-zelfstandig naamwoord, zoals `Get-Process`. Zie [PowerShell Basics](/scripting/powershell-basics). |
| **Collision** | Twee verschillende invoeren met dezelfde hash. |
| **Conntrack** | *Connection tracking*: de tabel waarin een router of firewall per verbinding de status en de NAT-vertaling bijhoudt. Zie [NAT & connection tracking](/networking/nat). |
| **Container** | Een afgeschermd proces op een gedeelde kernel, gestart vanuit een image. Zie [Container security](/security/container-security). |
| **Continuous backup** | Na één full back-up wordt nieuwe data doorlopend naar de opslag gestuurd. |
| **Conversation** | In Wireshark: al het verkeer tussen twee endpoints, ongeacht sessie of protocol. |
| **Correlation alert** | Alert op een combinatie of volgorde van events die apart onschuldig lijken, zoals impossible travel. |
| **Cryptojacking** | Malware die de rekenkracht van een systeem gebruikt om cryptomunten te minen. |
| **CTI** | *Cyber Threat Intelligence*: dreigingsinformatie met context voor beslissingen. |
| **CVE** | *Common Vulnerabilities and Exposures*: een publiek bekende kwetsbaarheid met een eigen ID, zoals CVE-2020-1938. Zie [Vulnerability Scanning](/security/vulnerability-scanning-basics). |
| **CVSS** | *Common Vulnerability Scoring System*: score van 0.0 tot 10.0 voor de ernst van een kwetsbaarheid. Zie [Vulnerability Scanning](/security/vulnerability-scanning-basics#cvss). |
| **Cyber Kill Chain** | Het model van Lockheed Martin met zeven fasen van een aanval. Zie [Kill Chain & ATT&CK](/security/attack-frameworks#kill-chain). |

## D

| Term | Betekenis |
| :--- | :--- |
| **DAC** | *Discretionary Access Control*: de eigenaar bepaalt de rechten. Standaard in NTFS en Linux. |
| **Dashboard** | Scherm met visualisaties, invoer en tijdsbereik om data in één oogopslag te monitoren. Zie [SIEM Dashboards](/detection/siem-dashboards#wat-een-dashboard-is). |
| **DC** | *Domain Controller*: de server die authenticatie en de AD-database beheert. |
| **DDoS** | *Distributed Denial of Service*: een dienst platleggen met verkeer van veel systemen tegelijk. |
| **Decapsulation** | Het verwijderen van een header door de ontvangende laag. Het omgekeerde van encapsulation. |
| **Defangen** | Een observable onschadelijk maken zodat niemand er per ongeluk naartoe verbindt, zoals `badguy[.]com`. |
| **Default deny** | Principe dat alles wat niet expliciet is toegestaan, geweigerd wordt. |
| **Default Domain Policy** | De GPO die standaard aan een domein gekoppeld is; bevat onder meer het wachtwoordbeleid voor domeinaccounts. |
| **Default gateway** | De router waarnaar een host verkeer stuurt dat buiten het eigen subnet bestemd is. |
| **Defense in depth** | Beveiliging in meerdere lagen van mensen, technologie en processen. Zie [Security Fundamentals](/security/security-fundamentals#defense-in-depth). |
| **Detonatie** | Een bestand of link uitvoeren in een sandbox om het gedrag te zien. |
| **DF** | *Don't Fragment*: een IP-vlag die verbiedt dat een router een pakket knipt. Zie [MTU & MSS](/networking/mtu-and-mss). |
| **DGA** | *Domain Generation Algorithm*: malware die steeds nieuwe domeinnamen verzint om haar C2-server te vinden. Laat zich zien als veel NXDOMAIN-antwoorden. |
| **DHCP** | *Dynamic Host Configuration Protocol*: kent automatisch IP-adres, gateway en DNS-server toe. |
| **Differential backup** | Back-up van alles wat gewijzigd is sinds de laatste full back-up. |
| **Display filter** | Wireshark-filter die pakketten na de capture verbergt of toont, zoals `icmp or arp`. Zie [Wireshark](/tools/wireshark-basics). |
| **Distinguished Name (DN)** | Volledige plaats van een object in AD, zoals `OU=Staff,DC=company,DC=example`. Zie [Active Directory](/windows/active-directory-basics). |
| **DKIM** | *DomainKeys Identified Mail*: digitale handtekening waarmee een mail aan een domein wordt gekoppeld. Zie [Spearphishing with a Link](/detection/spearphishing-with-a-link). |
| **DLP** | *Data Loss Prevention*: voorkomt dat gevoelige data ongeoorloofd de organisatie verlaat. |
| **DMARC** | *Domain-based Message Authentication, Reporting and Conformance*: bepaalt wat er gebeurt als SPF of DKIM faalt. |
| **DMZ** | *Demilitarized Zone*: een netwerksegment voor diensten die vanaf internet bereikbaar zijn. |
| **DNS** | *Domain Name System*: vertaalt namen naar IP-adressen. |
| **DNS resolver** | Dienst die DNS-vragen voor lokale clients doet, zonder zelf zonebestanden te hosten. Zie [Netwerk Troubleshooting](/networking/network-troubleshooting-basics). |
| **DNSSEC** | *DNS Security Extensions*: handtekeningen op DNS-gegevens, voor authenticiteit en integriteit (niet voor versleuteling). Zie [DNSSEC](/networking/dnssec). |
| **DORA** | De vier berichten van DHCP: Discover, Offer, Request en ACK. Zie [DHCP](/networking/dhcp-basics). |
| **DQL** | *Dashboards Query Language*: querytaal van OpenSearch Dashboards en Wazuh, met `veld:waarde`, `and`, `or`, `not`. |
| **Dropped packets** | Pakketten die een sensor mist omdat hij de snelheid of het volume niet aankan. |
| **Dropper** | Bestand dat zelf weinig doet maar de eigenlijke payload downloadt of start. |
| **DSRM** | *Directory Services Restore Mode*: de herstelmodus van een domain controller, met een eigen wachtwoord. |

## E

| Term | Betekenis |
| :--- | :--- |
| **EDR** | *Endpoint Detection and Response*: bewaakt endpoints op malware en reageert erop. |
| **Effective Access** | Tabblad in Advanced Security Settings dat de berekende rechten van één account toont, inclusief groepslidmaatschappen. Zie [Access Control](/security/access-control-basics). |
| **egrep** | `grep` met uitgebreide reguliere expressies; verouderd alias van `grep -E`. |
| **Encapsulation** | Het toevoegen van een header (en soms trailer) door elke laag bij het verzenden. Zie [Encapsulation](/networking/encapsulation). |
| **Enumeration** | Details verzamelen over wat een scan vond: OS, softwareversies en bijhorende kwetsbaarheden. |
| **EOL** | *End of Life*: de leverancier geeft geen updates meer. |
| **EPP** | *Endpoint Protection Platform*: het geheel van technologieën voor endpointbeveiliging, waarvan EDR een onderdeel is. Zie [EDR Basics](/detection/edr-basics#termen). |
| **ESP** | *Encapsulating Security Payload*: het IPsec-protocol (IP-protocol 50) dat de data versleutelt en authenticeert. Zie [Tunnels](/networking/tunnels-basics). |
| **ETW** | *Event Tracing for Windows*: Windows-API voor gedetailleerde auditing van gebeurtenissen. Zie [Host Detection Basics](/detection/host-detection-basics#hoe-de-agent-bij-de-data-komt). |
| **Event ID** | Het nummer van een gebeurtenis in de Windows Event Log, bijvoorbeeld 4625 voor een mislukte aanmelding. |
| **Event Viewer** | Ingebouwde Windows-tool om event logs te bekijken, te sorteren en te filteren. |
| **EVTX** | Binair bestandsformaat van Windows Event Logs, in `C:\Windows\System32\winevt\Logs`. Zie [Windows Event Logs](/detection/windows-event-logs). |
| **Exclusion** | Een map of proces dat een antivirusprogramma niet scant. |
| **Exit node** | Laatste knooppunt van een anonimiseringsnetwerk zoals TOR; het IP dat de bestemming ziet. |

## F

| Term | Betekenis |
| :--- | :--- |
| **False negative** | Er gebeurde iets zonder dat er een alert kwam. |
| **False positive** | De actie uit de alert is niet gebeurd. |
| **FCS** | *Frame Check Sequence*: de checksum in de Ethernet-trailer. |
| **FHS** | *Filesystem Hierarchy Standard*: de standaardindeling van mappen in Linux. |
| **Field separator** | Teken dat velden in een logrecord scheidt, zoals komma, tab of pipe. |
| **Fingerprint** | Profiel van hoe een host of dienst op probes antwoordt, gebruikt om OS of software te herkennen. |
| **Firewall** | Filtert netwerkverkeer op basis van regels. Zie [Firewalls](/security/firewall-basics). |
| **Follow Stream** | Wireshark-functie die alle pakketten van één sessie samenvoegt; client in rood, server in blauw. |
| **Forest** | De bovenste container van Active Directory en de security boundary. |
| **Forward proxy** | Proxy aan de uitgang van het netwerk die uitgaande verzoeken van clients logt en doorstuurt. Zie [Web Activity Logs](/detection/web-activity-logs#forward-en-reverse-proxy). |
| **Forwarded Events** | Windows-log met events die andere machines naar een verzamelcomputer sturen. |
| **FQDN** | *Fully Qualified Domain Name*: de volledige naam, zoals `www.voorbeeld.be`. |
| **Frame** | De PDU op layer 2 (Data Link): een IP-pakket met een Ethernet-header en een FCS. Zie [Frame](/networking/frame). |
| **FTPS** | FTP met SSL/TLS-versleuteling. |

## G

| Term | Betekenis |
| :--- | :--- |
| **GDPR** | *General Data Protection Regulation*: de Europese regels voor de bescherming van persoonsgegevens (AVG). Zie [GRC](/security/grc-basics#wetten). |
| **giaddr** | *Gateway IP address*: het veld waarin een DHCP-relay zijn eigen adres zet, zodat de server weet uit welk netwerk de vraag komt. Zie [DHCP](/networking/dhcp-basics). |
| **GNS3** | *Graphical Network Simulator 3*: software om netwerken met routers, switches en hosts te simuleren. |
| **GPMC** | *Group Policy Management Console* (`gpmc.msc`): beheer van domein-GPO's. Zie [Group Policy](/windows/group-policy-basics). |
| **GPO** | *Group Policy Object*: een verzameling instellingen die centraal wordt afgedwongen. Zie [Group Policy](/windows/group-policy-basics). |
| **Grafana** | Dashboardtool die metrics uit onder meer Prometheus als grafiek toont, poort 3000. Zie [Prometheus & Grafana](/tools/prometheus-grafana). |
| **Gratuitous ARP** | Een ARP-bericht dat niemand vroeg. Het wordt gebruikt om anderen een nieuwe koppeling te laten leren (bij VRRP), en misbruikt bij ARP-spoofing. |
| **GRC** | *Governance, Risk and Compliance*: besturen, risico's beheren en naleving aantonen. Zie [GRC](/security/grc-basics). |
| **Group Policy Modeling** | GPMC-wizard die simuleert welke GPO's op een OU, gebruiker of computer zouden winnen. |
| **GSA** | *Greenbone Security Assistant*: de webinterface van OpenVAS. Zie [OpenVAS](/tools/openvas-basics). |

## H

| Term | Betekenis |
| :--- | :--- |
| **Handshake** | De uitwisseling waarmee twee partijen een verbinding opzetten, bij TCP `SYN`, `SYN-ACK`, `ACK`. Zie [Three-way handshake](/networking/three-way-handshake). |
| **Hash** | De vaste uitvoer van een hashfunctie. Zie [Hash Functions](/security/cryptographic-hash-functions). |
| **Header** | De besturingsinformatie die een laag voor de data plaatst. |
| **HIDS** | *Host-based Intrusion Detection System*: een IDS op één host, die bijvoorbeeld bestandswijzigingen en aanmeldingen bewaakt. Zie [IDS & IPS](/security/ids-basics). |
| **HIPS** | *Host-based Intrusion Prevention System*: een IPS op één host. Zie [IDS & IPS](/security/ids-basics). |
| **Hijack (BGP)** | Een AS dat een prefix aankondigt dat niet van hem is, bijvoorbeeld een specifieker prefix, zodat verkeer naar hem toe loopt. Zie [BGP](/networking/bgp-and-the-internet). |
| **Honeypot** | Een lokaas-systeem of -bestand dat aanvallers aantrekt en hun gedrag zichtbaar maakt. |
| **Hooking** | Communicatie tussen programma's onderscheppen om die te bekijken of te wijzigen. Gebruikt door agents en door aanvallers. Zie [Host Detection Basics](/detection/host-detection-basics#hoe-de-agent-bij-de-data-komt). |
| **Hop** | Eén router op de route van een pakket. |
| **Host discovery** | Fase waarin Nmap bepaalt welke hosts online zijn, op een lokaal netwerk via ARP. |
| **Host key** | De sleutel waarmee een SSH-server bewijst wie hij is. De client bewaart de fingerprint in `known_hosts`. Zie [SSH-sleutels & bestanden](/linux/ssh-keys). |
| **HTA** | *HTML Application*: een script dat `mshta.exe` uitvoert. |

## I

| Term | Betekenis |
| :--- | :--- |
| **icacls** | Windows-commando om ACL's te tonen, kopiëren en wijzigen. Zie [icacls](/scripting/cmd#cmd-icacls). |
| **ICMP** | *Internet Control Message Protocol*: foutmeldingen en diagnose, onder andere `ping`. |
| **IDS** | *Intrusion Detection System*: detecteert verdacht verkeer of gedrag en geeft een alert, zonder in te grijpen. Zie [IDS & IPS](/security/ids-basics) en [Verdacht netwerkverkeer](/guides/pcap-analysis#stap-ids). |
| **if_sid** | Element in een Wazuh-regel dat de ouderregel aanwijst; de regel gaat alleen af als de ouder eerst afging. |
| **IKE** | *Internet Key Exchange*: het protocol waarmee IPsec sleutels en parameters afspreekt. |
| **Impossible travel** | Logins van hetzelfde account vanaf locaties die te ver uit elkaar liggen voor de tijd ertussen. |
| **Incremental backup** | Back-up van alles wat gewijzigd is sinds de vorige back-up, van welk type ook. |
| **Index pattern** | De databron in Discover, zoals `wazuh-alerts-*`. |
| **Inheritance** | Overerving: ACE's van een bovenliggende map stromen door naar submappen en bestanden. Zie [Access Control](/security/access-control-basics#overerving). |
| **Insider threat** | Iemand met legitieme toegang die bewust of onbewust schade doet. |
| **Interesting traffic** | Verkeer naar het subnet aan de andere kant van een IPsec-tunnel, dat de opbouw van de tunnel start. |
| **IOA** | *Indicator of Attack*: een aanwijzing dat een aanval bezig is, zoals een bezoek aan een kwaadaardige site. Zie [Web Activity Logs](/detection/web-activity-logs#server-based-en-client-based). |
| **IOC** | *Indicator of Compromise*: een aanwijzing voor een inbreuk, zoals een hash, IP-adres of domein. Zie [IOC](/detection/ioc). |
| **IoT** | *Internet of Things*: toestellen zoals camera's of klimaatregeling die op het netwerk hangen en vaak geen standaardagent draaien. Zie [Host Detection Basics](/detection/host-detection-basics#uitdagingen). |
| **iperf3** | Tool om doorvoer tussen twee hosts te meten, met een server (`-s`) en een client (`-c`). Zie [Netwerk meten](/networking/network-measurement). |
| **IPS** | *Intrusion Prevention System*: detecteert verdacht verkeer zoals een IDS, maar staat inline en kan het blokkeren. Zie [IDS & IPS](/security/ids-basics). |
| **IPsec** | Een suite van protocollen die IP-verkeer versleutelt en authenticeert. Zie [VPN](/networking/vpn-basics). |
| **ISE** | *Integrated Scripting Environment*: de oudere PowerShell-editor van Windows. |
| **ISO/IEC 27001** | De standaard voor het beheer van informatiebeveiliging. |
| **ISP** | *Internet Service Provider*: de partij die de verbinding met internet levert. |
| **IXP** | *Internet Exchange Point*: een gedeeld switchnetwerk waar veel netwerken met elkaar peeren. |

## J

| Term | Betekenis |
| :--- | :--- |
| **Jitter** | De schommeling in de vertraging van pakketten. Bij UDP lees je het af bij de ontvanger. Zie [Netwerk meten](/networking/network-measurement). |

## K

| Term | Betekenis |
| :--- | :--- |
| **KB** | *Knowledge Base*: het nummer van een Microsoft-update, dat verwijst naar het artikel erover, zoals KB890830. Zie [Patching](/security/patching-basics). |
| **known_hosts** | Bestand op de client (`~/.ssh/known_hosts`) met de host keys van servers waarmee je eerder verbond. Bij een andere key volgt de waarschuwing *REMOTE HOST IDENTIFICATION HAS CHANGED*. Zie [SSH-login lukt niet](/guides/ssh-login-fails). |
| **KQL** | *Kibana Query Language*: querytaal van Elastic/Kibana. |

## L

| Term | Betekenis |
| :--- | :--- |
| **L2TP** | *Layer 2 Tunneling Protocol*: tunnelprotocol zonder eigen versleuteling, meestal met IPsec. |
| **LAN** | *Local Area Network*: een netwerk in een beperkt gebied. |
| **Lateral movement** | Een aanvaller die zich van het ene systeem naar het andere binnen het netwerk verplaatst. Zie [Lateral movement](/detection/lateral-movement). |
| **Lease** | De tijd dat een client een DHCP-adres mag gebruiken. T1 en T2 bepalen wanneer hij verlengt. Zie [DHCP](/networking/dhcp-basics). |
| **Least privilege** | Elke persoon of dienst krijgt alleen de rechten die nodig zijn voor zijn taak. |
| **LFI** | *Local File Inclusion*: een lek waarmee een aanvaller lokale bestanden laat openen door de applicatie. |
| **Local rule** | Eigen detectieregel in Wazuh, in `/var/ossec/etc/rules/local_rules.xml`, met ID vanaf 100000. |
| **Log aggregator** | Systeem dat logs verzamelt en normaliseert voor ze naar een SIEM gaan. |
| **Log record** | Eén entry in een log, meestal één event of observatie. Zie [Log Analysis](/detection/log-analysis-basics). |
| **Logon type** | Veld in Event 4624 dat zegt hoe iemand aanmeldde: 2 interactief, 3 netwerk, 10 RDP. Zie [SIEM Detection & Alerting](/detection/siem-detection-and-alerting#logon-types-event-4624). |
| **LOLBin** | *Living off the Land Binary*: een legitiem systeemprogramma dat misbruikt wordt, bijvoorbeeld `certutil`. |
| **Looking glass** | Dienst die laat zien welke BGP-routes een router of verzamelpunt kent, bijvoorbeeld de looking glass van RIPEstat. Zie [BGP](/networking/bgp-and-the-internet#praktijk). |
| **LSA** | *Link-State Advertisement*: een stuk OSPF-informatie over een router, zijn kabels en kosten. Zie [Routering](/networking/routing-basics). |
| **LSDOU** | *Local, Site, Domain, OU*: de volgorde waarin GPO's worden toegepast. |

## M

| Term | Betekenis |
| :--- | :--- |
| **MAC (access control)** | *Mandatory Access Control*: het systeem bepaalt toegang op basis van labels. |
| **MAC address** | Het hardwareadres van een netwerkkaart, geldig binnen het lokale netwerk. Zie [MAC address](/networking/mac-address). |
| **Man-in-the-middle** | Een aanvaller die zich tussen twee partijen plaatst en meeleest of wijzigt, bijvoorbeeld via ARP-spoofing. Zie [Switching](/networking/switching-basics). |
| **MDR** | *Managed Detection and Response*: uitbestede EDR of XDR. Zie [EDR Basics](/detection/edr-basics#termen). |
| **Metasploit** | Offensief framework voor het maken en afleveren van exploits. |
| **Meterpreter** | De reverse-shellpayload van Metasploit. |
| **Microsoft Defender for Endpoint** | Uitbreiding op Defender Antivirus met EDR, onderzoek en centraal beheer. |
| **Mininet** | Tool die een virtueel netwerk van hosts en switches op één machine emuleert. |
| **Mirror port** | Switchpoort die een kopie van alle doorgestuurde pakketten uitstuurt voor capture (ook SPAN). |
| **MITM** | *Man-in-the-Middle*: een partij die verkeer tussen twee kanten onderschept. Een proxy met TLS-inspectie doet dat bij je eigen gebruikers. Zie [Web Activity Logs](/detection/web-activity-logs#tls-breken-op-de-proxy). |
| **MITRE ATT&CK** | Een kennisbank van tactieken en technieken van aanvallers. Zie de [Roadmap](/roadmap). |
| **Mshta** | `mshta.exe`: Windows-programma dat HTA-bestanden uitvoert. Zie [T1218.005](https://attack.mitre.org/techniques/T1218/005/). |
| **MSS** | *Maximum Segment Size*: de grootste hoeveelheid TCP-data in één segment, meestal de MTU min 40. Zie [MTU & MSS](/networking/mtu-and-mss). |
| **MTU** | *Maximum Transmission Unit*: de grootste pakketgrootte die een link kan dragen, op Ethernet 1500 bytes. Zie [MTU & MSS](/networking/mtu-and-mss). |

## N

| Term | Betekenis |
| :--- | :--- |
| **NAT** | *Network Address Translation*: vervangt private adressen en poorten door een publiek adres. Zie [NAT & connection tracking](/networking/nat). |
| **Need to know** | Toegang tot informatie alleen als je ze nodig hebt voor je werk. |
| **NetBIOS-naam** | Korte domeinnaam van maximaal 15 tekens, zoals `LEGIONOFDOOM`. |
| **netem** | Linux-module (`tc qdisc ... netem`) die vertraging, jitter en verlies toevoegt aan wat een host verstuurt. Zie [Netwerk meten](/networking/network-measurement). |
| **NGFW** | *Next-Generation Firewall*: stateful plus applicatielaag, deep packet inspection, IPS en anti-malware. |
| **NIC** | *Network Interface Card*: de netwerkkaart van een computer. |
| **NIDS** | *Network-based Intrusion Detection System*: een IDS die netwerkverkeer analyseert, bijvoorbeeld Snort. Zie [IDS & IPS](/security/ids-basics). |
| **NIPS** | *Network-based Intrusion Prevention System*: een IPS die inline in het netwerk staat. Zie [IDS & IPS](/security/ids-basics). |
| **NIST CSF** | *NIST Cybersecurity Framework*: Govern, Identify, Protect, Detect, Respond en Recover. Zie [Defensive Security & Cyber Risk](/soc/defensive-security-and-risk#nist-cybersecurity-framework). |
| **NODATA** | Een DNS-antwoord met status NOERROR en een lege ANSWER SECTION: de naam bestaat, het gevraagde type niet. Zie [DNS](/networking/dns-basics). |
| **node_exporter** | Programma dat de metrics van een Linux-host toont op poort 9100, zodat Prometheus ze ophaalt. Zie [Prometheus & Grafana](/tools/prometheus-grafana). |
| **Non-repudiation** | Niet kunnen ontkennen dat je iets deed, bijvoorbeeld een bericht verstuurde. |
| **Normalisatie** | Logs uit verschillende bronnen in hetzelfde formaat en dezelfde veldnamen zetten. |
| **NSM** | *Network Security Monitoring*: het verzamelen en analyseren van netwerkdata om inbraken te vinden. |
| **NTFS** | Het standaard bestandssysteem van Windows, met ACL's en Alternate Data Streams. |
| **NVD** | *National Vulnerability Database*: de databank van NIST met alle CVE's en hun scores. |
| **NXDOMAIN** | Een DNS-status: de gevraagde naam bestaat niet. Zie [DNS](/networking/dns-basics). |

## O

| Term | Betekenis |
| :--- | :--- |
| **Observable** | Aanwijzing (IP, domein, URL, hash, ...) om een event te begrijpen of te detecteren. Zie [Network Observables](/detection/network-observables). |
| **OLE** | *Object Linking and Embedding*: Microsoft-techniek om objecten uit andere applicaties in een document te koppelen of in te sluiten. |
| **Originating alert** | De alert waaruit een ticket ontstond. |
| **OSPF** | *Open Shortest Path First*: een link-state routeringsprotocol binnen één netwerk. Zie [Routering](/networking/routing-basics). |
| **OU** | *Organizational Unit*: een container in Active Directory waaraan beleid kan worden gekoppeld. |

## P

| Term | Betekenis |
| :--- | :--- |
| **Packet** | De PDU op layer 3 (Network): een IP-header met bron- en doeladres en een payload. Zie [Packet](/networking/packet). |
| **Packet filtering** | Stateless filteren op IP, poort en protocol met een lijst regels van boven naar beneden. |
| **PAM** | *Privileged Access Management*: beheerdersrechten afschermen en alleen gebruiken wanneer nodig. |
| **PAP** | *Permissible Actions Protocol*: CLEAR, GREEN, AMBER en RED bepalen welke onderzoeksacties toegestaan zijn. |
| **Passive DNS** | Historische koppelingen tussen domeinnamen en IP-adressen, verzameld uit waargenomen DNS-antwoorden. |
| **Passphrase** | Wachtzin die een private key op schijf versleutelt. Wie het bestand steelt, heeft er zonder passphrase niets aan. |
| **Patch Tuesday** | De tweede dinsdag van de maand, waarop Microsoft zijn maandelijkse updates uitbrengt. Zie [Patching](/security/patching-basics#change-control). |
| **Payload** | De nuttige data in een pakket, zonder de headers. |
| **PCI DSS** | *Payment Card Industry Data Security Standard*: beveiligingseisen voor wie betaalkaarten verwerkt. |
| **PDU** | *Protocol Data Unit*: de naam van de data per laag: segment, packet, frame, bits. |
| **Persistence** | Technieken waarmee een aanvaller na een herstart toegang behoudt. |
| **Phishing** | Mail die gevoelige gegevens probeert buit te maken, meestal als massamailing. Zie [Spearphishing with a Link](/detection/spearphishing-with-a-link). |
| **PID** | *Process ID*: nummer van één procesinstantie op een systeem. Zie [Execution in Windows](/detection/execution-in-windows). |
| **Pinhole** | Een uitzondering in het rechtenmodel, zoals een los Traverse-recht, om één gebruiker toegang te geven. Maakt het model op termijn onoverzichtelijk. |
| **Pipeline** | Het doorgeven van uitvoer aan het volgende commando met `\|`. In PowerShell gaan er objecten door, in BASH tekst. |
| **PKI** | *Public Key Infrastructure*: certificaten, CA's en regels voor vertrouwen. |
| **PMTUD** | *Path MTU Discovery*: het mechanisme waarmee een afzender de kleinste MTU op het pad leert via ICMP-meldingen. Zie [MTU & MSS](/networking/mtu-and-mss). |
| **Policy chain** | In iptables: een lijst regels voor één soort verkeer (INPUT, OUTPUT, FORWARD). |
| **PPID** | *Parent Process ID*: de PID van het bovenliggende proces. |
| **PPTP** | *Point-to-Point Tunneling Protocol*: verouderd VPN-protocol met zwakke authenticatie (MS-CHAP) en RC4. |
| **Private key** | De geheime helft van een sleutelpaar. Verlaat de eigen computer nooit. Zie [SSH-sleutels & bestanden](/linux/ssh-keys). |
| **Privilege creep** | Rechten die blijven hangen na een functiewissel. |
| **Privilege escalation** | Het verkrijgen van hogere rechten dan bedoeld. |
| **Process Explorer** | Sysinternals-tool die actieve processen, handles en geladen DLL's toont. |
| **Prometheus** | Systeem dat metrics ophaalt (*scrape*), bewaart en doorzoekbaar maakt met PromQL, poort 9090. Zie [Prometheus & Grafana](/tools/prometheus-grafana). |
| **Promiscuous mode** | Netwerkkaart die al het verkeer op het segment doorgeeft, ook wat niet voor haar bedoeld is; nodig om te sniffen. |
| **PromQL** | *Prometheus Query Language*: de zoektaal van Prometheus, bijvoorbeeld `up` of `rate(...)`. |
| **PTR** | Een DNS-record dat een adres naar een naam omzet (omgekeerd opzoeken, `dig -x`). Zie [DNS](/networking/dns-basics). |
| **Public key** | De openbare helft van een sleutelpaar. Mag gedeeld worden; op de server staat hij in `authorized_keys`. |
| **Pyramid of Pain** | Model van David Bianco: hoe moeilijk het voor een aanvaller is om een soort indicator te veranderen, van hashes tot TTP's. |

## Q

| Term | Betekenis |
| :--- | :--- |
| **qdisc** | *Queueing discipline*: de wachtrij van een netwerkinterface in Linux, ingesteld met `tc`. Zie [Netwerk meten](/networking/network-measurement). |
| **QoD** | *Quality of Detection*: hoe betrouwbaar een detectie van OpenVAS is. |
| **Quarantaine** | Geïsoleerde opslag waar antivirus verdachte bestanden plaatst zodat ze niet meer uitgevoerd kunnen worden. |

## R

| Term | Betekenis |
| :--- | :--- |
| **RBAC** | *Role-Based Access Control*: rechten volgen uit functierollen. |
| **RCE** | *Remote Code Execution*: een aanvaller kan op afstand code uitvoeren. |
| **Remmina** | RDP-client voor Linux. |
| **REPL** | *Read-Eval-Print Loop*: de interactieve Python-shell die elke regel meteen uitvoert. Zie [Python Basics](/scripting/python-basics). |
| **Reverse proxy** | Proxy aan de ingang van het netwerk die inkomende verzoeken over webservers verdeelt. Zie [Web Activity Logs](/detection/web-activity-logs#forward-en-reverse-proxy). |
| **Reverse shell** | Shell waarbij het slachtoffer de verbinding naar de aanvaller opent. |
| **RIB** | *Routing Information Base*: de tabel met alle routes die een router kent, ook de routes die hij niet kiest. |
| **Risk** | Mate waarin een organisatie bedreigd wordt door een mogelijke gebeurtenis; vereenvoudigd: likelihood × impact. Zie [Defensive Security & Cyber Risk](/soc/defensive-security-and-risk). |
| **RMM** | *Remote Monitoring and Management*: agent waarmee een IT-afdeling systemen op afstand beheert en bewaakt. Zie [Host Detection Basics](/detection/host-detection-basics#agent-based-of-agent-less). |
| **ROA** | *Route Origin Authorization*: een RPKI-verklaring dat een AS een prefix mag aankondigen. Zie [BGP](/networking/bgp-and-the-internet). |
| **Rogue DHCP** | Ongeautoriseerde DHCP-server die clients een verkeerde gateway of DNS-server kan geven. |
| **Route leak** | Een route die verder wordt doorgegeven dan de afspraak toestaat (RFC 7908). RPKI ziet dit niet als de origin klopt. Zie [BGP](/networking/bgp-and-the-internet). |
| **RPKI** | *Resource Public Key Infrastructure*: ondertekende gegevens over welk AS een prefix mag aankondigen. Zie [BGP](/networking/bgp-and-the-internet). |
| **RPO** | *Recovery Point Objective*: hoeveel dataverlies, in tijd, acceptabel is. |
| **RSoP** | *Resultant Set of Policy*: de beleidsinstellingen die uiteindelijk gelden voor een gebruiker of computer. |
| **RTO** | *Recovery Time Objective*: hoe lang herstel mag duren. |
| **Run key** | Registersleutel `...\CurrentVersion\Run` waarvan de programma's automatisch starten. |

## S

| Term | Betekenis |
| :--- | :--- |
| **SA** | *Security Association*: de afgesproken sleutels en algoritmen voor één richting of één tunnel bij IPsec. Zie [Tunnels](/networking/tunnels-basics). |
| **Salt** | Willekeurige extra data bij het hashen van een wachtwoord, zodat gelijke wachtwoorden verschillende hashes geven. |
| **SAM** | *Security Account Manager*: de lokale database met Windows-accounts en wachtwoordhashes. |
| **SamAccountName** | Aanmeldnaam in de oude vorm (pre-Windows 2000), gebruikt als `DOMEIN\gebruiker`. |
| **Sandbox** | Afgeschermde omgeving om een bestand of link veilig uit te voeren en te observeren. |
| **Scanning** | Een netwerk afzoeken naar actieve hosts, open poorten en het type dienst. Zie [Nmap](/tools/nmap-basics). |
| **SCM** | *Service Control Manager*: het onderdeel van Windows dat services beheert. |
| **Scrape** | Een ophaalronde van Prometheus bij een exporter, standaard elke 15 seconden. |
| **SDLC** | *Software Development Life Cycle*: de fasen van ontwerp tot onderhoud van software. |
| **Search domain** | Domein in `/etc/resolv.conf` dat aan korte namen wordt toegevoegd, zodat `FILESERVER` werkt in plaats van de FQDN. |
| **Search expression** | Query met voorwaarden waarmee een SIEM de passende records toont. Zie [SIEM Search Expressions](/detection/siem-search-expressions). |
| **Security Association (SA)** | De afspraak over sleutels, algoritmes en levensduur van een IPsec-tunnel. Phase 1 levert de IKE SA, Phase 2 de IPsec SA. Zie [VPN](/networking/vpn-basics). |
| **Security ticket** | Werkdocument rond een of meer alerts of aanvragen, met ruimte voor notities en overdracht. Zie [Security Ticketing](/soc/security-ticketing). |
| **Segment** | De PDU op layer 4 (Transport) voor TCP; bij UDP heet het een datagram. Zie [Segment](/networking/segment). |
| **Segregation of duties** | Een taak die meer dan één persoon vraagt, om fraude en fouten te beperken. |
| **SETA** | *Security Education, Training and Awareness*: het bewustmakingsprogramma voor alle medewerkers. |
| **SFTP** | Bestandsoverdracht door een SSH-verbinding. Zie [Poorten & Protocollen](/networking/ports-and-protocols#shells). |
| **Shebang** | De eerste regel van een script, zoals `#!/bin/bash`, die zegt met welke interpreter het draait. |
| **SID** | *Security Identifier*: unieke identificatie van een gebruiker, groep of computer in Windows. Een ACE is SID + machtiging. |
| **SIEM** | *Security Information and Event Management*: platform dat logs verzamelt en correleert. |
| **Signature** | Een patroon van een bekende aanval waarmee een IDS of antivirus verkeer of bestanden vergelijkt. Bij Snort een regel. Zie [Snort](/tools/snort-basics#regelsyntax). |
| **Slicing** | Een deel van een string of lijst nemen met `s[start:stop]`; `stop` is niet inbegrepen. Zie [Python Basics](/scripting/python-basics#strings). |
| **SMB** | *Server Message Block*: het protocol voor bestands- en printerdeling. |
| **SOAR** | *Security Orchestration, Automation and Response*: automatiseert taken van de SOC. |
| **SOC** | *Security Operations Center*: het team dat een organisatie bewaakt, alerts afhandelt en op incidenten reageert. Zie [SOC Roles & Operations](/soc/soc-roles-and-operations). |
| **SPAN** | *Switched Port Analyzer*: een switchpoort die een kopie van het verkeer van andere poorten krijgt, bijvoorbeeld voor een NIDS. |
| **Spearphishing** | Phishing gericht op specifieke personen of organisaties. |
| **SPF** | *Sender Policy Framework*: controleert of een mail van een IP-adres komt dat voor het domein mag versturen. |
| **SPI** | *Security Parameter Index*: een nummer op elk ESP-pakket dat zegt welke SA de ontvanger moet gebruiken. |
| **SPL** | *Search Processing Language*: querytaal van Splunk, met `veld=waarde`. |
| **Squid** | Open-source webproxy, in het lab de bron van het proxylog. Zie [Web Activity Logs](/detection/web-activity-logs#squid-access-log-zo-lees-je-het). |
| **SSH** | *Secure Shell*: versleutelde shell over een onvertrouwd netwerk, poort 22. |
| **ssh-agent** | Programma dat een ontgrendelde private key in het geheugen houdt, zodat je de passphrase niet bij elke verbinding intypt. |
| **SSTP** | *Secure Socket Tunneling Protocol*: Microsoft-VPN over TCP 443. |
| **Stateful firewall** | Firewall die sessies bijhoudt, zodat antwoorden op toegelaten verkeer automatisch terug mogen. Zie [Firewalls](/security/firewall-basics). |
| **STP** | *Spanning Tree Protocol*: snijdt lussen in een switchnetwerk door op één plek een poort te blokkeren. Zie [Switching](/networking/switching-basics). |
| **SUID** | Een Linux-bit waardoor een programma met de rechten van de eigenaar draait. |
| **SYN scan** | Half-open poortscan (`nmap -sS`): SYN, SYN/ACK, RST. |
| **Synthetic full backup** | Een nieuwe full back-up die in de opslag wordt samengesteld uit bestaande back-ups plus de recentste wijzigingen. Zie [Back-up & herstel](/security/data-backup-and-recovery-basics). |
| **Sysmon** | *System Monitor* van Microsoft Sysinternals: agent die telemetrie over processen, bestanden, netwerkacties en de Registry logt. Zie [Host Detection Basics](/detection/host-detection-basics#sysmon). |
| **SYSVOL** | De gedeelde map op een domain controller met GPO's en logonscripts. |

## T

| Term | Betekenis |
| :--- | :--- |
| **Tabletop exercise** | Een plan doorlopen aan tafel aan de hand van een scenario. |
| **tbf** | *Token bucket filter*: een `tc`-wachtrij die de verzendsnelheid van een interface begrenst. Zie [Netwerk meten](/networking/network-measurement). |
| **TCP connect scan** | Full-open poortscan (`nmap -sT`) die de handshake voltooit. |
| **Team Cymru** | Organisatie met een gratis DNS-dienst die bij een IP-adres het AS, prefix en registerland geeft. Zie [BGP](/networking/bgp-and-the-internet#van-een-ip-adres-naar-een-as). |
| **Telemetry** | Ruwe gegevens over wat er in een omgeving gebeurt, zoals logs, ook als ze geen alert zijn. |
| **TheHive** | Open-source platform voor security-tickets (cases). |
| **Threat** | De mogelijkheid dat iemand een kwetsbaarheid misbruikt. Samen met een vulnerability geeft dat risico. |
| **Threat hunting** | Proactief zoeken naar dreigingen die de bestaande detectie mist. |
| **TIP** | *Threat Intelligence Platform*: verzamelt en analyseert dreigingsinformatie, zoals MISP. |
| **TLP** | *Traffic Light Protocol*: CLEAR, GREEN, AMBER, AMBER+STRICT en RED bepalen met wie je informatie mag delen. |
| **TLS** | *Transport Layer Security*: versleutelt verkeer, onder meer voor HTTPS. |
| **Transit** | Een afspraak waarbij een klant een provider betaalt om zijn verkeer naar het hele internet te brengen. Zie [BGP](/networking/bgp-and-the-internet). |
| **Transport mode** | IPsec-mode die alleen de payload beschermt; de originele IP-header blijft. Voor peer-to-peer. |
| **Triage** | De belangrijkste alert of het belangrijkste ticket kiezen om eerst te behandelen. |
| **True positive** | In de gangbare SOC-definitie: de actie uit de alert is echt gebeurd (kwaadaardig of onschuldig). Zie [Adjudicatie](/soc/soc-roles-and-operations#adjudicatie). |
| **TTL** | *Time To Live*: de teller in een IP-header die bij elke router met 1 daalt. |
| **TTP** | *Tactics, Techniques and Procedures*: de manier waarop een aanvaller werkt. Zie [Kill Chain & ATT&CK](/security/attack-frameworks#ttp). |
| **Tunnel mode** | IPsec-mode die het hele pakket inpakt met een nieuwe IP-header. Voor site-to-site. |

## U

| Term | Betekenis |
| :--- | :--- |
| **udhcpc** | Lichte DHCP-client van BusyBox, onder meer op Alpine Linux. |
| **Unquoted service path** | Een service-pad met spaties zonder aanhalingstekens, waardoor een aanvaller een eigen programma kan laten starten. |
| **UPN** | *User Principal Name*: aanmeldnaam in e-mailvorm, zoals `alice.example@company.example`. |
| **URLhaus** | Database van gemelde kwaadaardige URL's van abuse.ch, bruikbaar als CTI-bron in een SIEM. Zie [Web Activity Logs](/detection/web-activity-logs#stappen-in-wazuh). |
| **UTM** | *Unified Threat Management*: een firewall met ingebouwde IPS, antivirus en filtering. |
| **UTP** | *Unshielded Twisted Pair*: de gangbare netwerkkabel. |

## V

| Term | Betekenis |
| :--- | :--- |
| **VirusTotal** | Dienst van Google die bestanden, URL's, IP's en domeinen tegen veel securityleveranciers controleert. |
| **Visibility** | Of een sensor het verkeer op een link kan zien en verwerken. Zie [Network Detection Basics](/detection/network-detection-basics). |
| **VLAN** | *Virtual LAN*: een logische scheiding van een netwerk op layer 2. |
| **VNI** | *VXLAN Network Identifier*: het netwerknummer in een VXLAN-pakket. |
| **VPN** | *Virtual Private Network*: een versleutelde tunnel over een onvertrouwd netwerk. |
| **VRRP** | *Virtual Router Redundancy Protocol*: twee routers delen één virtueel gateway-adres, en de Backup neemt over als de Master uitvalt. Zie [Routering](/networking/routing-basics). |
| **Vulnerability** | Een zwakte in een systeem die misbruikt kan worden. Zie [Vulnerability Scanning](/security/vulnerability-scanning-basics). |
| **VXLAN** | *Virtual Extensible LAN*: een tunnel die Ethernet-frames in UDP-pakketten (poort 4789) pakt, zonder versleuteling. Zie [Tunnels](/networking/tunnels-basics). |

## W

| Term | Betekenis |
| :--- | :--- |
| **WAF** | *Web Application Firewall*: filtert HTTP-verkeer op applicatieniveau. |
| **WAN** | *Wide Area Network*: een netwerk over grote afstand tussen locaties. |
| **Wazuh** | Open-source XDR/SIEM met agents op endpoints, gebaseerd op OSSEC. Zie [SIEM Basics](/detection/siem-basics). |
| **wbadmin** | Windows-commandlinetool voor Windows Server Backup. Zie [wbadmin](/scripting/cmd#cmd-wbadmin). |
| **Web shell** | Een kwaadaardig script op een webserver waarmee een aanvaller die server op afstand bedient. |
| **WireGuard** | Een VPN-protocol in de Linux-kernel dat over UDP (gebruikelijke poort 51820) werkt. Zie [Tunnels](/networking/tunnels-basics). |
| **WMI** | *Windows Management Instrumentation*: het raamwerk om Windows-systemen te bevragen en te beheren. |
| **WSUS** | *Windows Server Update Services*: verdeelt Microsoft-updates vanaf een eigen server. |

## X

| Term | Betekenis |
| :--- | :--- |
| **XDR** | *Extended Detection and Response*: detectie en respons over endpoints, netwerk en andere bronnen heen. |
| **xid** | *Transaction ID*: het willekeurige getal dat alle vier de DHCP-berichten van één uitwisseling dragen. Zie [DHCP](/networking/dhcp-basics). |

## Y

| Term | Betekenis |
| :--- | :--- |
| **YARA** | Open formaat voor regels die malware herkennen aan strings en condities. Zie [Host Detection Basics](/detection/host-detection-basics#regelvoorbeelden). |

## Z

| Term | Betekenis |
| :--- | :--- |
| **Zone.Identifier** | Een Alternate Data Stream die aangeeft dat een bestand van internet komt (*Mark of the Web*). |
