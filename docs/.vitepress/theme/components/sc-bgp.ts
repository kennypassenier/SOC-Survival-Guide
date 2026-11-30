import type { Scenario } from './wizard-types'
import { f, note, op, step, table } from './sc-helpers'

// Bron: de cursus "Netwerken met Linux", Advanced A4 (eerste BGP-sessie), A5 (routes uitwisselen), A6 (ring en routekeuze)
// en A11.5 (RPKI en route leaks). Adressen, AS-nummers, tijden en toestanden komen uit de gemeten testruns.
// De hijack en RPKI-stappen aan het einde zijn protocol (RFC 6811, RFC 7908) in het lab van de cursus: niet gemeten.

const steps = [
    // ---------- Sessie (A4) ----------
    step(1, 'Sessie', 'r1 probeert een TCP-verbinding naar poort 179',
        'r1 (AS 65000) en r2 (AS 65001) zijn verbonden met één kabel (10.100.12.0/30). BGP draait over TCP, poort 179. r1 begint in Idle en opent een verbinding naar r2. r2 is nog niet gestart.',
        'r1 staat in Idle en wacht op antwoord. De sessie is nog nooit op geweest (never).',
        { active: ['r1'], frames: [f('AB', 1, ['TCP SYN', '10.100.12.1:37764 → 10.100.12.2:179'])], ops: [op('r1_nb', ['10.100.12.2', 'Idle'], 'new')], notes: [note('r3', ['nog niet gestart'], 'hold')] }),
    step(2, 'Sessie', 'r2 luistert niet: RST, r1 gaat naar Active',
        'Er luistert niets op poort 179 van r2, dus r2 antwoordt met een RST. r1 gaat naar Active en wacht. FRR wacht standaard 30 seconden voor een nieuwe poging (Connect Retry Timer). In show bgp summary staat Active en in de kolom Up/Down never.',
        'In de capture zie je pakket 1 en 2: SYN en RST+ACK. De toestand Active zie je alleen in bgpd, niet in de capture.',
        { active: ['r1'], frames: [f('AB', -1, ['TCP RST+ACK', '10.100.12.2:179 → 10.100.12.1:37764', 'er luistert niemand'])], ops: [op('r1_nb', ['10.100.12.2', 'Active'], 'update')] }),
    step(3, 'Sessie', 'r2 start en opent zelf de verbinding',
        'Ruim vijf seconden later start r2. Nu opent r2 de verbinding naar r1, die wel luistert: SYN, SYN-ACK en ACK. De poort van r2 is willekeurig (51042), de poort van r1 is 179.',
        'De TCP-verbinding staat. BGP zelf is nog niet begonnen.',
        { active: ['r2'], frames: [f('AB', -1, ['TCP SYN', '10.100.12.2:51042 → 10.100.12.1:179']), f('AB', 1, [], true)], ops: [op('r2_nb', ['10.100.12.1', 'Connect'], 'new')] }),
    step(4, 'Sessie', 'OPEN en KEEPALIVE in beide richtingen',
        'Eerst een OPEN (type 1) met AS-nummer, hold time en router-ID, dan een KEEPALIVE (type 4) als bevestiging. OpenSent en OpenConfirm duren zo kort (samen minder dan een milliseconde in de capture) dat show bgp summary ze niet vangt: Connect, OpenSent en OpenConfirm zag de cursus in de uitvoer nooit.',
        'Na de KEEPALIVE staat de sessie op Established. Daarna sturen de routers om de 3 seconden een KEEPALIVE.',
        { active: ['r1', 'r2'], frames: [f('AB', 1, ['BGP OPEN (1)', 'AS 65000 · router-ID 10.255.1.1']), f('AB', -1, ['BGP OPEN (1)', 'AS 65001 · router-ID 10.255.1.2'])], ops: [op('r1_nb', ['10.100.12.2', 'Established'], 'update'), op('r2_nb', ['10.100.12.1', 'Established'], 'update')] }),
    step(5, 'Sessie', 'Established is nog geen route: (Policy)',
        'Established betekent alleen dat twee routers met elkaar praten. Of er routes overgaan, beslist de policy. FRR geeft over een eBGP-sessie zonder policy niets door en neemt niets aan (RFC 8212): zo gaat een vergeten filter niet per ongeluk het halve internet op. In show bgp summary staat (Policy) op de plaats van het aantal prefixen. r1 heeft zijn eigen 10.101.0.0/24 wel in zijn tabel; r2 ziet er niets van.',
        'De UPDATEs op de kabel zijn alleen het teken End-of-RIB (23 bytes, zonder prefix). Zonder policy gaat er geen enkele route over.',
        { active: ['r1'], frames: [f('AB', 1, ['BGP UPDATE (2)', 'End-of-RIB: geen routes'])], ops: [op('r1_bgp', ['10.101.0.0/24·lokaal', 'lokaal', '*>'], 'new'), op('r1_nb', ['10.100.12.2', 'Established (Policy)'], 'update'), op('r2_nb', ['10.100.12.1', 'Established (Policy)'], 'update')] }),
    // ---------- Routes (A5) ----------
    step(6, 'Routes', 'Met een policy gaan routes wel over',
        'Een prefix-list bepaalt wat je aanneemt en aankondigt. Nu kondigt r1 zijn netwerk aan: een UPDATE met NLRI 10.101.0.0/24 en AS_PATH 65000. Elke router die een route aan een eBGP-buur geeft, zet zijn eigen AS vooraan.',
        'r2 heeft de route van r1 geleerd. De sessie staat nu op Established met aantallen in plaats van (Policy).',
        { active: ['r1'], frames: [f('AB', 1, ['BGP UPDATE', 'NLRI 10.101.0.0/24', 'AS_PATH 65000'])], ops: [op('r2_bgp', ['10.101.0.0/24·r1', '65000', '*>'], 'new'), op('r1_nb', ['10.100.12.2', 'Established'], 'update'), op('r2_nb', ['10.100.12.1', 'Established'], 'update')] }),
    step(7, 'Routes', 'r2 kondigt zijn eigen netwerk aan',
        'r2 doet hetzelfde met 10.102.0.0/24, AS_PATH 65001. Beide kanten kennen nu elkaars netwerk. Een prefix buiten de lijst zou worden geweigerd: de policy werkt in twee richtingen.',
        'Elke router heeft nu twee routes in zijn BGP-tabel: zijn eigen en die van de buur.',
        { active: ['r2'], frames: [f('AB', -1, ['BGP UPDATE', 'NLRI 10.102.0.0/24', 'AS_PATH 65001'])], ops: [op('r2_bgp', ['10.102.0.0/24·lokaal', 'lokaal', '*>'], 'new'), op('r1_bgp', ['10.102.0.0/24·r2', '65001', '*>'], 'new')] }),
    // ---------- Ring (A6) ----------
    step(8, 'Ring', 'r3 sluit de ring: drie AS-en, drie sessies',
        'Nu start r3 (AS 65002, host 10.103.0.2). Elke router heeft twee buren: r1-r2 (10.100.12.0/30), r1-r3 (10.100.13.0/30) en r2-r3 (10.100.23.0/30). De sessies komen op dezelfde manier op als eerder: TCP, OPEN, KEEPALIVE.',
        'Alle drie de sessies staan op Established. r3 kent alleen zijn eigen netwerk.',
        { active: ['r3'], frames: [f('AC', 1, ['OPEN + KEEPALIVE', 'AS 65000 ↔ AS 65002']), f('BC', 1, ['OPEN + KEEPALIVE', 'AS 65001 ↔ AS 65002'])], ops: [op('r1_nb', ['10.100.13.2', 'Established'], 'new'), op('r2_nb', ['10.100.23.2', 'Established'], 'new'), op('r3_nb', ['10.100.13.1', 'Established'], 'new'), op('r3_nb', ['10.100.23.1', 'Established'], 'new'), op('r3_bgp', ['10.103.0.0/24·lokaal', 'lokaal', '*>'], 'new')] }),
    step(9, 'Ring', 'Elke route komt twee keer aan, met een verschillend AS_PATH',
        'r3 kondigt 10.103.0.0/24 aan bij r1 en bij r2. r2 geeft die route door aan r1 en zet zijn AS vooraan. r1 ontvangt dus twee paden naar h3: direct via r3 (AS_PATH 65002) en via r2 (65001 65002).',
        'r1 kent twee paden naar 10.103.0.0/24. Welk pad wint, beslist BGP met een vaste volgorde van regels.',
        { active: ['r1'], frames: [f('AC', -1, ['UPDATE 10.103.0.0/24', 'AS_PATH 65002']), f('AB', -1, ['UPDATE 10.103.0.0/24', 'AS_PATH 65001 65002'])], ops: [op('r1_bgp', ['10.103.0.0/24·r3', '65002', '*>'], 'new'), op('r1_bgp', ['10.103.0.0/24·r2', '65001 65002', '*'], 'new'), op('r3_bgp', ['10.101.0.0/24·r1', '65000', '*>'], 'new'), op('r3_bgp', ['10.102.0.0/24·r2', '65001', '*>'], 'new'), op('r2_bgp', ['10.103.0.0/24·r3', '65002', '*>'], 'new')] }),
    step(10, 'Ring', 'Lusbescherming: r1 weigert zijn eigen AS in het pad',
        'In een ring kan een route rondgaan: r1 kondigt 10.101.0.0/24 aan bij r3, r3 geeft hem door aan r2, en r2 weer aan r1. BGP stopt dat met het AS_PATH: een router die zijn eigen AS al in het pad ziet staan, neemt de route niet aan (RFC 4271, 9.1.2). In show bgp zie je de teller AS-PATH loop.',
        'r1 kent voor zijn eigen 10.101.0.0/24 maar één pad: lokaal. De teller AS-PATH loop stond op 4.',
        { active: ['r1'], ignores: [], frames: [f('AC', -1, ['UPDATE 10.101.0.0/24', 'AS_PATH 65002 65000', 'r1 ziet 65000: weggegooid'])], notes: [note('r1', ['AS-PATH loop', 'niet aangenomen'], 'ignore')] }),
    step(11, 'Ring', 'Het kortste AS_PATH wint',
        'Zonder aanvullende policy kiest r1 voor 10.103.0.0/24 het pad met het kortste AS_PATH: 65002 via r3, best (AS Path). Het alternatief via r2 (65001 65002) staat er ook, zonder best. In de RIB en de kernel staat alleen het gekozen pad. De traceroute gaat direct: h1, r1, r3, h3.',
        'r1 stuurt verkeer naar h3 via r3. Het tweede pad ligt klaar.',
        { active: ['r1'], ops: [op('r1_bgp', ['10.103.0.0/24·r3', '65002', '*>'], 'lookup')] }),
    // ---------- Failover ----------
    step(12, 'Failover', 'De kabel r1-r3 valt weg: na 67 ms een nieuwe route',
        'FRR breekt een eBGP-sessie direct af als de interface naar de buur wegvalt, en kiest dan het pad dat al klaarstond. Het pad via r2 hoefde niet eerst geleerd te worden. De kernel vervangt de route in één keer (geen Deleted), 67 ms na de breuk. Valt de verbinding weg zonder dat de interface uitgaat, dan duurt dit veel langer: dan telt de hold time.',
        'r1 kent nog één pad naar h3: 65001 65002, nu best (First path received). De sessie met r3 staat op Active.',
        { ignores: ['r3'], frames: [f('AC', 1, [], true)], notes: [note('r1', ['kabel naar r3 weg', 'sessie: Active'], 'ignore')], ops: [op('r1_nb', ['10.100.13.2', 'Active'], 'update'), op('r1_bgp', ['10.103.0.0/24·r3', '65002', '*>'], 'remove'), op('r1_bgp', ['10.103.0.0/24·r2', '65001 65002', '*>'], 'update')] }),
    step(13, 'Failover', 'Na het herstel kiest r1 weer het directe pad',
        'Vijf seconden na het herstel is de sessie weer op en zijn er weer twee paden. Het directe pad wint opnieuw op AS_PATH. In de kernel komt eerst de kabelroute 10.100.13.0/30 terug, en 1,23 s na het herstel de route naar h3 via r3.',
        'Terug in de beginstand: twee paden, het kortste gekozen.',
        { active: ['r1'], frames: [f('AC', -1, ['UPDATE 10.103.0.0/24', 'AS_PATH 65002'])], ops: [op('r1_nb', ['10.100.13.2', 'Established'], 'update'), op('r1_bgp', ['10.103.0.0/24·r3', '65002', '*>'], 'new'), op('r1_bgp', ['10.103.0.0/24·r2', '65001 65002', '*'], 'update')] }),
    // ---------- Local-pref ----------
    step(14, 'Beleid', 'local-preference 200 voor wat van r2 komt',
        'Op r1 geeft een route-map de routes van r2 local-preference 200. De standaard is 100: hoe hoger, hoe liever. In de keuzevolgorde van BGP komt local-preference vóór de lengte van het AS_PATH. r1 kiest nu het langere pad via r2, met localpref 200 en best (Local Pref). Het directe pad blijft staan zonder best. De traceroute heeft een hop meer.',
        'Beleid wint van de kortste weg. Local-preference geldt alleen binnen het eigen AS: r1 geeft het niet mee aan een eBGP-buur.',
        { active: ['r1'], ops: [op('r1_bgp', ['10.103.0.0/24·r2', '65001 65002 · LP 200', '*>'], 'update'), op('r1_bgp', ['10.103.0.0/24·r3', '65002', '*'], 'update')] }),
    // ---------- Hijack en RPKI ----------
    step(15, 'Hijack en RPKI', 'Een hijack: AS 65002 kondigt 10.101.0.0/25 aan',
        'Een voorbeeld op protocolniveau (niet gemeten in de cursus). AS 65002 kondigt een specifieker prefix aan van 10.101.0.0/24, het netwerk van r1: 10.101.0.0/25. BGP kiest bij het doorsturen de meest specifieke route, dus verkeer voor de eerste helft van h1\'s netwerk gaat nu naar r3, ook al staat het hele /24 nog in de tabel.',
        'r1 staat al in zijn eigen tabel, maar zijn buren sturen verkeer weg. De origin (AS 65002) klopt niet voor dit prefix.',
        { active: ['r3'], frames: [f('AC', -1, ['UPDATE 10.101.0.0/25', 'AS_PATH 65002', 'oorsprong: 65002']), f('BC', -1, ['UPDATE 10.101.0.0/25'])], ops: [op('r2_bgp', ['10.101.0.0/25·r3', '65002', '*>'], 'new'), op('r3_bgp', ['10.101.0.0/25·lokaal', 'lokaal', '*>'], 'new')] }),
    step(16, 'Hijack en RPKI', 'RPKI origin validation: Invalid, de route valt weg',
        'De houder van 10.101.0.0/24 heeft een ROA laten maken: alleen AS 65000 mag dit prefix aankondigen, tot maximaal /24 (RFC 6480). Een router met origin validation (RFC 6811) toetst elke route: Valid (een ROA past), Invalid (er is een ROA, maar die past niet) of NotFound. Het /25 van AS 65002 is Invalid en wordt niet aangenomen. Een route leak, waar de origin klopt maar de route verder gaat dan afgesproken (RFC 7908), vangt RPKI niet: daarvoor heb je filters nodig.',
        'Eindstand: de hijack is afgeslagen. Zonder RPKI hangt het af van prefixfilters bij elke buur.',
        { active: ['r2'], ignores: ['r3'], ops: [op('r2_bgp', ['10.101.0.0/25·r3', '65002', '*>'], 'remove'), op('r3_bgp', ['10.101.0.0/25·lokaal', 'lokaal', '*>'], 'remove')], notes: [note('r2', ['ROA: AS 65000, max /24', '/25 van 65002: Invalid'], 'info'), note('r3', ['aankondiging geweigerd'], 'ignore')] })
]

const nb = (id: string, device: string) => table(id, device, 'Buren', 'state', ['Buur', 'Toestand'])
const rib = (id: string, device: string) => table(id, device, 'BGP-tabel', 'rib', ['Prefix·via', 'AS_PATH', 'Keuze'])

export const bgp: Scenario = {
    id: 'bgp',
    label: 'BGP: sessie, routekeuze en hijack',
    hint: '16 stappen: sessie, routes, ring, failover, beleid en RPKI',
    devices: [
        { id: 'r1', label: 'r1', sub: 'AS 65000', kind: 'router', x: 150, y: 100 },
        { id: 'r2', label: 'r2', sub: 'AS 65001', kind: 'router', x: 560, y: 40 },
        { id: 'r3', label: 'r3', sub: 'AS 65002', kind: 'router', x: 560, y: 160 }
    ],
    segments: { AB: ['r1', 'r2'], AC: ['r1', 'r3'], BC: ['r2', 'r3'] },
    viewBox: [900, 200],
    tables: [nb('r1_nb', 'r1'), nb('r2_nb', 'r2'), nb('r3_nb', 'r3'), rib('r1_bgp', 'r1'), rib('r2_bgp', 'r2'), rib('r3_bgp', 'r3')],
    steps,
    leftShare: 1.0,
    bands: [{ kinds: ['state'] }, { kinds: ['rib'] }],
    weights: { state: 1, rib: 1.3 },
    notes: [
        { tone: 'end', title: 'Established is geen route.', text: 'Zonder policy gaat er over een eBGP-sessie niets heen. De toestand (Policy) laat dat zien.' },
        { tone: 'hop', title: 'Keuzevolgorde.', text: 'Local-preference (hoger wint) komt vóór het kortste AS_PATH. Elke router zet zijn eigen AS vooraan, en een router die zijn eigen AS al in het pad ziet, neemt de route niet aan.' },
        { tone: 'nat', title: 'RPKI beoordeelt de origin.', text: 'Valid, Invalid of NotFound. Een route leak met een kloppende origin ziet RPKI niet.' }
    ],
    source: 'Gebaseerd op de cursus Netwerken met Linux, Advanced A4 tot A6 en A11. FRR 10.3; gemeten op 26 november 2026. Stap 15 en 16 zijn protocol (RFC 6811, 7908), niet gemeten.'
}
