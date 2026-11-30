// De beslisboom "van symptoom naar laag". Werkwijze uit de cursus Netwerken met Linux (module 9 en de eindopdracht):
// werk van beneden naar boven, een laag tegelijk, en verander niets voor je kunt aanwijzen waar de fout zit.

export interface Cmd { label: string; text: string }
export interface Question {
    id: string
    layer: string
    question: string
    hint: string
    cmds: Cmd[]
    yes: string
    no: string
}
export interface Result {
    id: string
    result: string
    layer: string
    text: string
    next: string[]
    links: { text: string; href: string }[]
}
export type Node = Question | Result
export const isResult = (n: Node): n is Result => 'result' in n

const q = (n: Question): Question => n
const r = (n: Result): Result => n

export const start = 'l1'

export const nodes: Record<string, Node> = {
    l1: q({
        id: 'l1', layer: 'Laag 1: de link',
        question: 'Staat de link aan, en komen er geen fouten of drops bij?',
        hint: 'Lampje, poortstatus en tellers. Begin altijd onderaan: een hogere laag onderzoeken terwijl de kabel los zit, kost uren.',
        cmds: [
            { label: 'Linux', text: 'ip -br link\nip -s link show eth0' },
            { label: 'PowerShell', text: 'Get-NetAdapter\nGet-NetAdapterStatistics' },
            { label: 'CMD', text: 'ipconfig /all' }
        ],
        yes: 'l3a', no: 'r_l1'
    }),
    r_l1: r({
        id: 'r_l1', result: 'De fout zit op laag 1', layer: 'Laag 1',
        text: 'Kabel, poort, adapter of wifi. Controleer de kabel en de poort aan beide kanten, de snelheid en duplex, en of de adapter niet is uitgeschakeld. Zie je veel fouten of drops in de tellers, dan is de kabel of de poort slecht.',
        next: ['Vervang de kabel of probeer een andere poort.', 'Kijk in het log van de switch naar de poortstatus.'],
        links: [{ text: 'Troubleshooting-basics', href: '/networking/network-troubleshooting-basics' }, { text: 'Netwerkapparatuur', href: '/networking/network-device-basics' }]
    }),
    l3a: q({
        id: 'l3a', layer: 'Laag 3: het eigen adres',
        question: 'Heeft de host een juist adres, masker en gateway? (Geen 169.254-adres, geen 0.0.0.0.)',
        hint: 'Een adres in 169.254.0.0/16 betekent dat de host geen DHCP-antwoord kreeg.',
        cmds: [
            { label: 'Linux', text: 'ip -br a\nip route' },
            { label: 'PowerShell', text: 'Get-NetIPConfiguration' },
            { label: 'CMD', text: 'ipconfig /all' }
        ],
        yes: 'l2a', no: 'l3b'
    }),
    l3b: q({
        id: 'l3b', layer: 'Laag 3: DHCP of een vast adres',
        question: 'Hoort de host zijn adres via DHCP te krijgen?',
        hint: 'Een vast adres kan fout ingesteld zijn. Bij DHCP: capture op UDP 67 en 68 laat zien of er een Offer komt.',
        cmds: [
            { label: 'Linux', text: 'sudo tcpdump -nn -v -i eth0 "udp port 67 or udp port 68"' },
            { label: 'PowerShell', text: 'Get-WinEvent -LogName "Microsoft-Windows-Dhcp-Client/Admin" -MaxEvents 20' },
            { label: 'CMD', text: 'ipconfig /renew' }
        ],
        yes: 'r_dhcp', no: 'r_static'
    }),
    r_dhcp: r({
        id: 'r_dhcp', result: 'DHCP werkt niet', layer: 'Laag 3 (DHCP)',
        text: 'Zie je alleen Discovers en nooit een Offer, dan is er geen server, of staat die in een ander netwerk zonder relay. Een volle pool lijkt er precies op: alleen het log van de server (no address available) onderscheidt ze. Twee Offers van verschillende servers betekent een tweede, mogelijk onbedoelde DHCP-server.',
        next: ['Controleer of de DHCP-server bereikbaar is, of een relay op de router draait en de pool niet vol is.', 'Zoek een tweede server aan de Server-ID (optie 54) in de Offers.'],
        links: [{ text: 'DHCP', href: '/networking/dhcp-basics' }]
    }),
    r_static: r({
        id: 'r_static', result: 'Een fout in het vaste adres', layer: 'Laag 3',
        text: 'Een vast ingesteld adres, masker of gateway klopt niet met het netwerk. Vergelijk met het plan. Let op een masker dat te groot of te klein is, een gateway buiten het eigen subnet en een adres dat al door iemand anders wordt gebruikt.',
        next: ['Controleer met ip route get <bestemming> welke route de host kiest.', 'Zoek een dubbel adres met een ARP-capture (arp-replies voor het eigen adres).'],
        links: [{ text: 'IP-adressering', href: '/networking/ip-addressing-basics' }]
    }),
    l2a: q({
        id: 'l2a', layer: 'Laag 2: de gateway bereiken',
        question: 'Staat de gateway in de ARP-tabel (REACHABLE) met het juiste MAC-adres?',
        hint: 'Een gateway die FAILED of ontbreekt in de buurtabel, is op laag 2 niet te bereiken. Een gateway met een verdacht MAC-adres kan ARP-spoofing zijn.',
        cmds: [
            { label: 'Linux', text: 'ip neigh show\nbridge fdb show br br0' },
            { label: 'PowerShell', text: 'Get-NetNeighbor -AddressFamily IPv4' },
            { label: 'CMD', text: 'arp -a' }
        ],
        yes: 'l3c', no: 'r_l2'
    }),
    r_l2: r({
        id: 'r_l2', result: 'De fout zit op laag 2', layer: 'Laag 2',
        text: 'Er is geen ARP-antwoord van de gateway, of het MAC-adres klopt niet. Mogelijke oorzaken: een host in het verkeerde VLAN, een poort die niet op forwarding staat, een gateway die uit is, of een vervalst ARP-antwoord. Zie je één MAC-adres bij twee IP-adressen, of een gateway die plotseling een ander MAC heeft, dan is het geen storing maar een aanval.',
        next: ['Controleer VLAN en poortstatus op de switch.', 'Vergelijk het MAC van de gateway met de bekende waarde.', 'Zoek ARP-replies zonder voorafgaande request (arp.opcode == 2).'],
        links: [{ text: 'Switching & L2-aanvallen', href: '/networking/switching-basics' }, { text: 'Routering & VRRP', href: '/networking/routing-basics' }]
    }),
    l3c: q({
        id: 'l3c', layer: 'Laag 3: de gateway',
        question: 'Antwoordt de gateway op ping?',
        hint: 'De gateway staat in de ARP-tabel, dus de weg naar hem is in orde. Antwoordt hij toch niet, dan ligt het aan hemzelf of aan een filter.',
        cmds: [
            { label: 'Linux', text: 'ping -c 3 <gateway>' },
            { label: 'PowerShell', text: 'Test-NetConnection <gateway>' },
            { label: 'CMD', text: 'ping <gateway>' }
        ],
        yes: 'l3d', no: 'r_gw'
    }),
    r_gw: r({
        id: 'r_gw', result: 'De gateway of een filter ervoor', layer: 'Laag 3',
        text: 'De gateway staat in de ARP-tabel maar antwoordt niet. Hij is overbelast of uit, een firewall gooit ICMP weg, of bij een redundante gateway is de Master weggevallen en nog niet overgenomen (ongeveer 3,6 seconden bij VRRP).',
        next: ['Controleer de gateway zelf en zijn log.', 'Bij VRRP: show vrrp op beide routers.'],
        links: [{ text: 'Routering & VRRP', href: '/networking/routing-basics' }, { text: 'Firewalls', href: '/security/firewall-basics' }]
    }),
    l3d: q({
        id: 'l3d', layer: 'Laag 3: buiten het netwerk',
        question: 'Bereik je een extern IP-adres, zoals 8.8.8.8?',
        hint: 'Werkt dit niet, dan zit de fout achter de gateway. Meet het pad om te zien waar het wegvalt.',
        cmds: [
            { label: 'Linux', text: 'ping -c 3 8.8.8.8\nmtr -n -r -c 5 8.8.8.8' },
            { label: 'PowerShell', text: 'Test-NetConnection 8.8.8.8 -TraceRoute' },
            { label: 'CMD', text: 'ping 8.8.8.8\npathping -n 8.8.8.8' }
        ],
        yes: 'l7a', no: 'r_l3'
    }),
    r_l3: r({
        id: 'r_l3', result: 'De fout zit achter de gateway', layer: 'Laag 3',
        text: 'Routering, NAT of een firewall. Het pad toont waar pakketten wegvallen: de eerste hop die niet meer antwoordt, of het verlies begint. Controleer de default route van de gateway, NAT, de firewall en de verbinding met de provider.',
        next: ['Meet het pad met mtr of traceroute.', 'Controleer routes en NAT op de gateway.', 'Bij BGP: show bgp summary en de aangekondigde prefixen.'],
        links: [{ text: 'Routering', href: '/networking/routing-basics' }, { text: 'BGP & het internet', href: '/networking/bgp-and-the-internet' }]
    }),
    l7a: q({
        id: 'l7a', layer: 'Laag 7: namen',
        question: 'Lukt het om een naam om te zetten naar een adres?',
        hint: 'Een ping naar een adres werkt, maar een naam niet: dan is het DNS. Lees de status van het antwoord.',
        cmds: [
            { label: 'Linux', text: 'dig web.lab.test\ndig @<server> web.lab.test +time=2 +tries=2' },
            { label: 'PowerShell', text: 'Resolve-DnsName web.lab.test -DnsOnly' },
            { label: 'CMD', text: 'nslookup web.lab.test' }
        ],
        yes: 'l4a', no: 'l7b'
    }),
    l7b: q({
        id: 'l7b', layer: 'Laag 7: wat zegt DNS?',
        question: 'Komt er een antwoord, ook al is het een "nee" (NXDOMAIN, REFUSED, ICMP port unreachable)?',
        hint: 'Een weigering is een antwoord: het pad werkt. Stilte, zonder antwoord of melding, is iets anders.',
        cmds: [
            { label: 'Linux', text: 'dig @<server> naam +time=2 +tries=2\nsudo tcpdump -nn -i eth0 "udp port 53"' },
            { label: 'PowerShell', text: 'Resolve-DnsName naam -Server <ip> -DnsOnly' },
            { label: 'CMD', text: 'nslookup naam <server>' }
        ],
        yes: 'r_dns_nee', no: 'r_dns_stil'
    }),
    r_dns_nee: r({
        id: 'r_dns_nee', result: 'DNS antwoordt met een "nee"', layer: 'Laag 7 (DNS)',
        text: 'NXDOMAIN: de naam bestaat niet (typefout, ontbrekend record). NOERROR zonder antwoord: NODATA, het type bestaat niet. ICMP port unreachable of connection refused: er draait geen DNS-dienst op dat adres, of de client wijst naar de verkeerde server.',
        next: ['Controleer welke DNS-server de client gebruikt (komt die uit DHCP?).', 'Controleer het record in de zone.'],
        links: [{ text: 'DNS', href: '/networking/dns-basics' }, { text: 'DHCP', href: '/networking/dhcp-basics' }]
    }),
    r_dns_stil: r({
        id: 'r_dns_stil', result: 'DNS antwoordt niet: stilte', layer: 'Laag 7 (DNS)',
        text: 'De vraag gaat de deur uit en er komt niets terug. Een capture aan de kant van de server toont of de vraag aankomt. Komt hij aan, dan gooit een firewall of een weggevallen dienst hem weg (de teller van de regel loopt op). Komt hij niet aan, dan zit de fout onderweg.',
        next: ['Vang aan de kant van de server.', 'Lees de teller van de firewallregel (nft list ruleset).'],
        links: [{ text: 'DNS', href: '/networking/dns-basics' }, { text: 'Packet capture', href: '/tools/packet-capture' }]
    }),
    l4a: q({
        id: 'l4a', layer: 'Laag 4: grote pakketten',
        question: 'Werkt een kleine verbinding, maar blijft een grote overdracht hangen?',
        hint: 'Ping en het opzetten van een verbinding werken. Dit is het patroon van een MTU black hole, bijvoorbeeld achter een tunnel.',
        cmds: [
            { label: 'Linux', text: 'ping -c 1 -M do -s 1472 <bestemming>\ntracepath -n <bestemming>' },
            { label: 'PowerShell', text: 'ping -f -l 1472 <bestemming>' },
            { label: 'CMD', text: 'ping -f -l 1472 <bestemming>' }
        ],
        yes: 'r_mtu', no: 'l4b'
    }),
    r_mtu: r({
        id: 'r_mtu', result: 'Een MTU-probleem of zwart gat', layer: 'Laag 3 en 4',
        text: 'Een pad met een kleinere MTU (bijvoorbeeld een tunnel) en een ICMP-melding die onderweg wegvalt. De grote ping met DF verdwijnt zonder foutmelding, tracepath komt niet voorbij de router vóór de smalle link en de teller van een firewallregel loopt op.',
        next: ['Laat ICMP type 3 code 4 door de firewall.', 'Zet MSS-clamping aan op de tunnelrouter.', 'Verlaag de MTU van de tunnelinterface.'],
        links: [{ text: 'MTU & MSS', href: '/networking/mtu-and-mss' }, { text: 'Tunnels', href: '/networking/tunnels-basics' }]
    }),
    l4b: q({
        id: 'l4b', layer: 'Laag 4: de dienst',
        question: 'Luistert de dienst op de poort en komt de SYN aan?',
        hint: 'Een poort waar niemand luistert antwoordt met een RST. Een SYN zonder enig antwoord is een firewall.',
        cmds: [
            { label: 'Linux', text: 'ss -tlnp\nsudo tcpdump -nn -i eth0 "tcp port 443"' },
            { label: 'PowerShell', text: 'Test-NetConnection <host> -Port 443\nGet-NetTCPConnection -State Listen' },
            { label: 'CMD', text: 'netstat -ano' }
        ],
        yes: 'r_app', no: 'r_l4'
    }),
    r_l4: r({
        id: 'r_l4', result: 'De fout zit bij de dienst of een firewall', layer: 'Laag 4',
        text: 'RST op de SYN: er luistert niets op die poort. Geen enkel antwoord: een firewall gooit het weg (lees de teller). Controleer of de dienst draait en op het juiste adres luistert (niet alleen op 127.0.0.1) en welke regels er op het inkomende verkeer staan.',
        next: ['Controleer met ss -tlnp op welk adres de dienst luistert.', 'Lees de teller van de firewallregel.'],
        links: [{ text: 'Firewalls', href: '/security/firewall-basics' }, { text: 'Poorten & protocollen', href: '/networking/ports-and-protocols' }]
    }),
    r_app: r({
        id: 'r_app', result: 'Het netwerk is in orde: kijk naar de applicatie', layer: 'Laag 7',
        text: 'De lagen eronder werken. Het probleem zit in de applicatie zelf: een configuratiefout, een certificaat, een login of een overbelaste server. Een capture laat zien wat er werkelijk over de lijn gaat, en het log van de applicatie zegt de rest.',
        next: ['Lees het applicatielog.', 'Controleer certificaat en TLS-versie.', 'Vang het verkeer en kijk naar de HTTP-statuscodes of de foutmeldingen.'],
        links: [{ text: 'Packet capture', href: '/tools/packet-capture' }, { text: 'Wireshark', href: '/tools/wireshark-basics' }]
    })
}
