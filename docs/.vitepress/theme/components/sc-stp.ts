import type { Scenario } from './wizard-types'
import { f, note, op, step, table } from './sc-helpers'

// Bron: de cursus "Netwerken met Linux", module 3 (Loops en spanning tree). Drie switches in een driehoek, h1 aan sw1
// en h2 aan sw3. De Linux-bridge draait klassieke STP (802.1D): twee keer 15 s forward delay. Tijden zijn gemeten.

const port = (id: string, device: string, rows: string[][]) => table(id, device, 'Poortstatus', 'port', ['Poort', 'Toestand'], rows)
const br = (id: string, device: string) => table(id, device, 'Bridge', 'state', ['Instelling', 'Waarde'], [['Prioriteit', '32768'], ['Rol', 'geen (STP uit)']])

const PORTS: Record<string, string[]> = {
    sw1: ['sw1-sw2', 'sw1-sw3', 'sw1-h1'],
    sw2: ['sw2-sw1', 'sw2-sw3'],
    sw3: ['sw3-sw2', 'sw3-sw1', 'sw3-h2']
}
/** Alle poorten van alle switches naar dezelfde toestand. */
const setAll = (state: string) => Object.entries(PORTS).flatMap(([sw, list]) => list.map(p => op(`${sw}_ports`, [p, state], 'update')))

const steps = [
    step(1, 'Lus zonder STP', 'Drie switches in een driehoek, de lus is dicht',
        'sw1, sw2 en sw3 staan in een driehoek: sw3-sw1 sluit de lus. h1 hangt aan sw1, h2 aan sw3. Spanning tree staat nog uit, want een Linux-bridge begint zonder. Alle poorten sturen verkeer door.',
        'Alle poorten forwarden. Er is een lus, en niets stopt een frame dat blijft rondgaan.',
        { active: ['sw1', 'sw2', 'sw3'] }),
    step(2, 'Lus zonder STP', 'h1 stuurt een ARP-broadcast',
        'h1 wil h2 pingen en stuurt een ARP-request. Een broadcast gaat naar alle poorten behalve die waar hij vandaan kwam. sw1 stuurt hem naar sw2 en naar sw3.',
        'De broadcast zit nu in beide richtingen van de driehoek.',
        { active: ['h1'], frames: [f('H1', 1, ['ARP-request (broadcast)', 'wie heeft h2?']), f('S12', 1, ['kopie naar sw2']), f('S13', -1, ['kopie naar sw3'])] }),
    step(3, 'Lus zonder STP', 'De broadcast draait rond: een broadcast storm',
        'Elke switch stuurt het frame door aan zijn andere buren, en het komt weer bij de eerste terug. Niemand haalt het eruit: een Ethernet-frame heeft geen TTL. De teller van één poort loopt in een seconde op met honderdduizenden frames, door één ARP-vraag. De ping mislukt (100 procent verlies).',
        'De switches zijn bezig met het rondsturen van hetzelfde frame. Echt verkeer komt er niet meer doorheen.',
        { active: ['sw1', 'sw2', 'sw3'], frames: [f('S12', 1, ['zelfde frame']), f('S23', 1, ['zelfde frame']), f('S13', 1, ['zelfde frame'])], notes: [note('sw2', ['honderdduizenden frames per seconde'], 'ignore')] }),
    step(4, 'Root kiezen', 'STP aan: sw1 krijgt de laagste prioriteit',
        'Op alle drie de switches gaat spanning tree aan. sw1 krijgt bridge-prioriteit 4096; de standaard is 32768. De bridge met het laagste getal wordt de root. Zonder eigen prioriteiten kiest STP de root op het laagste MAC-adres, dus willekeurig.',
        'sw1 is de root. sw2 en sw3 rekenen hun afstand tot sw1 uit.',
        { active: ['sw1'], ops: [op('sw1_br', ['Prioriteit', '4096'], 'update'), op('sw1_br', ['Rol', 'root'], 'update'), op('sw2_br', ['Rol', 'niet-root'], 'update'), op('sw3_br', ['Rol', 'niet-root'], 'update')] }),
    step(5, 'Poortstatus', 'Nieuwe poorten doorlopen eerst listening',
        'Een poort die erbij komt, staat eerst 15 seconden in listening (nog geen verkeer en geen leren), omdat de Linux-bridge klassiek STP (802.1D) draait en geen RSTP. Echte switches gebruiken meestal RSTP en convergeren sneller.',
        'Alle poorten zijn nu listening. In deze fase werkt een ping nog niet.',
        { active: ['sw1', 'sw2', 'sw3'], ops: setAll('listening') }),
    step(6, 'Poortstatus', 'Na 15 s: learning',
        'Daarna 15 seconden in learning: de poort leert MAC-adressen maar stuurt nog niets door. Na 15 s stond sw3-sw1 in de test op learning en na 31 s op forwarding. Na precies 30 s staan de poorten naar h1 en h2 vaak nog op learning en mislukt de ping nog.',
        'De MAC-tabellen worden gevuld. Wat nog niet mag: frames doorsturen.',
        { active: ['sw1', 'sw2', 'sw3'], ops: setAll('learning') }),
    step(7, 'Poortstatus', 'Na ± 31 s: forwarding, en één poort blokkeert',
        'Spanning tree snijdt de lus door op één plek. Op de verbinding sw2-sw3 wint sw2 omdat die een lagere bridge-prioriteit heeft; sw3 geeft zijn kant op. De poort sw3-sw2 staat op blocking, alle andere op forwarding.',
        'De lus is weg: de driehoek is een boom met sw1 als wortel. bridge link toont state blocking voor sw3-sw2.',
        { active: ['sw3'], ops: [op('sw1_ports', ['sw1-sw2', 'forwarding'], 'update'), op('sw1_ports', ['sw1-sw3', 'forwarding'], 'update'), op('sw1_ports', ['sw1-h1', 'forwarding'], 'update'), op('sw2_ports', ['sw2-sw1', 'forwarding'], 'update'), op('sw2_ports', ['sw2-sw3', 'forwarding'], 'update'), op('sw3_ports', ['sw3-sw2', 'blocking'], 'update'), op('sw3_ports', ['sw3-sw1', 'forwarding'], 'update'), op('sw3_ports', ['sw3-h2', 'forwarding'], 'update'), op('sw2_br', ['Rol', 'niet-root'], 'refreshed')], notes: [note('sw3', ['sw3-sw2: blocking', 'geeft zijn kant op'], 'ignore')] }),
    step(8, 'Poortstatus', 'De ping werkt over sw1',
        'De ping van h1 naar h2 gaat via sw1 en sw3. Het verkeer komt niet langs sw2: de teller van die poort steeg tijdens de ping maar met twee frames (de ARP-vraag en een BPDU). De storm is weg.',
        'Eén pad, geen lus, geen storm. De geblokkeerde poort ligt als reserve klaar.',
        { active: ['h1'], frames: [f('H1', 1, ['ICMP echo request', 'h1 → h2']), f('S13', -1, ['via sw1 en sw3']), f('H2', -1, ['naar h2'])] }),
    step(9, 'Kabel breekt', 'De kabel sw3-sw1 breekt',
        'De kabel tussen sw1 en sw3 valt uit. sw3-sw1 staat op disabled met NO-CARRIER. De poort sw3-sw2, die tot nu toe blokkeerde, moet nu het verkeer overnemen, maar hij moet eerst opnieuw listening en learning doorlopen. De pings mislukken direct na de breuk (100 procent verlies).',
        'Het enige pad is weg. De reserve is nog niet beschikbaar: dat duurt ongeveer 30 seconden.',
        { ignores: ['sw3'], frames: [f('S13', -1, [], true)], notes: [note('sw3', ['sw3-sw1: NO-CARRIER', 'sw3-sw2: moet opnieuw beginnen'], 'ignore')], ops: [op('sw3_ports', ['sw3-sw1', 'disabled (NO-CARRIER)'], 'update'), op('sw3_ports', ['sw3-sw2', 'listening'], 'update')] }),
    step(10, 'Kabel breekt', 'sw3-sw2 doorloopt learning',
        'Na 15 seconden listening volgt learning. De convergentietijd van klassiek STP in de meting: ongeveer 30 seconden (32 s). De ping werkt nog niet.',
        'De uitval duurt zolang de reserve zijn twee fasen doorloopt. RSTP is hier veel sneller.',
        { active: ['sw3'], ops: [op('sw3_ports', ['sw3-sw2', 'learning'], 'update')] }),
    step(11, 'Kabel breekt', 'De ping werkt weer na ongeveer 32 s',
        'sw3-sw2 staat op forwarding en het verkeer loopt nu over sw2: h1, sw1, sw2, sw3, h2. De gebroken kabel blijft op disabled staan. Dit is de prijs van klassiek STP: automatisch herstel, maar niet meteen.',
        'Eindstand: het netwerk herstelde zichzelf zonder lus. Een half minuut uitval is wat je in een capture of in een melding van gebruikers terugziet.',
        { active: ['sw2'], frames: [f('H1', 1, ['ICMP echo request']), f('S12', 1, ['via sw2']), f('S23', 1, ['naar sw3']), f('H2', -1, ['naar h2'])], ops: [op('sw3_ports', ['sw3-sw2', 'forwarding'], 'update')] })
]

export const stp: Scenario = {
    id: 'stp',
    label: 'Loops en spanning tree',
    hint: '11 stappen: broadcast storm, root kiezen, poortstatussen en een kabel die breekt',
    devices: [
        { id: 'h1', label: 'h1', sub: 'client', kind: 'host', x: 70, y: 45 },
        { id: 'sw1', label: 'sw1', sub: 'root (4096)', kind: 'switch', x: 300, y: 45 },
        { id: 'sw2', label: 'sw2', sub: 'switch', kind: 'switch', x: 640, y: 100 },
        { id: 'sw3', label: 'sw3', sub: 'switch', kind: 'switch', x: 300, y: 155 },
        { id: 'h2', label: 'h2', sub: 'client', kind: 'host', x: 70, y: 155 }
    ],
    segments: { H1: ['h1', 'sw1'], H2: ['h2', 'sw3'], S12: ['sw1', 'sw2'], S23: ['sw2', 'sw3'], S13: ['sw3', 'sw1'] },
    viewBox: [900, 200],
    tables: [
        br('sw1_br', 'sw1'), br('sw2_br', 'sw2'), br('sw3_br', 'sw3'),
        port('sw1_ports', 'sw1', [['sw1-sw2', 'forwarding'], ['sw1-sw3', 'forwarding'], ['sw1-h1', 'forwarding']]),
        port('sw2_ports', 'sw2', [['sw2-sw1', 'forwarding'], ['sw2-sw3', 'forwarding']]),
        port('sw3_ports', 'sw3', [['sw3-sw2', 'forwarding'], ['sw3-sw1', 'forwarding'], ['sw3-h2', 'forwarding']])
    ],
    steps,
    leftShare: 1.0,
    bands: [{ kinds: ['state'] }, { kinds: ['port'] }],
    weights: { state: 1, port: 1.1 },
    notes: [
        { tone: 'end', title: 'Een Ethernet-frame heeft geen TTL.', text: 'In een lus blijft een broadcast eindeloos rondgaan: een storm van honderdduizenden frames per seconde.' },
        { tone: 'hop', title: 'STP snijdt de lus door op één plek.', text: 'De laagste prioriteit wordt root. Eén poort gaat op blocking en ligt als reserve klaar.' },
        { tone: 'nat', title: 'Klassiek STP is traag.', text: 'Een nieuwe poort doorloopt listening en learning, elk 15 seconden. RSTP op echte switches doet het sneller.' }
    ],
    source: 'Gebaseerd op de cursus Netwerken met Linux, module 3. Gemeten op 26 november 2026.'
}
