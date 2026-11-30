import type { Scenario } from './wizard-types'
import { f, note, op, step, table } from './sc-helpers'

// Bron: de cursus "Netwerken met Linux", module 11 (Een MTU-probleem onderzoeken) en Advanced A10 (MTU en MSS in een tunnel,
// de MSS-clamping). Adressen, MTU-waarden, tellers en doorvoer komen uit de gemeten testruns van de cursus.

const steps = [
    step(1, 'Normaal', 'Een ping van 1500 bytes past overal',
        'Vier apparaten in een rij: h1 (10.98.1.10), r1, r2 en h2 (10.98.3.10). Elke link heeft MTU 1500. ping -M do -s 1472 verbiedt knippen (DF) en stuurt 1472 bytes data. Met de 28 bytes IP- en ICMP-kop is dat een pakket van 1500 bytes op de lijn.',
        'Het antwoord komt terug. De MTU van elke link is 1500 en h1 heeft nog niets geleerd over het pad.',
        { active: ['h1'], frames: [f('AB', 1, ['ICMP echo request', 'L3 1500 bytes · DF', '10.98.1.10 → 10.98.3.10']), f('BC', 1, [], true)], ops: [op('h1_pmtu', ['10.98.3.10', '1500 (standaard)'], 'new')] }),
    step(2, 'Smalle link', 'De middelste link wordt smaller: MTU 1400',
        'Op r1-r2 gaat de MTU naar 1400, aan beide kanten. Dat speelt een tunnel of een WAN-lijn na, die ook minder pakketgrootte toelaat. h1 en h2 weten dat niet: voor hen staat alles nog op 1500.',
        'De MTU van r1-r2 is 1400. De ping van 1500 bytes past er niet meer door.',
        { active: ['r1', 'r2'], ops: [op('r1_if', ['r1-r2', '1400'], 'update'), op('r2_if', ['r2-r1', '1400'], 'update')] }),
    step(3, 'Smalle link', 'r1 kan het pakket niet doorsturen en mag het niet knippen',
        'h1 stuurt dezelfde ping van 1500 bytes met DF. r1 kan het pakket niet over de link van 1400 sturen en mag het niet knippen: dat verbiedt de DF-vlag. Hij gooit het pakket weg.',
        'Het pakket komt niet verder dan r1. De rest van de keten krijgt niets te zien.',
        { active: ['r1'], frames: [f('AB', 1, ['ICMP echo request', 'L3 1500 bytes · DF']), f('BC', 1, [], true)], notes: [note('r1', ['1500 > 1400, DF gezet', 'gooit het weg'], 'ignore')], ops: [op('r1_if', ['r1-r2', '1400'], 'lookup')] }),
    step(4, 'Smalle link', 'r1 meldt: Frag needed (mtu = 1400)',
        'r1 stuurt de afzender een ICMP-melding: destination unreachable, fragmentation needed, met de MTU die wel past. In tcpdump: ICMP 10.98.3.10 unreachable - need to frag (mtu 1400). h1 onthoudt die MTU voor tien minuten per bestemming. Dit is Path MTU Discovery.',
        'h1 weet nu dat de weg naar h2 MTU 1400 heeft. Een tweede ping weigert hij zelf: Message too long.',
        { active: ['r1'], frames: [f('AB', -1, ['ICMP type 3 code 4', 'need to frag (mtu 1400)', '10.98.1.1 → 10.98.1.10'])], ops: [op('h1_pmtu', ['10.98.3.10', '1400 (geleerd, 10 min)'], 'update')] }),
    step(5, 'Smalle link', 'Met een kleiner pakket werkt het weer',
        'De grens ligt precies op 1400: -s 1372 (1400 op de lijn) komt aan, -s 1373 geeft weer Message too long. TCP gebruikt hetzelfde mechanisme, daarom merk je van een smallere link meestal niets, zolang de melding aankomt.',
        'Het antwoord is terug. Een pakket van 1380 bytes past door de smalle link.',
        { active: ['h2'], frames: [f('AB', 1, ['ICMP echo request', 'L3 1400 bytes']), f('BC', 1, ['past door r1-r2']), f('CD', 1, ['komt aan bij h2'])], ops: [op('h1_pmtu', ['10.98.3.10', '1400 (geleerd, 10 min)'], 'lookup')] }),
    step(6, 'Zwart gat', 'Een firewall op r1 gooit de ICMP-melding weg',
        'Nu zet iemand op r1 een firewallregel die ICMP-meldingen weggooit (typisch gedrag van een te strenge firewall). Het geleerde MTU-bericht komt dan nooit aan bij h1. h1 heeft zijn geleerde waarde ondertussen laten vervallen.',
        'De regel staat. De teller van de drop-regel staat op 0.',
        { active: ['r1'], ops: [op('r1_fw', ['icmp drop', '0 pakketten'], 'new'), op('h1_pmtu', ['10.98.3.10', '1500 (standaard)'], 'update')] }),
    step(7, 'Zwart gat', 'Een kleine ping werkt, een grote verdwijnt',
        'Een kleine ping heeft 0 procent verlies. Een grote ping verdwijnt: 100 procent verlies, en dit keer geen melding Frag needed. r1 gooit het pakket weg en wil dat melden, maar zijn eigen firewall gooit de melding weg.',
        'h1 hoort niets. De teller van de regel loopt op: dat is het bewijs dat meldingen werden verstuurd.',
        { active: ['r1'], frames: [f('AB', 1, ['ICMP echo request', 'L3 1500 bytes · DF']), f('AB', -1, ['need to frag', 'door de firewall gedropt'], true)], notes: [note('r1', ['melding gedropt'], 'ignore'), note('h1', ['geen antwoord', 'geen melding'], 'hold')], ops: [op('r1_fw', ['icmp drop', '7 pakketten'], 'update')] }),
    step(8, 'Zwart gat', 'TCP komt tot stand, maar er gaat geen byte door',
        'iperf3 verbindt wel (connected to 10.98.3.10 port 5201), want het opzetten gebruikt kleine pakketten. Daarna stuurt h1 volle segmenten van 1500 bytes met DF. r1 gooit ze weg, de melding verdwijnt in de firewall, h1 herhaalt hetzelfde grote pakket en wacht. Resultaat: 0.00 bits/sec. Dit heet een MTU black hole.',
        'Herken het patroon: ping en verbinden werken, grote overdrachten blijven hangen, en tracepath komt niet voorbij de router vóór de smalle link.',
        { active: ['h1'], notes: [note('h1', ['iperf3: 0,00 bits/s', 'herhaalt hetzelfde pakket'], 'hold')] }),
    step(9, 'Herstel', 'De regel gaat weg: de melding komt weer aan',
        'Zonder de drop-regel komt de melding Frag needed weer bij h1. h1 leert de MTU 1400 en past zijn pakketten aan. In de capture: het verzoek van h1 en het antwoord van r1 met MTU 1400. De overdracht loopt weer: in de cursus 72,6 Gbit/s bij de ontvanger.',
        'Het enige verschil tussen de twee meetruns is de weggevallen melding. Meer hoefde niet te veranderen.',
        { active: ['r1'], frames: [f('AB', -1, ['need to frag (mtu 1400)', 'komt nu wel aan'])], ops: [op('r1_fw', ['icmp drop', '7 pakketten'], 'remove'), op('h1_pmtu', ['10.98.3.10', '1400 (geleerd, 10 min)'], 'update')] }),
    step(10, 'MSS-clamping', 'Alternatief: de router zet de MSS in de SYN op de juiste waarde',
        'Een andere aanpak is MSS-clamping (A10.4). h1 en h2 vragen allebei MSS 1460 (1500 min 40). Een router die de MTU van het pad kent, zet die waarde in de SYN op de MTU min 40: in de cursus 1380 voor een pad met MTU 1420. Daarna sturen h1 en h2 segmenten van hoogstens 1380 bytes data, dus pakketten van 1420 bytes.',
        'Vóór de router staat MSS 1460, erna 1380. De overdracht slaagt zonder dat een melding nodig is: de teller van de drop-regel bleef op 0.',
        { active: ['r1'], frames: [f('AB', 1, ['TCP SYN', 'MSS 1460']), f('BC', 1, ['TCP SYN', 'MSS 1380 (door r1 aangepast)'])], ops: [op('h1_pmtu', ['10.98.3.10', 'MSS 1380 (geklemd)'], 'update')] })
]

export const mtu: Scenario = {
    id: 'mtu',
    label: 'MTU, PMTUD en het zwarte gat',
    hint: '10 stappen: Frag needed, een firewall die meldingen weggooit en MSS-clamping',
    devices: [
        { id: 'h1', label: 'h1', sub: '10.98.1.10', kind: 'host', x: 90, y: 100 },
        { id: 'r1', label: 'r1', sub: '.1.1 | .2.1', kind: 'router', x: 300, y: 100 },
        { id: 'r2', label: 'r2', sub: '.2.2 | .3.1', kind: 'router', x: 590, y: 100 },
        { id: 'h2', label: 'h2', sub: '10.98.3.10', kind: 'host', x: 810, y: 100 }
    ],
    segments: { AB: ['h1', 'r1'], BC: ['r1', 'r2'], CD: ['r2', 'h2'] },
    viewBox: [900, 200],
    tables: [
        table('h1_pmtu', 'h1', 'Path MTU (route cache)', 'state', ['Bestemming', 'MTU'], []),
        table('r1_if', 'r1', 'Interfaces (MTU)', 'port', ['Interface', 'MTU'], [['r1-h1', '1500'], ['r1-r2', '1500']]),
        table('r2_if', 'r2', 'Interfaces (MTU)', 'port', ['Interface', 'MTU'], [['r2-r1', '1500'], ['r2-h2', '1500']]),
        table('r1_fw', 'r1', 'Firewall (nftables)', 'state', ['Regel', 'Teller'], [])
    ],
    steps,
    leftShare: 1.0,
    bands: [{ kinds: ['state'] }, { kinds: ['port'] }],
    weights: { state: 1.4, port: 1.2 },
    notes: [
        { tone: 'end', title: 'DF verbiedt knippen.', text: 'Een router die een te groot pakket niet kan sturen, gooit het weg en meldt de afzender: ICMP type 3 code 4 met de MTU die wel past.' },
        { tone: 'hop', title: 'Het zwarte gat is een weggevallen melding.', text: 'Ping en het opzetten van een verbinding werken, grote overdrachten niet. De oorzaak is bijna altijd een firewall die ICMP weggooit.' },
        { tone: 'nat', title: 'MSS-clamping voorkomt het.', text: 'De router zet de MSS in de SYN op de MTU min 40, zodat grote pakketten niet ontstaan.' }
    ],
    source: 'Gebaseerd op de cursus Netwerken met Linux, module 11 en Advanced A10. Gemeten op 26 november 2026.'
}
