---
outline: [2, 3]
---

# BASH Referentie <Badge type="info" text="Linux" /> <Badge type="tip" text="macOS & WSL" />

Alle BASH-commando's uit de kennisbank, met parameters.

::: info Gerelateerd
Windows-tegenhangers staan in de [PowerShell-](/scripting/powershell) en [CMD-referentie](/scripting/cmd).
:::

## Identiteit & privileges

### whoami, id & sudo {#sh-whoami}

Controleer wie je bent en voer beheertaken uit met `sudo`.

| Parameter | Betekenis |
| :--- | :--- |
| `whoami` | Toont de huidige gebruikersnaam. |
| `id` | Toont UID, GID en alle groepen. |
| `sudo <commando>` | Voert een commando uit met root-rechten. |
| `su - <gebruiker>` | Wisselt naar een andere gebruiker met een volledige login-shell (`-`). Sluit af met `exit`. |

<<< @/snippets/bash/system.sh#identity{bash}

<<< @/snippets/bash/system.sh#sudo{bash}

::: tip Ubuntu en Arch
Op systemen waar het root-account vergrendeld is, zoals Ubuntu, gebruik je `sudo -i` of `sudo su - <gebruiker>` in plaats van `su -`. Het Windows-equivalent is `runas`.
:::

### Gebruikers & groepen beheren {#sh-gebruikers}

| Parameter | Betekenis |
| :--- | :--- |
| `adduser <naam>` | Debian/Ubuntu: interactief gebruiker aanmaken inclusief home-map. |
| `useradd -m <naam>` | Universeel equivalent. `-m` maakt de home-map aan. |
| `passwd <naam>` | Stelt het wachtwoord in. |
| `groupadd <groep>` | Maakt een groep aan. |
| `usermod -aG <groep> <naam>` | Voegt een gebruiker toe aan een groep. `-a` = toevoegen, `-G` = aanvullende groepen. |
| `getent group <groep>` | Toont de leden van een groep. |

<<< @/snippets/bash/system.sh#users{bash}

## Navigatie & bestanden

### pwd, cd, ls & tree {#sh-navigatie}

| Parameter | Betekenis |
| :--- | :--- |
| `pwd` | Toont de huidige map. |
| `cd <pad>` | Wisselt van map. `..` is omhoog, `~` is je home-map. |
| `ls -l` / `-a` / `-R` | Lijst met details, inclusief verborgen bestanden, recursief. |
| `ls -latr` | Sorteert op wijzigingstijd (`-t`), oudste eerst (`-r`). De nieuwste bestanden staan onderaan. |
| `ls -lh` / `ls -lS` | Groottes leesbaar (`-h`), of gesorteerd op grootte met de grootste eerst (`-S`). |
| `tree <pad> -L <n>` | Mappenstructuur tot *n* niveaus diep. |

<<< @/snippets/bash/file.sh#navigation{bash}

<<< @/snippets/bash/file.sh#ls{bash}

<<< @/snippets/bash/file.sh#structure{bash}

### mkdir, touch, cp, mv & rm {#sh-bestandsbeheer}

| Parameter | Betekenis |
| :--- | :--- |
| `mkdir -p <pad>` | Maakt ook ontbrekende bovenliggende mappen aan. |
| `touch <bestand>` | Maakt een leeg bestand of werkt de tijdstempel bij. |
| `cp -p` | Kopieert en behoudt rechten en tijdstempels. |
| `mv` | Verplaatst of hernoemt. |
| `rm -i` | Vraagt bevestiging voor verwijderen. |
| `file <bestand>` | Bepaalt het echte bestandstype op basis van de inhoud. |

<<< @/snippets/bash/file.sh#creation{bash}

<<< @/snippets/bash/file.sh#manipulation{bash}

### chmod, chown & getfacl {#sh-permissies}

| Parameter | Betekenis |
| :--- | :--- |
| `chmod <modus> <bestand>` | Wijzigt rechten, bijvoorbeeld `750` of `+x`. `-R` werkt recursief. |
| `chown -R <gebruiker>:<groep>` | Wijzigt eigenaar en groep recursief. |
| `getfacl <pad>` | Toont POSIX ACL's. |

<<< @/snippets/bash/file.sh#permissions{bash}

### find {#sh-find}

Zoekt bestanden op naam, tijd, rechten, grootte of eigenaar. Onmisbaar om na een incident recent gewijzigde bestanden en SUID-programma's te vinden.

| Parameter | Betekenis |
| :--- | :--- |
| `-name` / `-iname <patroon>` | Zoekt op naam, `-iname` negeert hoofdletters. |
| `-type f` / `-type d` | Alleen bestanden of alleen mappen. |
| `-mtime -1` | Gewijzigd in de laatste 24 uur. `+7` betekent ouder dan 7 dagen. |
| `-perm -4000` | Bestanden met het SUID-bit. |
| `-size +100M` | Groter dan 100 MB. |
| `-user <naam>` | Bestanden van één eigenaar. |
| `2>/dev/null` | Verbergt foutmeldingen zoals "Permission denied". |

<<< @/snippets/bash/file.sh#find{bash}

## Tekstverwerking & analyse

### cat, less & tail {#sh-cat}

| Parameter | Betekenis |
| :--- | :--- |
| `cat <bestand>` | Toont een bestand. |
| `less -SN <bestand>` | Pager. `-S` kapt lange regels af, `-N` toont regelnummers. |
| `head -n <n>` / `tail -f` | Eerste regels, of live meelezen met een groeiend bestand. |
| `>` / `>>` | Overschrijft of voegt toe aan een bestand. |

<<< @/snippets/bash/processing.sh#cat{bash}

<<< @/snippets/bash/processing.sh#viewing{bash}

### grep & zgrep {#sh-grep}

| Parameter | Betekenis |
| :--- | :--- |
| `grep -i` | Hoofdletterongevoelig zoeken. |
| `grep -v` | Keert de match om: toont regels zonder het patroon. |
| `zgrep` | Doorzoekt ook gecomprimeerde (`.gz`) logbestanden. |

<<< @/snippets/bash/processing.sh#grep{bash}

### base64 & tr {#sh-base64}

Codeert binaire data naar tekst voor overdracht. Dit is encoding, geen encryptie.

| Parameter | Betekenis |
| :--- | :--- |
| `base64 <bestand>` | Codeert naar Base64. |
| `base64 -d` | Decodeert terug naar de oorspronkelijke data. |
| `tr 'A-Za-z' 'F-ZA-Ef-za-e'` | Vervangt tekens, hier een Caesar-shift van +5. |

<<< @/snippets/bash/processing.sh#encoding{bash}

::: details Windows-equivalenten
CMD: `certutil -encode` en `-decode`, zie [certutil](/scripting/cmd#cmd-certutil). PowerShell: `[Convert]::ToBase64String()`, zie [Versleutelen & Base64](/scripting/powershell#ps-versleutelen-base64).
:::

### Logs analyseren (grep, cut, sort, uniq) {#sh-log-analysis}

Combineer commando's met een pipe (`|`) om een log te filteren, te tellen en te rangschikken. Het bekendste patroon: filter, extraheer, `sort`, `uniq -c`, `sort -rn`.

| Parameter | Betekenis |
| :--- | :--- |
| `grep -r` | Zoekt recursief door mappen. |
| `grep -n` | Toont het regelnummer. |
| `grep -E "a\|b"` | Uitgebreide regex waarin `\|` "of" betekent. |
| `grep -c` | Telt het aantal overeenkomsten. |
| `grep -l` | Toont alleen de bestandsnamen. |
| `grep -w` | Alleen hele woorden. |
| `grep -A <n>` / `-B <n>` | Toont *n* regels na of vóór een overeenkomst. |
| `grep -o` | Toont alleen het deel dat overeenkomt. |
| `cut -d: -f1` | Splitst op `:` en toont veld 1. |
| `sort` / `uniq -c` / `sort -rn` | Groepeert, telt en sorteert aflopend op aantal. |
| `tail -n <n>` / `wc -l` | Laatste regels, of het aantal regels. |

<<< @/snippets/bash/processing.sh#log-analysis{bash}

## Systeembeheer

### Logs & aanmeldingen {#sh-logs}

| Parameter | Betekenis |
| :--- | :--- |
| `who` / `last` / `lastb` | Huidige aanmeldingen, aanmeldgeschiedenis en mislukte pogingen. |
| `last -n <n> -a` | Beperkt het aantal regels en toont het hostadres als laatste kolom. |
| `journalctl -f` | Volgt het systemd-journal live. |
| `journalctl -u <service>` | Toont logs van één service. |

<<< @/snippets/bash/os-management.sh#logs{bash}

### Processen & services {#sh-processen}

| Parameter | Betekenis |
| :--- | :--- |
| `ps -e` / `ps aux` | Alle processen, met gebruiker en resourcegebruik. |
| `/proc/<pid>` | Live informatie per proces. |
| `systemctl list-units --type=service` | Toont services. |
| `systemctl status\|start\|stop\|restart <service>` | Beheert een service. |

<<< @/snippets/bash/os-management.sh#process{bash}

<<< @/snippets/bash/os-management.sh#systemctl{bash}

### Schijven {#sh-schijven}

| Parameter | Betekenis |
| :--- | :--- |
| `fdisk -l` | Toont partities. |
| `df -h` | Vrije ruimte in leesbare eenheden. |
| `lsblk -f` | Blokapparaten met bestandssysteem. |
| `du -sh <pad>` | Totale grootte van een map. |

<<< @/snippets/bash/os-management.sh#disk{bash}

### Geavanceerde logs & processen {#sh-logs-extended}

| Parameter | Betekenis |
| :--- | :--- |
| `journalctl --since "<tijd>"` | Beperkt tot een tijdvenster, bijvoorbeeld `"1 hour ago"` of `today`. |
| `journalctl -p err -b` | Alleen fouten en erger (`-p`), sinds de laatste boot (`-b`). |
| `journalctl --no-pager` | Schrijft de uitvoer direct naar de terminal, handig om door te pipen. |
| `last -x` | Toont ook herstarts en afsluitingen. |
| `ps aux --sort=-%mem` | Sorteert processen aflopend op geheugengebruik. |
| `ps -eo pid,ppid,user,cmd --forest` | Kies kolommen en toon de procesboom, zodat je ouder en kind ziet. |
| `lsof -i -P -n` | Open netwerkverbindingen per proces, zonder naamopzoeking. |

<<< @/snippets/bash/os-management.sh#logs-extended{bash}

### Persistence-checks {#sh-persistence}

Plekken waar een aanvaller op Linux toegang behoudt na een herstart.

| Parameter | Betekenis |
| :--- | :--- |
| `crontab -l` | Cron-taken van de huidige gebruiker. |
| `/etc/cron.d`, `/etc/cron.daily` | Systeembrede cron-taken. |
| `systemctl list-timers --all` | Alle systemd-timers, ook inactieve. |
| `systemctl list-unit-files --state=enabled` | Services die bij het opstarten starten. |
| `~/.ssh/authorized_keys` | Sleutels die zonder wachtwoord mogen aanmelden. |

<<< @/snippets/bash/os-management.sh#persistence{bash}

## Netwerk & security

### Interfaces, routering & ARP {#sh-netwerk}

| Parameter | Betekenis |
| :--- | :--- |
| `ip a` / `ip -br a` | Interfaces en adressen, compact met `-br`. |
| `ip addr add <ip/prefix> dev <interface>` | Voegt tijdelijk een adres toe. |
| `ip route` / `netstat -r` | Routeringstabel. |
| `ss -tulnp` | Luisterende sockets: `-t` TCP, `-u` UDP, `-l` listening, `-n` numeriek, `-p` proces. |
| `arp -a` | ARP-tabel. |

<<< @/snippets/bash/network.sh#network-config{bash}

### Connectiviteit, DNS & poorten {#sh-dns}

| Parameter | Betekenis |
| :--- | :--- |
| `ping -c <n>` | Stuurt *n* pakketten. |
| `traceroute -n` | Route zonder DNS-opzoeking. |
| `dig <naam> [type]` | Vraagt DNS-records op. |
| `nc -zv <host> <poort>` | Test een poort: `-z` zonder data, `-v` verbose. |
| `/etc/resolv.conf`, `/etc/hosts` | DNS-servers en statische hostnamen. |

<<< @/snippets/bash/network.sh#dns{bash}

<<< @/snippets/bash/network.sh#connections{bash}

### iptables & VPN {#sh-iptables}

| Parameter | Betekenis |
| :--- | :--- |
| `iptables -L` | Toont regels. |
| `iptables -A INPUT -s <bron> -p tcp --dport <poort> -j <ACCEPT\|DROP>` | Voegt een regel toe aan de INPUT-chain. |
| `iptables -F` | Wist alle regels. |
| `iptables -L INPUT --line-numbers` | Toont de regels met hun positie. |
| `iptables -I INPUT <n> ...` | Voegt een regel in op positie *n* in plaats van achteraan. |
| `iptables -P INPUT DROP` | Zet de standaardpolicy van de chain: wat geen regel matcht, wordt geweigerd. |
| `-m conntrack --ctstate ESTABLISHED,RELATED` | Matcht antwoorden op bestaande verbindingen; nodig vóór een policy DROP. |
| `ipsec statusall` / `ip xfrm state` | IPsec Security Associations. |
| `openvpn --config <bestand>` | Start een OpenVPN-client. |

<<< @/snippets/bash/firewall.sh#iptables{bash}

Het lab uit [Firewalls](/security/firewall-basics): eerst een omslachtige regelset, daarna testen met Mininet, `nc` en `nmap`. `ip addr add` geeft de interface een extra test-IP, `xhost +` laat de Mininet-hosts vensters openen.

<<< @/snippets/bash/firewall-lab.sh#fw-lab-granular{bash}

<<< @/snippets/bash/firewall-lab.sh#fw-lab-test{bash}

Een regel op de juiste plaats invoegen in plaats van alles te wissen, en een echte default deny:

<<< @/snippets/bash/firewall.sh#fw-iptables-order{bash}

<<< @/snippets/bash/firewall.sh#fw-iptables-policy{bash}

<<< @/snippets/bash/firewall.sh#vpn{bash}

### Extra network commands {#sh-network-extra}

| Parameter | Betekenis |
| :--- | :--- |
| `ss -s` | Samenvatting van het aantal sockets per status. |
| `ss -tn state established` | Alleen bestaande TCP-verbindingen, numeriek. |
| `ip neigh` | ARP/neighbor-tabel met het moderne commando. |
| `ip -s link show <interface>` | Statistieken per interface, zoals fouten en gedropte pakketten. |
| `curl -I <url>` | Haalt alleen de HTTP-headers op. |
| `dig +short <naam>` | Toont alleen het antwoord. |
| `dig @<server> <naam>` | Vraagt een specifieke DNS-server. |
| `host <naam>` | Eenvoudige DNS-opzoeking. |

<<< @/snippets/bash/network.sh#network-extra{bash}

## Netwerkdiagnose

Gereedschap om per laag te zien wat er op een Linux-host of -router gebeurt: tabellen, captures, DHCP, DNS, MTU, firewalltellers, tunnels en routering. De uitleg en animaties staan bij [Switching & L2-aanvallen](/networking/switching-basics), [DHCP](/networking/dhcp-basics), [DNS](/networking/dns-basics), [MTU & MSS](/networking/mtu-and-mss), [Tunnels](/networking/tunnels-basics) en [Packet capture](/tools/packet-capture).

### Switching, buurtabel & routes {#sh-l2}

| Parameter | Betekenis |
| :--- | :--- |
| `ip -br a` / `ip -br link` | Interfaces compact: één regel per interface. |
| `ip neigh show` | ARP- en buurtabel met toestand: `REACHABLE`, `STALE`, `FAILED`. |
| `bridge fdb show br <bridge>` | MAC-adrestabel van een bridge: MAC, poort en vlan. |
| `bridge link` | Poortstatus van een bridge, dus ook spanning tree (`forwarding`, `blocking`). |
| `bridge vlan show` | VLAN's per poort. |
| `ip route get <adres>` | Welke route en welk bronadres de kernel kiest. Toont ook een geleerde pad-MTU. |
| `ip -s link show <interface>` | Tellers met fouten en drops. |
| `ip monitor route` | Toont routewijzigingen live, met `Deleted` bij een verdwenen route. Handig om te zien hoe snel een route na een storing wordt vervangen. |
| `ss -tlnp` | Luisterende TCP-sockets: `-t` TCP, `-l` listening, `-n` numeriek, `-p` proces. Laat zien of een dienst luistert en op welk adres. |

<<< @/snippets/bash/netdiag.sh#netdiag-l2{bash}

### Captures lezen: tcpdump & tshark {#sh-capture-analyse}

| Parameter | Betekenis |
| :--- | :--- |
| `tcpdump -nn -i <interface>` | Live meekijken zonder namen en poortnamen op te zoeken. |
| `-e` | Toont ook de MAC-adressen. |
| `-w <bestand>` / `-r <bestand>` | Een capture bewaren of teruglezen. |
| `-v` / `-X` | Alle velden en opties, of de bytes zelf in hex en tekst. |
| `'udp port 67 or udp port 68'` | Capture filter (BPF): bepaalt wat er wordt vastgelegd. |
| `tshark -Y '<filter>'` | Display filter: bepaalt wat je ziet. Zelfde taal als in Wireshark. |
| `-T fields -e <veld>` | Alleen de gekozen velden, handig om te tellen en te sorteren. |
| `-z conv,tcp` | Samenvatting van gesprekken: wie praat met wie, hoeveel en hoe lang. |
| `tshark -G fields` | Alle bekende veldnamen. |

<<< @/snippets/bash/netdiag.sh#netdiag-capture{bash}

::: tip Vangen en lezen gescheiden
Vang met `tcpdump -w` en lees daarna zo vaak je wilt met `tcpdump -r` of `tshark -r`. Lezen vraagt geen `sudo`.
:::

### DHCP controleren {#sh-dhcp}

| Parameter | Betekenis |
| :--- | :--- |
| `ip -4 addr show dev <interface>` | `dynamic` en `valid_lft` tonen dat het adres uit een lease komt en hoe lang het nog geldt. |
| `ip -4 route` | Routes met `proto dhcp` komen uit DHCP. |
| `journalctl -b -t dhcpcd` | Wat de DHCP-client deed. |
| `dhcpcd -4 -U <interface>` | De lease als variabelen, alleen lezen. |

<<< @/snippets/bash/netdiag.sh#netdiag-dhcp{bash}

### DNS met dig {#sh-dig}

| Parameter | Betekenis |
| :--- | :--- |
| `dig @<server> <naam>` | Vraagt een specifieke server. |
| `+short` | Alleen het antwoord. |
| `<naam> <type>` | `A`, `AAAA`, `MX`, `TXT`, `NS`, `SOA`, `CNAME`, `SRV`. |
| `-x <adres>` | Omgekeerd opzoeken (PTR). |
| `+time=<s> +tries=<n>` | Korter wachten bij een storing. Standaard 5 seconden en 3 pogingen. |
| `+trace` | Volgt het pad van de root naar het antwoord. |
| `resolvectl status` | De DNS-instellingen van de host (systemd-resolved). |

<<< @/snippets/bash/netdiag.sh#netdiag-dns{bash}

### MTU, pad & doorvoer {#sh-mtu}

| Parameter | Betekenis |
| :--- | :--- |
| `ping -M do -s <bytes>` | `-M do` verbiedt knippen (DF). Data plus 28 bytes is de grootte op de lijn. |
| `tracepath -n <adres>` | Toont de pad-MTU per hop. |
| `mtr -n -r -c <n>` | Pad en verlies per hop als rapport. |
| `iperf3 -s` / `iperf3 -c <adres>` | Doorvoer meten met een server en een client. |
| `iperf3 -s -1 -D` | Server voor één client (`-1`) en op de achtergrond (`-D`). |
| `iperf3 -c <adres> -t <s> -R` | Duur in seconden; `-R` laat de server sturen. |
| `iperf3 -c <adres> -u -b <snelheid>` | UDP met een vaste snelheid; verlies en jitter lees je bij de ontvanger. |
| `iperf3 --get-server-output` | Toont ook het rapport van de server. |
| `ip -s link show <interface>` | Tellers per interface: bytes, pakketten, fouten, drops. |
| `tc qdisc add dev <interface> root tbf rate <snelheid> burst <bits> latency <ms>` | Begrenst wat deze host verstuurt; `burst` moet minstens één frame (1514 bytes) bevatten. |
| `tc qdisc add\|change dev <interface> root netem delay <ms> [<jitter>] \| loss <procent>` | Voegt vertraging, jitter of verlies toe aan wat deze host verstuurt. |
| `tc -s qdisc show dev <interface>` / `tc qdisc del dev <interface> root` | Toont de wachtrij met tellers, of verwijdert hem. |

<<< @/snippets/bash/netdiag.sh#netdiag-mtu{bash}

<<< @/snippets/bash/netdiag.sh#netdiag-perf{bash}

<<< @/snippets/bash/netmeasure.sh#nm-counters{bash}

<<< @/snippets/bash/netmeasure.sh#nm-iperf{bash}

<<< @/snippets/bash/netmeasure.sh#nm-tbf{bash}

<<< @/snippets/bash/netmeasure.sh#nm-netem{bash}

Zie [Netwerk meten](/networking/network-measurement) voor de uitleg.

### nftables {#sh-nft}

| Parameter | Betekenis |
| :--- | :--- |
| `nft list ruleset` | Alle regels, met tellers (`counter`). |
| `nft add table ip <naam>` | Een tabel voor IPv4. |
| `add chain … { type filter hook input … }` | Een keten op het inkomende verkeer. |
| `add rule … counter drop` | Een regel die weggooit en telt. De teller bewijst dat er verkeer langskwam. |

<<< @/snippets/bash/netdiag.sh#netdiag-nft{bash}

### Tunnels & routering (WireGuard, IPsec, FRR) {#sh-tunnels}

| Parameter | Betekenis |
| :--- | :--- |
| `wg show` | WireGuard: peer, endpoint, `AllowedIPs`, laatste handshake en verkeer. |
| `swanctl --list-sas` | IPsec: de IKE SA en de CHILD SA met hun SPI's. |
| `ip xfrm state` / `ip xfrm policy` | De kernel-kant van IPsec. |
| `vtysh -c '<show-commando>'` | FRR: `show ip route`, `show ip ospf neighbor`, `show bgp summary`, `show vrrp`. |

<<< @/snippets/bash/netdiag.sh#netdiag-tunnels{bash}

<<< @/snippets/bash/netdiag.sh#netdiag-frr{bash}

### Monitoring (Prometheus & Grafana) {#sh-monitoring}

| Parameter | Betekenis |
| :--- | :--- |
| `curl -s http://<host>:9100/metrics` | De metrics van een node_exporter (poort 9100). |
| `curl -s http://<host>:9090/api/v1/targets` | Welke targets Prometheus ophaalt en hun status. |
| `curl -s 'http://<host>:9090/api/v1/query?query=<query>'` | Een PromQL-query via de API, bijvoorbeeld `up`. |
| `promtool check config <bestand>` | Controleert `prometheus.yml` voor een herstart. |
| `curl -s http://<host>:3000/api/health` | Gezondheidscheck van Grafana (poort 3000). |

<<< @/snippets/bash/monitoring.sh#mon-exporter{bash}

<<< @/snippets/bash/monitoring.sh#mon-prometheus{bash}

<<< @/snippets/bash/monitoring.sh#mon-grafana{bash}

Zie [Prometheus & Grafana](/tools/prometheus-grafana).

### Prefix en origin opzoeken (RIPEstat) {#sh-bgp-lookup}

| Parameter | Betekenis |
| :--- | :--- |
| `wget -q --no-hsts -O <bestand> '<url>'` | Haalt de JSON van RIPEstat op: `-q` stil, `--no-hsts` zonder HSTS-bestand, `-O` uitvoerbestand (`-` is het scherm). |
| `.../data/looking-glass/data.json?resource=<prefix>` | De paden die RIS-verzamelpunten kennen. |
| `.../data/rpki-validation/data.json?resource=<AS>&prefix=<prefix>` | Toetst de origin tegen RPKI. |

<<< @/snippets/bash/bgp-lookup.sh#bgp-lg{bash}

<<< @/snippets/bash/bgp-lookup.sh#bgp-rpki{bash}

Zie [BGP & het echte internet](/networking/bgp-and-the-internet#praktijk).

## Recon & packet capture

### nmap {#sh-nmap}

| Parameter | Betekenis |
| :--- | :--- |
| `-sn` | Host discovery zonder port scan. |
| `-Pn` | Slaat host discovery over. |
| `-F` / `-p-` / `-p <lijst>` | Top 100 poorten, alle poorten, of specifieke poorten. |
| `-sV` | Serviceversie. |
| `-O --osscan-guess` | OS-detectie. |
| `-T<0-5>` | Timing: `T1` traag en stil, `T5` snel en luid. |
| `-sT` / `-sS` | TCP connect-scan (standaard zonder root) / SYN-scan (standaard met root). |
| `-sU` / `-sA` | UDP-scan / ACK-scan. |
| `--top-ports <n>` | De n meest gebruikte poorten. |
| `--reason` | Toont waarom een host of poort die status kreeg. |

<<< @/snippets/bash/recon.sh#nmap_basic{bash}

<<< @/snippets/bash/recon.sh#nmap_advanced{bash}

<<< @/snippets/bash/recon.sh#nmap_os{bash}

<<< @/snippets/bash/nmap-lab.sh#nmap-options{bash}

Het volledige lab uit [Nmap](/tools/nmap-basics) in volgorde:

<<< @/snippets/bash/nmap-lab.sh#nmap-lab{bash}

### tcpdump, tshark, nc & Wireshark {#sh-capture}

| Parameter | Betekenis |
| :--- | :--- |
| `tcpdump -i <interface> -w <bestand>` | Legt verkeer vast naar een `.pcap`. |
| `tshark -i <interface> -Y "<filter>"` | Display filter in de terminal. |
| `nc -klvp <poort>` | Simuleert een luisterende poort. |

<<< @/snippets/bash/recon.sh#capture{bash}

### smbclient, ftp & telnet {#sh-smb}

Onversleutelde protocollen: gebruik ze alleen in een lab.

<<< @/snippets/bash/recon.sh#smb{bash}

### SSH {#sh-ssh}

Inloggen met sleutels en de bestanden eromheen. Uitleg staat op [SSH-sleutels & bestanden](/linux/ssh-keys).

| Parameter | Betekenis |
| :--- | :--- |
| `ssh-keygen -t ed25519 -f <bestand> -C <commentaar>` | Maakt een sleutelpaar: `-t` type, `-f` bestandsnaam, `-C` commentaar. Er ontstaan `<bestand>` (privé) en `<bestand>.pub`. |
| `ssh-copy-id -i <bestand>.pub <gebruiker>@<host>` | Zet de public key in `~/.ssh/authorized_keys` op de server. |
| `ssh -i <bestand> <gebruiker>@<host>` | Inloggen met een bepaalde sleutel. |
| `ssh <naam>` | Inloggen met een korte naam uit `~/.ssh/config`. |
| `ssh -v <host>` | Toont elke stap: welke sleutels worden aangeboden en waarom de server weigert. |
| `ssh -G <naam>` | Toont de instellingen die ssh echt gebruikt na config en standaardwaarden. |
| `ssh-add <bestand>` / `ssh-add -l` | Laadt een sleutel in de agent, of toont wat er geladen is. |
| `ssh-keygen -R <host>` | Wist de opgeslagen host key van een server uit `known_hosts` (bewaart een back-up als `known_hosts.old`). |
| `ssh-keygen -F <host>` | Zoekt of er een regel voor een host in `known_hosts` staat. |
| `ssh-keyscan -t ed25519 <host>` | Haalt de host key op die de server nu aanbiedt. |
| `ssh-keygen -lf <bestand>` | Toont de fingerprint van een sleutelbestand (met `-` als bestand leest hij van stdin). |
| `ssh-keygen -y -f <bestand>` | Leidt de public key af van een private key. |
| `sshd -t` | Controleert de configuratie van de SSH-server. |

<<< @/snippets/bash/ssh.sh#ssh-keygen{bash}

<<< @/snippets/bash/ssh.sh#ssh-copy{bash}

<<< @/snippets/bash/ssh.sh#ssh-login{bash}

<<< @/snippets/bash/ssh.sh#ssh-agent{bash}

<<< @/snippets/bash/ssh.sh#ssh-hostkey{bash}

<<< @/snippets/bash/ssh.sh#ssh-perms{bash}

<<< @/snippets/bash/ssh.sh#ssh-debug{bash}

<<< @/snippets/bash/ssh.sh#ssh-server{bash}

### openssl {#sh-openssl}

Sleutels genereren, versleutelen, hashen en ondertekenen.

| Parameter | Betekenis |
| :--- | :--- |
| `genpkey -algorithm rsa -out <bestand>` | Genereert een private sleutel. Moderne vervanger van `genrsa`. |
| `rsa -pubout` | Leidt de publieke sleutel af. |
| `pkeyutl -encrypt` / `-decrypt` | Versleutelt of ontsleutelt met `-inkey <sleutel> -in <in> -out <uit>`. `-pubin` voor een publieke sleutel. |
| `enc -aes-256-cbc -salt -pbkdf2` | Symmetrische versleuteling. `-d` ontsleutelt. |
| `dgst -sha256` | Berekent een hash. Met `-sign` en `-verify` ook handtekeningen. |
| `rand -hex 32` | Genereert een willekeurige 256-bit sleutel. |

<<< @/snippets/bash/security.sh#openssl{bash}

Het volledige sleutel- en berichtenlab staat op [Symmetric Cryptography](/security/symmetric-cryptography). Inhoud van sleutel en versleuteld bestand bekijken, en het Caesar-programma uit Cryptography Basics:

<<< @/snippets/bash/symmetric.sh#sym-lab-inspect{bash}

<<< @/snippets/bash/symmetric.sh#crypto-caesar{bash}

Het asymmetrische lab ([Asymmetric Cryptography](/security/asymmetric-cryptography#lab)): publieke sleutel afleiden, delen via de webserver, versleutelen met `-pubin`.

<<< @/snippets/bash/asymmetric.sh#asym-keys{bash}

<<< @/snippets/bash/asymmetric.sh#asym-send{bash}

<<< @/snippets/bash/asymmetric.sh#asym-receive{bash}

### sha256sum {#sh-sha256sum}

| Parameter | Betekenis |
| :--- | :--- |
| `sha256sum <bestand>` | Berekent een hash. |
| `sha256sum -c <lijst>` | Controleert hashes tegen een lijst. |
| `md5sum <bestand>` | Berekent een MD5-hash. |

<<< @/snippets/bash/security.sh#hashes{bash}

Met OpenSSL: `openssl dgst -md5` of `-sha256`. Het hashlab ([Hash Functions](/security/cryptographic-hash-functions#lab)):

<<< @/snippets/bash/hash-lab.sh#hash-prepare{bash}

<<< @/snippets/bash/hash-lab.sh#hash-dgst{bash}

<<< @/snippets/bash/hash-lab.sh#hash-avalanche{bash}

### mail {#sh-mail}

Klassieke CLI-mailclient voor lokale systeemberichten.

| Parameter | Betekenis |
| :--- | :--- |
| `mail -s "<onderwerp>" <gebruiker>` | Verstuurt een bericht. De inhoud komt via een pipe. |
| Prompt `?`: nummer, spatie, `exit` | Bericht lezen, scrollen en afsluiten. |

<<< @/snippets/bash/symmetric.sh#sym-mail{bash}

::: details Opslag en alternatieven
Lokale mail staat in `/var/mail/<gebruiker>`. `mail` is niet overal geïnstalleerd (`mailutils` of `s-nail`). Voor geautomatiseerde mail gebruik je `sendmail` of `msmtp`.
:::

## Patchbeheer & IDS

### apt & Docker {#sh-apt}

Simuleer een upgrade met `-s` voor je die uitvoert, en houd kritieke pakketten tegen met `apt-mark hold`. Een container patch je niet in place: haal een nieuw image op en start opnieuw met dezelfde volumes.

<<< @/snippets/bash/patching.sh#apt-patching{bash}

<<< @/snippets/bash/patching.sh#apt-hold{bash}

<<< @/snippets/bash/patching.sh#docker-patching{bash}

::: warning docker inspect zonder naam
De cursus controleert de versie achteraf met `sudo docker inspect | grep MYSQL_VERSION`. Zonder containernaam geeft `docker inspect` een fout; gebruik `sudo docker inspect mysql | grep MYSQL_VERSION`.
:::

<<< @/snippets/bash/patching.sh#docker-cleanup{bash}

### Snort {#sh-snort}

| Parameter | Betekenis |
| :--- | :--- |
| `-T -c <config>` | Valideert de configuratie. |
| `-c <config>` | Intrusion detection-modus. |
| `-r <pcap>` | Analyseert een packet capture. |
| `-q -A console` | Stille modus met alerts op het scherm. |
| `-l <map>` | Schrijft logs naar een map. |
| `-i <interface>` | Luistert live op een interface. |
| `u2spewfoo <log>` | Leest `unified2`-logs uit. |

Regelsyntax en voorbeelden: [Snort](/tools/snort-basics#regelsyntax).

<<< @/snippets/bash/ids.sh#snort-run{bash}

<<< @/snippets/bash/ids.sh#snort-pcap{bash}

<<< @/snippets/bash/ids.sh#snort-count{bash}

<<< @/snippets/bash/ids.sh#snort-rules{bash}

<<< @/snippets/bash/ids.sh#snort-test-traffic{bash}

<<< @/snippets/bash/ids.sh#snort-u2spewfoo{bash}

## Cursusoefeningen

### Linux CLI Basics {#sh-linux-cli}

De volledige reeks uit de oefening, met `sort`, `uniq`, `wc -w`, `more` en `less`. Uitleg: [Linux CLI Basics](/linux/linux-cli-basics#lab).

| Commando | Betekenis |
| :--- | :--- |
| `hostname` | Naam van het systeem. |
| `touch <bestand> ...` | Een of meer lege bestanden. |
| `sort` / `uniq` | Regels sorteren / opeenvolgende dubbels weglaten (eerst sorteren). |
| `wc` | Regels, woorden en tekens; `-l` regels, `-w` woorden. |
| `more` / `less` | Bladeren; `less` kan ook terug. |
| `./<script>` | Script in de huidige map starten. |

<<< @/snippets/bash/linux-cli.sh#lcli-whereami{bash}

<<< @/snippets/bash/linux-cli.sh#lcli-navigate{bash}

<<< @/snippets/bash/linux-cli.sh#lcli-files{bash}

<<< @/snippets/bash/linux-cli.sh#lcli-bigfile{bash}

<<< @/snippets/bash/linux-cli.sh#lcli-search{bash}

<<< @/snippets/bash/linux-cli.sh#lcli-parse{bash}

### Linux File System Basics {#sh-linux-fs}

Uitleg: [Linux File System](/linux/linux-file-system-basics#lab).

| Commando | Betekenis |
| :--- | :--- |
| `tree <map> -L <n>` | Boomstructuur tot *n* niveaus diep. |
| `last` | Aan- en afmeldingen uit `wtmp`. |
| `who` | Wie nu aangemeld is, uit `utmp`. |
| `tail -f <log>` | Een log live volgen. |
| `ps -e` | Alle lopende processen. |

<<< @/snippets/bash/linux-fs.sh#lfs-explore{bash}

<<< @/snippets/bash/linux-fs.sh#lfs-dirs{bash}

<<< @/snippets/bash/linux-fs.sh#lfs-logins{bash}

### IP Addressing Basics {#sh-ip-addressing}

Uitleg: [IP-adressering](/networking/ip-addressing-basics#lab).

| Commando | Betekenis |
| :--- | :--- |
| `ifconfig` | Oudere tegenhanger van `ip a`: `HWaddr`, `inet addr`, `Mask`. |
| `cat /etc/network/interfaces` | Statische netwerkconfiguratie (Debian, ifupdown). |
| `<commando> &` | Start een programma op de achtergrond. |

<<< @/snippets/bash/ip-addressing.sh#ipa-config{bash}

<<< @/snippets/bash/ip-addressing.sh#ipa-test{bash}

<<< @/snippets/bash/ip-addressing.sh#ipa-arp{bash}

<<< @/snippets/bash/ip-addressing.sh#ipa-gns3{bash}

### Network Device Basics {#sh-network-devices}

Uitleg: [Netwerkapparatuur](/networking/network-device-basics#pfsense-lab). `netstat -rn` toont de routes met adressen als cijfers; `0.0.0.0` is de default route.

<<< @/snippets/bash/network-devices.sh#ndev-host{bash}

<<< @/snippets/bash/network-devices.sh#ndev-test{bash}

### Wireshark Basics {#sh-wireshark-lab}

Uitleg en display filters: [Wireshark](/tools/wireshark-basics). `clabnet` start het Mininet-netwerk, `xterm h1` opent een terminal op host h1 en `pingall` laat elke host elke andere pingen. `&` start Wireshark op de achtergrond zodat de terminal bruikbaar blijft.

<<< @/snippets/bash/wireshark-lab.sh#ws-setup{bash}

<<< @/snippets/bash/wireshark-lab.sh#ws-traffic{bash}

### VPN Basics {#sh-vpn-lab}

Uitleg en de pfSense-instellingen: [VPN](/networking/vpn-basics). De configuratie gebeurt in de pfSense-webinterface; op de Linux-hosts test je enkel met `ping`.

<<< @/snippets/bash/vpn-lab.sh#vpn-lab{bash}

### Network Troubleshooting Basics {#sh-troubleshooting-lab}

Uitleg: [Netwerk Troubleshooting](/networking/network-troubleshooting-basics). Het lab draait op Alpine Linux: `apk add` installeert pakketten (zoals `apt` of `yum`), `udhcpc` is de DHCP-client. `netstat -r` toont de routetabel. `>` overschrijft een bestand, `>>` voegt toe.

<<< @/snippets/bash/troubleshooting-lab.sh#ts-dns-client{bash}

<<< @/snippets/bash/troubleshooting-lab.sh#ts-dhcp{bash}

<<< @/snippets/bash/troubleshooting-lab.sh#ts-names{bash}

### Security Ticketing {#sh-ticketing-lab}

Uitleg: [Security Ticketing](/soc/security-ticketing) en [Network Observables](/detection/network-observables). Beide labs gebeuren in de webinterface van TheHive (en VirusTotal); alleen als de snelkoppeling faalt start je de browser vanuit de terminal. `&` laat de terminal vrij.

<<< @/snippets/bash/soc-lab.sh#ticket-browser{bash}

### Log Analysis Basics {#sh-log-analysis-lab}

Uitleg en de profileringsstappen: [Log Analysis](/detection/log-analysis-basics). `file` toont het bestandstype, `head` zonder `-n` toont 10 regels, `wc -l` telt regels (inclusief header en lege regels), `more` bladert met de spatiebalk, `xxd` toont de hexwaarden.

| Parameter | Betekenis |
| :--- | :--- |
| `egrep "<term>"` | Zoekt regels met de term, hoofdlettergevoelig. Gelijk aan `grep -E`. |
| `egrep -i` | Hoofdletterongevoelig. |
| `egrep -v` | Regels zonder de term. |
| `egrep -o` | Alleen het overeenkomende deel. |

<<< @/snippets/bash/log-analysis.sh#la-egrep{bash}

<<< @/snippets/bash/log-analysis.sh#la-practice{bash}

<<< @/snippets/bash/log-analysis.sh#la-profile{bash}

<<< @/snippets/bash/log-analysis.sh#la-search{bash}

<<< @/snippets/bash/log-analysis.sh#la-xxd{bash}

### SIEM Basics {#sh-siem-lab}

Uitleg en de Wazuh-queries: [SIEM Basics](/detection/siem-basics). Het script simuleert een SSH-bruteforce zodat je die in de SIEM kunt terugvinden.

<<< @/snippets/bash/soc-lab.sh#siem-attack{bash}

### Windows Event Logs {#sh-wel-lab}

Uitleg: [Windows Event Logs](/detection/windows-event-logs). Op de Wazuh-server zoek je het IP-adres op; de rest gebeurt op Windows, zie [Get-WinEvent](/scripting/powershell#ps-get-winevent).

<<< @/snippets/bash/soc-lab.sh#wel-wazuh-ip{bash}

### SIEM Search Expressions {#sh-siem-search-lab}

Uitleg en de DQL-queries: [SIEM Search Expressions](/detection/siem-search-expressions). Dezelfde voorbereiding als bij Windows Event Logs (`ip a` op de Wazuh-server), daarna een RDP-login met Remmina om een event 4624 te genereren.

<<< @/snippets/bash/soc-lab.sh#siem-search-rdp{bash}

### SIEM Detection and Alerting {#sh-siem-rule-lab}

Uitleg en de regel zelf: [SIEM Detection & Alerting](/detection/siem-detection-and-alerting). `sudo su -` maakt je root, `vi` en `nano` zijn teksteditors (in nano: `Ctrl+O` opslaan, `Ctrl+X` sluiten), `systemctl restart` herstart een service. Voorbereiding en RDP-login zoals bij [SIEM Search Expressions](#sh-siem-search-lab).

<<< @/snippets/bash/soc-lab.sh#siem-rule{bash}

### EDR Basics {#sh-edr-lab}

Uitleg: [EDR Basics](/detection/edr-basics). `ip a | grep 10.` toont alleen de regels met `10.`, dus het IP-adres van de [host-alias]. De rest van het lab gebeurt op Windows, zie [Invoke-AtomicTest](/scripting/powershell#ps-invoke-atomictest).

<<< @/snippets/bash/soc-lab.sh#edr-wazuh-ip{bash}

### SIEM Dashboards {#sh-siem-dashboards-lab}

Uitleg: [SIEM Dashboards](/detection/siem-dashboards). Voorbereiding zoals bij [Windows Event Logs](#sh-wel-lab) (`ip a` op de Wazuh-server). `lab-flag.sh` is het scorescript van het lab.

<<< @/snippets/bash/soc-lab.sh#dashboards-flag{bash}

## Scripting

Begin elk script met een shebang (`#!/bin/bash`), zodat het met de juiste shell draait.

<<< @/snippets/bash/scripting.sh#script-counting{bash}

<<< @/snippets/bash/scripting.sh#script-find-size{bash}

<<< @/snippets/bash/scripting.sh#script-loops{bash}

<<< @/snippets/bash/scripting.sh#script-arrays{bash}

<<< @/snippets/bash/scripting.sh#script-if{bash}

::: warning sort -r op du -h
De cursus sorteert `du -h`-uitvoer met `sort -r`. Dat sorteert als tekst, zodat `4.0K` boven `20K` komt. Gebruik `sort -rh`.
:::

| Constructie | Betekenis |
| :--- | :--- |
| `for ((a=1; a<=10; a++))` | Lus met teller, oplopend (`a++`) of aflopend (`a--`) |
| `for a in {1..10}` | Lus over een brace expansion of een lijst |
| `{1..10}`, `{10..1}`, `{a..c}{1..5}` | Brace expansion: reeksen en combinaties |
| `${names[0]}` | Item op index 0 |
| `${names[@]}`, `${!names[@]}`, `${#names[@]}` | Alle items, alle indices, aantal items |
| `mapfile -t <array> < <bestand>` | Bestand regel per regel in een array |
| `$((a-1))` | Rekenen |
| `$(commando)` | Uitvoer van een commando in een variabele |
| `[ $a != "x" ]`, `[ ! -d "$map" ]` | Test: niet gelijk, map bestaat niet |
| `read <var>` | Invoer van de gebruiker |
| `naam() { ... }` | Functie |
| `chmod +x <script>`, `./<script>` | Uitvoerbaar maken en starten |
| `awk '{print $9}'` | Kolom 9 van elke regel |

<<< @/snippets/bash/scripting.sh#script-loops-more{bash}

<<< @/snippets/bash/scripting.sh#script-array-index{bash}

<<< @/snippets/bash/scripting.sh#script-run{bash}

<<< @/snippets/bash/scripting.sh#script-awk{bash}

Volledige voorbeeldscripts: [BASH Scripting Basics](/scripting/bash-scripting-basics#scripts).

### Python en VS Code {#sh-python}

| Commando | Betekenis |
| :--- | :--- |
| `python3` | Start de interactieve Python-shell (REPL); `exit()` sluit ze af. |
| `code` | Start Visual Studio Code. |

Python-syntax: [Python Basics](/scripting/python-basics).

### Voorbeeldscript: sleutels uitproberen {#sh-keeper}

Probeert een reeks versleutelde bestanden te ontsleutelen met alle beschikbare sleutels.

<<< @/snippets/bash/cryptography-keeper.sh#keeper{bash}
