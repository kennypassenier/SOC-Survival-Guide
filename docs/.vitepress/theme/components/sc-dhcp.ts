import type { Scenario } from './wizard-types'
import { f, note, op, step, table } from './sc-helpers'

// Bron: de cursus "Netwerken met Linux", module 12b (DHCP: een adres krijgen) en 12d (DHCP-relay).
// Alle tijden, adressen, opties en MAC-adressen komen uit de gemeten uitvoer van de cursus (26 november 2026).

const H2 = 'f6:74:48:5a:cd:9a'
const DNS1 = 'aa:ca:d1:b4:0d:85'
const NONE = ['Adres', 'geen']
const clientLease = (id: string, device: string) =>
    table(id, device, 'Wat de client weet', 'state', ['Veld', 'Waarde'], [NONE, ['Gateway', '—'], ['DNS', '—'], ['Server', '—'], ['Lease', '—']])
const CLEAR = [['Adres', 'geen'], ['Gateway', '—'], ['DNS', '—'], ['Server', '—'], ['Lease', '—']]

/* ======================================================================== */
/* DHCP: DORA, de lease, een server die wegvalt en twee servers              */
/* ======================================================================== */
const dhcpSteps = [
    // ---------- DORA ----------
    step(1, 'DORA', 'h2 komt online zonder adres',
        'h2 heeft nog niets: geen adres, geen gateway, geen DNS-server en hij weet niet wie de DHCP-server is. dns1 draait dnsmasq met de pool 10.94.0.100 tot 10.94.0.150 en een lease van twee minuten. De leasetabel van de server is leeg.',
        'Alles is leeg. Wat een client nodig heeft, moet hij aan het hele LAN vragen.',
        { active: ['h2'], notes: [note('h2', ['adres 0.0.0.0', 'nog geen server bekend'], 'hold'), note('dns1', ['dnsmasq draait', 'pool .100 tot .150', 'lease 120 s'])] }),
    step(2, 'DORA', 'Discover: h2 roept het hele LAN toe',
        'Zonder adres is het bronadres 0.0.0.0. De bestemming is het broadcastadres 255.255.255.255, UDP-poort 67 (server), met 68 als poort van de client. Op Ethernet is het ook een broadcast. De xid is een willekeurig getal waarmee de client antwoorden aan zijn vraag koppelt.',
        'De Discover is onderweg naar sw1. Nog geen enkele tabel is veranderd.',
        { active: ['h2'], frames: [f('AX', 1, ['DHCP Discover', `${H2} → ff:ff:ff:ff:ff:ff`, '0.0.0.0:68 → 255.255.255.255:67', 'xid 0x76d99ec2 · 53 = Discover', 'client-id ether, hostname h2'])] }),
    step(3, 'DORA', 'sw1 stuurt de broadcast door naar iedereen',
        'Een broadcast gaat naar alle poorten behalve die waar hij vandaan kwam. Elke host op het LAN krijgt de Discover, dus ook elke DHCP-server die er staat.',
        'dns1 heeft de vraag ontvangen. Een tweede server zou hem ook horen (zie het einde van deze animatie).',
        { active: ['sw1'], frames: [f('AX', 1, [], true), f('XD', 1, ['DHCP Discover', 'broadcast: dns1 hoort hem']) ] }),
    step(4, 'DORA', 'dns1 kiest een adres en controleert of het vrij is',
        'dnsmasq kiest 10.94.0.127 uit de pool en kijkt eerst of het adres vrij is: drie ARP-vragen (who-has 10.94.0.127 tell 10.94.0.53, een seconde uit elkaar) en een ping. Niemand antwoordt, dus het adres is vrij. Dat kost ongeveer drie seconden.',
        'De Offer komt 3,0 seconden na de Discover. De controle is gedrag van dnsmasq; het protocol zegt dat een server dit hoort te doen (RFC 2131, 3.1).',
        { active: ['dns1'], frames: [f('XD', -1, ['ARP-request (3×)', `${DNS1} → ff:ff:ff:ff:ff:ff`, 'who-has 10.94.0.127 tell 10.94.0.53'])], notes: [note('dns1', ['kiest 10.94.0.127', 'ARP en ping: geen antwoord'])] }),
    step(5, 'DORA', 'Offer: de server biedt een adres aan',
        'De server antwoordt als unicast naar het nieuwe adres en het MAC-adres van de client, omdat de client de broadcastbit niet zette. In de Offer staan het adres, de leasetijd, T1 en T2 en de opties voor masker, router en DNS.',
        'h2 heeft een aanbod, maar gebruikt het adres nog niet. De tabel van de server verandert pas als h2 het aanbod aanvaardt.',
        { active: ['dns1'], frames: [f('XD', -1, ['DHCP Offer (unicast)', '10.94.0.53:67 → 10.94.0.127:68', 'Your-IP .127 · lease 120 s', 'T1 60 · T2 105 · router en DNS .53']), f('AX', -1, ['DHCP Offer'])] }),
    step(6, 'DORA', 'Request: h2 aanvaardt het aanbod',
        'h2 vraagt het aanbod formeel aan en noemt de gekozen server in optie 54. Ook de Request is een broadcast: andere servers zien zo welk aanbod gekozen is en kunnen hun aanbod intrekken.',
        'De Request is onderweg. Pas bij het ACK wordt de lease echt.',
        { active: ['h2'], frames: [f('AX', 1, ['DHCP Request (broadcast)', '0.0.0.0:68 → 255.255.255.255:67', 'Requested-IP 10.94.0.127', '54 Server-ID 10.94.0.53']), f('XD', 1, ['DHCP Request', 'dns1 ziet: ik ben gekozen'])] }),
    step(7, 'DORA', 'ACK: de lease begint',
        'De server bevestigt met dezelfde opties plus de hostnaam. Hij zet de lease in zijn tabel: wie, welk adres, tot wanneer. De client heeft nu alles wat hij moet weten, maar zet het adres nog niet op de interface.',
        'De server kent de lease. h2 heeft de gegevens, maar het adres is nog "in controle".',
        { active: ['dns1'], frames: [f('XD', -1, ['DHCP ACK', '10.94.0.53:67 → 10.94.0.127:68', 'zelfde opties + hostname h2']), f('AX', -1, ['DHCP ACK'])],
          ops: [op('dns1_lease', ['h2', '10.94.0.127', '+120 s'], 'new'), op('h2_lease', ['Adres', '10.94.0.127 (in controle)'], 'update'), op('h2_lease', ['Gateway', '10.94.0.53'], 'update'), op('h2_lease', ['DNS', '10.94.0.53'], 'update'), op('h2_lease', ['Server', '10.94.0.53'], 'update'), op('h2_lease', ['Lease', '120 s · T1 60 · T2 105'], 'update')] }),
    step(8, 'DORA', 'h2 controleert zelf en zet het adres',
        'h2 stuurt drie ARP-probes (who-has 10.94.0.127 tell 0.0.0.0, afzender 0 volgens RFC 5227). Antwoordt niemand, dan neemt hij het adres, kondigt het aan met een ARP-announce en zet adres en routes. Bij een antwoord zou hij het adres weigeren (DHCPDECLINE).',
        'h2 heeft zijn adres 7,8 seconden na de eerste Discover. De routes zijn gemarkeerd proto dhcp.',
        { active: ['h2'], frames: [f('AX', 1, ['ARP-probe (3×)', `${H2} → ff:ff:ff:ff:ff:ff`, 'who-has 10.94.0.127 tell 0.0.0.0'])],
          ops: [op('h2_lease', ['Adres', '10.94.0.127/24'], 'update'), op('h2_route', ['10.94.0.0/24', 'h2-sw1', 'proto dhcp'], 'new'), op('h2_route', ['default', 'via 10.94.0.53', 'proto dhcp'], 'new')] }),
    // ---------- Verlengen ----------
    step(9, 'Verlengen', 'T1: de client vraagt om verlenging',
        'Op de helft van de lease (T1, hier 60 seconden na het zetten van het adres) stuurt h2 een Request als unicast naar de server die de lease gaf. Dit is protocol (RFC 2131, 4.4.5): geen broadcast, want h2 kent de server nu.',
        'Gebeurt er niets, dan volgt T2 en daarna het einde van de lease. Hier antwoordt de server gewoon.',
        { active: ['h2'], frames: [f('AX', 1, ['DHCP Request (unicast)', '10.94.0.127:68 → 10.94.0.53:67', 'verlengen (renewing)']), f('XD', 1, ['DHCP Request'])] }),
    step(10, 'Verlengen', 'ACK: de lease is ververst',
        'De server bevestigt en de lease telt opnieuw 120 seconden. Voor de gebruiker verandert er niets: adres en routes blijven staan, alleen valid_lft springt terug.',
        'De regel in de leasetabel is ververst. Zo houdt een host zijn adres zolang de server bereikbaar is.',
        { active: ['dns1'], frames: [f('XD', -1, ['DHCP ACK', '10.94.0.53:67 → 10.94.0.127:68']), f('AX', -1, ['DHCP ACK'])],
          ops: [op('dns1_lease', ['h2', '10.94.0.127', '+120 s'], 'refreshed'), op('h2_lease', ['Lease', '120 s · T1 60 · T2 105'], 'refreshed')] }),
    // ---------- Server weg ----------
    step(11, 'Server weg', 'De server verdwijnt',
        'In het lab stopt dnsmasq in dns1. De volgende drie stappen zijn gemeten met dhcpcd 10.1.0: de tijden tellen vanaf het moment dat h2 zijn adres zette, niet vanaf het ACK. De leasetabel van de server blijft ongewijzigd: hij weet niet dat h2 niets meer hoort.',
        'Een lease zonder release is voor de server gewoon een lease die afloopt.',
        { ignores: ['dns1'], notes: [note('dns1', ['dnsmasq gestopt', 'lease van h2 blijft staan'], 'ignore')] }),
    step(12, 'Server weg', 'T1 (+60,1 s): verlengen zonder antwoord',
        'h2 stuurt zijn unicast-Request naar 10.94.0.53. Er komt geen antwoord. dhcpcd herhaalt de Request na 3,6 s, 11,4 s en 27,0 s. In de capture staat elke keer 10.94.0.127:68 → 10.94.0.53:67.',
        'h2 houdt zijn adres en blijft proberen. Nog niets is veranderd in zijn tabel.',
        { active: ['h2'], frames: [f('AX', 1, ['DHCP Request (unicast)', '10.94.0.127:68 → 10.94.0.53:67', 'herhaald na 3,6 · 11,4 · 27,0 s'])], notes: [note('h2', ['geen ACK', 'adres blijft geldig'], 'hold')] }),
    step(13, 'Server weg', 'T2 (+105,0 s): herbinden met een broadcast',
        'Nog steeds niets, dus h2 vraagt iedereen: een Request als broadcast naar 255.255.255.255:67, zodat elke server kan antwoorden (rebinding). Er is er maar één, en die is weg.',
        'Zonder antwoord loopt het naar het einde van de lease.',
        { active: ['h2'], frames: [f('AX', 1, ['DHCP Request (broadcast)', '10.94.0.127:68 → 255.255.255.255:67', 'herbinden (rebinding)']), f('XD', 1, ['Request', 'niemand luistert'])], notes: [note('h2', ['T2 verstreken', 'geen server antwoordt'], 'hold')] }),
    step(14, 'Server weg', 'Einde (+120,0 s): het adres is weg',
        'De lease is om. h2 haalt adres en routes weg en begint opnieuw met Discovers vanaf 0.0.0.0. De server heeft de lease nog in zijn tabel; dnsmasq laat een verlopen lease pas vallen bij het opnieuw inlezen.',
        'h2 heeft geen adres meer: dat is wat een gebruiker als "geen netwerk" ervaart.',
        { active: ['h2'], frames: [f('AX', 1, ['DHCP Discover (opnieuw)', '0.0.0.0:68 → 255.255.255.255:67', 'na 0 · 3,9 · 11 s'])],
          ops: [...CLEAR.map(r => op('h2_lease', r, 'update')), op('h2_route', ['10.94.0.0/24', 'h2-sw1', 'proto dhcp'], 'remove'), op('h2_route', ['default', 'via 10.94.0.53', 'proto dhcp'], 'remove')] }),
    step(15, 'Server weg', 'Na 10,7 s: een adres uit 169.254.0.0/16',
        'Zonder antwoord geeft dhcpcd zichzelf een link-local adres (IPv4LL). Alleen buren met zo\'n adres zijn bereikbaar. Op een laptop is dit de melding "beperkte verbinding". In een capture zie je alleen Discovers en nooit een Offer.',
        'Zo ziet een gebruiker zonder DHCP-server eruit: een 169.254-adres, geen gateway en geen DNS.',
        { active: ['h2'], ops: [op('h2_lease', ['Adres', '169.254.232.221/16'], 'update'), op('h2_route', ['169.254.0.0/16', 'h2-sw1', 'IPv4LL'], 'new')] }),
    // ---------- Twee servers ----------
    step(16, 'Twee servers', 'dns1 start weer, en h4 wordt een tweede server',
        'Op hetzelfde LAN draait nu een tweede DHCP-server: h4 (10.94.0.54) met een eigen pool, 10.94.0.200 tot 10.94.0.250. De lease van h2 is bij het opstarten van dns1 weggevallen. In de praktijk is dit een tweede server die niemand opzettelijk neerzette: een router of een nep-DHCP-server.',
        'dns1 en h4 delen hetzelfde LAN en wijzen elk adressen uit hun eigen pool uit.',
        { active: ['dns1', 'h4'], ops: [op('dns1_lease', ['h2', '10.94.0.127', '+120 s'], 'remove')], notes: [note('h4', ['dnsmasq, pool .200 tot .250']), note('dns1', ['leasetabel leeg na herstart'])] }),
    step(17, 'Twee servers', 'Eén Discover van h1, twee servers horen hem',
        'h1 stuurt een Discover. Beide servers krijgen hem, want het is een broadcast. Er is geen regel die zegt welke server mag antwoorden.',
        'Beide servers gaan een Offer sturen.',
        { active: ['h1'], frames: [f('BX', 1, ['DHCP Discover (broadcast)', '0.0.0.0:68 → 255.255.255.255:67']), f('XD', 1, ['Discover']), f('XH', 1, ['Discover'])] }),
    step(18, 'Twee servers', 'Twee Offers op één Discover',
        'dns1 biedt 10.94.0.147 aan, h4 biedt 10.94.0.247 aan. Elke server logt zijn eigen Offer. h1 neemt de eerste Offer die aankomt (gedrag van dhcpcd); het protocol schrijft niet voor welke.',
        'Welke Offer het eerst aankomt, hangt af van toeval en van de ping-controle van dnsmasq. Gemeten niet reproduceerbaar.',
        { active: ['dns1', 'h4'], frames: [f('XD', -1, ['DHCP Offer', 'Your-IP 10.94.0.147', '54 server 10.94.0.53']), f('XH', -1, ['DHCP Offer', 'Your-IP 10.94.0.247', '54 server 10.94.0.54']), f('BX', -1, ['2 Offers'])] }),
    step(19, 'Twee servers', 'Request: h1 kiest één server met optie 54',
        'In deze ronde was de Offer van h4 het eerst. h1 stuurt een Request voor 10.94.0.247 met optie 54 = 10.94.0.54. dns1 ziet dat een andere server gekozen is en trekt zijn aanbod in.',
        'Zonder optie 54 zouden beide servers denken dat hun aanbod is aangenomen.',
        { active: ['h1'], frames: [f('BX', 1, ['DHCP Request (broadcast)', 'Requested-IP 10.94.0.247', '54 Server-ID 10.94.0.54']), f('XH', 1, ['Request: gekozen']), f('XD', 1, ['Request: niet gekozen'])] }),
    step(20, 'Twee servers', 'ACK van h4: h1 heeft zijn adres van de verkeerde server',
        'h4 bevestigt en zet de lease in zijn tabel. In vijf proefrondes gaf h4 het adres twee keer en dns1 drie keer. Een client weet niet wie de juiste server is: een nep-DHCP-server deelt zo een foute gateway of DNS-server uit.',
        'Eindstand: de lease van h1 staat bij h4. Dit is de reden dat DHCP-snooping en een inventaris van DHCP-servers bestaan.',
        { active: ['h4'], frames: [f('XH', -1, ['DHCP ACK', '10.94.0.54:67 → h1']), f('BX', -1, ['DHCP ACK'])],
          ops: [op('h4_lease', ['h1', '10.94.0.247', '+120 s'], 'new'), op('h1_lease', ['Adres', '10.94.0.247/24'], 'update'), op('h1_lease', ['Server', '10.94.0.54'], 'update'), op('h1_lease', ['Lease', '120 s'], 'update')] })
]

const dhcp: Scenario = {
    id: 'dhcp',
    label: 'DHCP: een adres krijgen',
    hint: '20 stappen: DORA, de lease, een server die wegvalt en twee servers',
    devices: [
        { id: 'h1', label: 'h1', sub: 'client', kind: 'host', x: 70, y: 150 },
        { id: 'h2', label: 'h2', sub: 'client', kind: 'host', x: 70, y: 50 },
        { id: 'sw1', label: 'sw1', sub: 'switch', kind: 'switch', x: 330, y: 100 },
        { id: 'dns1', label: 'dns1', sub: '10.94.0.53', kind: 'server', x: 620, y: 50 },
        { id: 'h4', label: 'h4', sub: '10.94.0.54', kind: 'server', x: 620, y: 150 }
    ],
    segments: { AX: ['h2', 'sw1'], BX: ['h1', 'sw1'], XD: ['sw1', 'dns1'], XH: ['sw1', 'h4'] },
    viewBox: [900, 200],
    tables: [
        clientLease('h1_lease', 'h1'),
        clientLease('h2_lease', 'h2'),
        table('dns1_lease', 'dns1', 'Leasetabel (server)', 'lease', ['Client', 'IP', 'Einde']),
        table('h4_lease', 'h4', 'Leasetabel (server)', 'lease', ['Client', 'IP', 'Einde']),
        table('h2_route', 'h2', 'Routes', 'route', ['Netwerk', 'Via', 'Herkomst'])
    ],
    steps: dhcpSteps,
    leftShare: 1,
    bands: [{ kinds: ['state'] }, { kinds: ['lease', 'route'] }],
    weights: { state: 2, lease: 1.4, route: 2 },
    notes: [
        { tone: 'end', title: 'DORA: vier berichten.', text: 'Discover en Request zijn broadcasts vanaf 0.0.0.0; Offer en ACK zijn unicasts naar het nieuwe adres. Alle vier dragen dezelfde xid.' },
        { tone: 'hop', title: 'Lease: T1, T2 en het einde.', text: 'T1 (0,5 × lease) verlengt via unicast, T2 (0,875 × lease) via broadcast, aan het einde is het adres weg. Gemeten vanaf het zetten van het adres.' },
        { tone: 'nat', title: 'Wie wint met twee servers?', text: 'Niemand bepaalt dat. De client neemt de eerste Offer en noemt zijn keuze in optie 54.' }
    ],
    source: 'Gebaseerd op de cursus Netwerken met Linux, module 12b. dnsmasq 2.91 als server, dhcpcd 10.1.0 als client; gemeten op 26 november 2026.'
}

/* ======================================================================== */
/* DHCP-relay: de server staat niet op het LAN van de client                 */
/* ======================================================================== */
const MAC1 = '72:1b:4d:c8:28:45'
const relaySteps = [
    step(1, 'Zonder relay', 'De server staat in een ander netwerk',
        'h1 hangt in het klantnet 10.94.1.0/24. De server dns1 staat in het servernet 10.94.0.0/24, achter de router r1. dnsmasq op dns1 heeft een pool in het klantnet (10.94.1.100 tot .150), met het netmasker erbij en 10.94.1.1 als router. r1 stuurt geen pakketten door (ip_forward = 0) en draait nog geen relay.',
        'Beginstand. dns1 heeft een route naar het klantnet via r1, anders zou hij nooit kunnen antwoorden.',
        { active: ['h1'], notes: [note('r1', ['ip_forward = 0', 'nog geen relay'], 'hold')] }),
    step(2, 'Zonder relay', 'h1 stuurt een Discover',
        'Een broadcast naar 255.255.255.255 is een limited broadcast: hij blijft op het eigen netwerk en een router stuurt hem niet door (RFC 1812, 5.3.5.1).',
        'r1 ontvangt de Discover op r1-sw1.',
        { active: ['h1'], frames: [f('AX', 1, ['DHCP Discover (broadcast)', `${MAC1} → ff:ff:ff:ff:ff:ff`, '0.0.0.0:68 → 255.255.255.255:67', 'xid 0x278e04a5']), f('XR', 1, ['Discover'])] }),
    step(3, 'Zonder relay', 'r1 doet er niets mee',
        'Er draait op r1 niets dat DHCP verwerkt. Op r1-dns1 vertrekt niets. h1 stuurt nog twee Discovers (na 4 en 13 seconden) en valt dan terug op een adres in 169.254.0.0/16.',
        'In de capture bij de server komt niets aan. De fout zit niet bij de server, maar bij de afwezige relay.',
        { ignores: ['r1'], frames: [f('XR', 1, [], true)], notes: [note('r1', ['geen Out op r1-dns1'], 'ignore')], ops: [op('h1_lease', ['Adres', '169.254.45.116/16'], 'update')] }),
    step(4, 'Met relay', 'Op r1 start een DHCP-relay',
        'dnsmasq op r1 draait als relay: berichten die op het interface met 10.94.1.1 binnenkomen gaan naar de server 10.94.0.53. Het eerste adres komt in het veld giaddr. De relay luistert op het klantnet (vragen) en aan de serverkant (antwoorden). Op Cisco is dit ip helper-address.',
        'h1 begint opnieuw zonder adres.',
        { active: ['r1'], ops: [op('r1_cfg', ['--dhcp-relay', '10.94.1.1 → 10.94.0.53'], 'update'), op('h1_lease', ['Adres', 'geen'], 'update')] }),
    step(5, 'Met relay', 'Discover: dezelfde broadcast als eerst',
        'h1 stuurt dezelfde broadcast. Nu luistert r1 wel.',
        'r1-sw1 ontvangt de Discover (in de capture met B voor broadcast).',
        { active: ['h1'], frames: [f('AX', 1, ['DHCP Discover (broadcast)', '0.0.0.0:68 → 255.255.255.255:67', 'xid 0x278e04a5']), f('XR', 1, ['Discover'])] }),
    step(6, 'Met relay', 'De relay maakt er een unicast van, met giaddr',
        'De relay vult giaddr met het adres van r1 in het klantnet (RFC 1542, 4.1.1) en verhoogt hops naar 1. Het pakket gaat als unicast naar de server, vanaf poort 67 van de relay.',
        'De server weet nu uit welk netwerk de vraag komt, zonder de broadcast te hebben gehoord.',
        { active: ['r1'], frames: [f('XR', 1, [], true), f('RD', 1, ['DHCP Discover (unicast)', '10.94.1.1:67 → 10.94.0.53:67', 'Gateway-IP (giaddr) 10.94.1.1', 'hops 1'])], notes: [note('r1', ['giaddr = 10.94.1.1', 'hops 0 → 1'])] }),
    step(7, 'Met relay', 'De server antwoordt aan giaddr',
        'dns1 kiest 10.94.1.118 uit de pool die bij giaddr hoort (dnsmasq controleert ook hier eerst of het adres vrij is: drie seconden). Het antwoord gaat naar giaddr, poort 67: naar de relay, niet naar de client. Daarom moet dns1 een route naar het klantnet hebben.',
        'De Offer komt 3,0 seconden na de Discover bij r1 aan.',
        { active: ['dns1'], frames: [f('RD', -1, ['DHCP Offer', '10.94.0.53:67 → 10.94.1.1:67', 'Your-IP 10.94.1.118', 'router 10.94.1.1 · mask /24'])] }),
    step(8, 'Met relay', 'De relay geeft de Offer aan de client',
        'r1 stuurt de Offer ongewijzigd door aan 10.94.1.118, poort 68, via de switch. Request en ACK volgen op dezelfde manier: Request als broadcast, relay als unicast naar de server, ACK terug via giaddr.',
        'h1 heeft het aanbod. De rest van DORA loopt via dezelfde relay.',
        { active: ['r1'], frames: [f('XR', -1, ['DHCP Offer', '10.94.1.1:67 → 10.94.1.118:68']), f('AX', -1, ['DHCP Offer'])] }),
    step(9, 'Met relay', 'Request en ACK via de relay',
        'h1 vraagt het aanbod aan (broadcast), de relay stuurt het door, dns1 bevestigt aan giaddr en de relay levert het ACK af. De lease begint.',
        'h1 heeft 10.94.1.118/24 met gateway 10.94.1.1 (r1). De server heeft de lease in zijn tabel.',
        { active: ['dns1'], frames: [f('RD', -1, ['DHCP ACK', '10.94.0.53:67 → 10.94.1.1:67']), f('XR', -1, ['DHCP ACK']), f('AX', -1, ['DHCP ACK'])],
          ops: [op('dns1_lease', ['h1', '10.94.1.118', '+120 s'], 'new'), op('h1_lease', ['Adres', '10.94.1.118/24'], 'update'), op('h1_lease', ['Gateway', '10.94.1.1'], 'update'), op('h1_lease', ['DNS', '— (--port=0)'], 'update'), op('h1_lease', ['Server', '10.94.0.53'], 'update'), op('h1_lease', ['Lease', '120 s · T1 60 · T2 105'], 'update')] }),
    step(10, 'Valkuilen', 'Valkuil 1: een range zonder netmasker',
        'dnsmasq haalt het netmasker uit de interface waarop de vraag binnenkomt. Via een relay komt de vraag binnen in een ander subnet en dan weet dnsmasq het masker niet. Zonder masker in de range gaf dnsmasq 2.91 gemeten 255.0.0.0: de klasse-A-grens van 10. h1 denkt dan dat heel 10.0.0.0/8 direct bereikbaar is, ook 10.94.0.53, en stuurt daar niets meer voor naar de gateway.',
        'Zet bij een range voor een ander subnet dus altijd het netmasker erbij. Dit is gedrag van dnsmasq, geen protocolregel.',
        { active: ['h1'], ops: [op('h1_lease', ['Adres', '10.94.1.118/8 (mask 255.0.0.0)'], 'update')] }),
    step(11, 'Valkuilen', 'Valkuil 2: geen route terug naar het klantnet',
        'Zonder route van dns1 naar 10.94.1.0/24 komt de gerelayde Discover wel aan, maar kan het antwoord niet terug naar giaddr. dnsmasq 2.91 zwijgt hier volledig, ook in zijn log: de capture toont dat de vragen aankomen, het log doet alsof er niets gebeurde. h1 valt terug op 169.254.0.0/16.',
        'Een route terug is net zo nodig als de relay zelf.',
        { ignores: ['dns1'], frames: [f('RD', 1, ['DHCP Discover (unicast)', '10.94.1.1:67 → 10.94.0.53:67', 'aangekomen, geen antwoord'])], notes: [note('dns1', ['geen DHCPDISCOVER in het log'], 'ignore')],
          ops: [op('dns1_route', ['10.94.1.0/24', 'via 10.94.0.1'], 'remove'), op('h1_lease', ['Adres', '169.254.x.x/16'], 'update')] }),
    step(12, 'T1 en T2', 'T1 (+60,0 s): de verlenging gaat niet via de relay',
        'De route van dns1 naar het klantnet is hersteld en h1 heeft weer een adres. Bij T1 stuurt de client zijn Request als unicast rechtstreeks naar de server (RFC 2131, 4.3.2): geen relay betrokken. Het pakket gaat van 10.94.1.118 naar 10.94.0.53 via de gateway als gewoon IP-verkeer. r1 moet het dus doorsturen. Hier staat forwarding uit.',
        'De verlenging komt binnen op r1-sw1, maar er volgt geen Out op r1-dns1, ook niet bij de drie herhalingen.',
        { active: ['h1'], ignores: ['r1'], frames: [f('AX', 1, ['DHCP Request (unicast)', '10.94.1.118:68 → 10.94.0.53:67']), f('XR', 1, ['Request: r1 gooit weg'])], notes: [note('r1', ['ip_forward = 0', 'vier pogingen, geen Out'], 'ignore')],
          ops: [op('dns1_route', ['10.94.1.0/24', 'via 10.94.0.1'], 'new'), op('h1_lease', ['Adres', '10.94.1.118/24'], 'update')] }),
    step(13, 'T1 en T2', 'T2 (+105,0 s): de broadcast wordt wel opgevangen',
        'Bij T2 stuurt h1 een broadcast naar 255.255.255.255:67. Die vangt de relay op en stuurt hem door. Binnen drie milliseconden heeft h1 een ACK (script REBIND) en hij houdt zijn adres.',
        'Alleen T2 werkt zonder forwarding: dat is een broadcast, en die verwerkt de relay.',
        { active: ['r1'], frames: [f('AX', 1, ['DHCP Request (broadcast)', '10.94.1.118:68 → 255.255.255.255:67']), f('RD', 1, ['Request via de relay', '10.94.1.1:67 → 10.94.0.53:67']), f('XR', 1, ['Request'])],
          ops: [op('dns1_lease', ['h1', '10.94.1.118', '+120 s'], 'refreshed'), op('h1_lease', ['Lease', '120 s · T1 60 · T2 105'], 'refreshed')] }),
    step(14, 'T1 en T2', 'Forwarding aan: de volgende T1 werkt wel',
        'Met forwarding aan op r1 gaat de volgende verlenging (56 s na het ACK van het herbinden) binnen op r1-sw1 en meteen weer naar buiten op r1-dns1, met dezelfde bron en bestemming. r1 stuurt een gewoon IP-pakket door; de relay doet niets. Het antwoord komt rechtstreeks van 10.94.0.53 naar 10.94.1.118.',
        'Een relay lost alleen het broadcast-probleem op. Voor de rest van de lease heb je ook forwarding en een route terug nodig.',
        { active: ['r1'], frames: [f('AX', 1, ['DHCP Request (unicast)', '10.94.1.118:68 → 10.94.0.53:67']), f('XR', 1, ['Request']), f('RD', 1, ['Request, ongewijzigd', 'r1 stuurt het IP-pakket door'])],
          ops: [op('r1_cfg', ['ip_forward', '1'], 'update'), op('dns1_lease', ['h1', '10.94.1.118', '+120 s'], 'refreshed'), op('h1_lease', ['Lease', '120 s · T1 60 · T2 105'], 'refreshed')] })
]

const relay: Scenario = {
    id: 'dhcp-relay',
    label: 'DHCP-relay',
    hint: '14 stappen: giaddr, twee valkuilen en T1 en T2 via een router',
    devices: [
        { id: 'h1', label: 'h1', sub: 'klantnet', kind: 'host', x: 80, y: 100 },
        { id: 'sw1', label: 'sw1', sub: 'switch', kind: 'switch', x: 290, y: 100 },
        { id: 'r1', label: 'r1', sub: 'relay', kind: 'router', x: 500, y: 100 },
        { id: 'dns1', label: 'dns1', sub: '10.94.0.53', kind: 'server', x: 720, y: 100 }
    ],
    segments: { AX: ['h1', 'sw1'], XR: ['sw1', 'r1'], RD: ['r1', 'dns1'] },
    viewBox: [900, 200],
    tables: [
        clientLease('h1_lease', 'h1'),
        table('r1_cfg', 'r1', 'Instellingen', 'state', ['Instelling', 'Waarde'], [['--dhcp-relay', 'geen'], ['ip_forward', '0']]),
        table('dns1_lease', 'dns1', 'Leasetabel (server)', 'lease', ['Client', 'IP', 'Einde']),
        table('dns1_route', 'dns1', 'Routes', 'route', ['Netwerk', 'Via'], [['10.94.0.0/24', 'dns1-r1 (DC)'], ['10.94.1.0/24', 'via 10.94.0.1']])
    ],
    steps: relaySteps,
    leftShare: 1,
    bands: [{ kinds: ['state'] }, { kinds: ['lease', 'route'] }],
    weights: { state: 2, lease: 1.6, route: 1.8 },
    notes: [
        { tone: 'end', title: 'Een broadcast verlaat het netwerk niet.', text: 'De relay maakt er een unicast van, met het adres van de router in giaddr.' },
        { tone: 'hop', title: 'Het antwoord gaat naar giaddr.', text: 'De server antwoordt aan de relay, die levert af. De server heeft dus een route naar het klantnet nodig.' },
        { tone: 'nat', title: 'T1 gaat niet via de relay.', text: 'De verlenging is een unicast naar de server en vraagt forwarding op de router. T2 is een broadcast en gaat wel via de relay.' }
    ],
    source: 'Gebaseerd op de cursus Netwerken met Linux, module 12d. Alle tijden en pakketten zijn gemeten op 26 november 2026.'
}

export const dhcpScenarios: Scenario[] = [dhcp, relay]
