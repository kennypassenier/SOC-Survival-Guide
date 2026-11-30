import type { Scenario } from './wizard-types'
import { f, note, op, step, table } from './sc-helpers'

// Bron: de cursus "Netwerken met Linux", module 7 (Een redundante gateway). VRRPv3 met FRR: groep 51, virtueel adres
// 192.168.50.1, virtueel MAC 00:00:5e:00:01:33, r1 prioriteit 150 en r2 prioriteit 100. Tijden zijn gemeten.

const VMAC = '00:00:5e:00:01:33'

const steps = [
    step(1, 'Verkiezing', 'Twee routers delen één gateway-adres',
        'h1 gebruikt als gateway 192.168.50.1. Dat adres hoort niet bij één router: het is het virtuele adres van VRRP-groep 51. r1 (192.168.50.2) heeft prioriteit 150, r2 (192.168.50.3) prioriteit 100. Het virtuele MAC-adres 00:00:5e:00:01:33 hoort bij de groep, niet bij een router.',
        'Beginstand: de routers hebben nog niets onderhandeld. h1 kent de gateway nog niet.',
        { active: ['r1', 'r2'], notes: [note('r1', ['prioriteit 150'], 'info'), note('r2', ['prioriteit 100'], 'info')] }),
    step(2, 'Verkiezing', 'De hoogste prioriteit wordt Master',
        'Beide routers sturen VRRPv3-berichten (advertisements) naar het multicastadres 224.0.0.18, elke seconde. De router met de hoogste prioriteit wordt Master: r1. r2 wordt Backup en hoort alleen mee. Alleen de Master zet het virtuele adres op zijn interface (vrrp4-2-51).',
        'r1 is Master, r2 is Backup. De Backup stuurt niets zolang de Master zich meldt.',
        { active: ['r1'], frames: [f('X1', -1, ['VRRPv3 Advertisement', '192.168.50.2 → 224.0.0.18', 'vrid 51 · prio 150 · intvl 100cs']), f('X2', 1, ['advertisement'])], ops: [op('r1_vrrp', ['Toestand', 'Master'], 'update'), op('r2_vrrp', ['Toestand', 'Backup'], 'update'), op('r1_vrrp', ['Virtueel adres', '192.168.50.1 (op r1)'], 'update')] }),
    step(3, 'Verkiezing', 'h1 vraagt het MAC-adres van 192.168.50.1',
        'h1 stuurt een ARP-request voor 192.168.50.1. Alleen de Master antwoordt, met het virtuele MAC-adres. De switch leert dat dit MAC achter de poort sw1-r1 zit. Een gewoon MAC-adres van r1 komt er niet in voor.',
        'h1 weet nu waar zijn verkeer naartoe gaat: naar het virtuele MAC, dat bij de groep hoort.',
        { active: ['h1'], frames: [f('AX', 1, ['ARP-request', 'wie heeft 192.168.50.1?']), f('X1', -1, ['ARP-reply', `192.168.50.1 is ${VMAC}`])], ops: [op('h1_arp', ['192.168.50.1', VMAC], 'new'), op('sw1_mac', [VMAC, 'sw1-r1'], 'new')] }),
    step(4, 'Verkiezing', 'De Backup telt: Master Down Interval 3600 ms',
        'r2 houdt een timer bij, de Master Down Interval: 3 maal het advertisement-interval van 1000 ms plus een stukje afhankelijk van de prioriteit, hier 3600 ms in show vrrp. Elk bericht van r1 zet de timer terug. Zolang er elke seconde een bericht komt, doet r2 niets.',
        'Normale toestand. De Backup staat klaar en luistert.',
        { active: ['r2'], frames: [f('X1', -1, ['advertisement', 'elke seconde']), f('X2', 1, ['advertisement'])], notes: [note('r2', ['timer 3600 ms', 'wordt steeds teruggezet'], 'hold')] }),
    step(5, 'Overname', 'r1 valt uit',
        'De kabel van r1 wordt eruit getrokken. De berichten van r1 stoppen. r1 kan niets meer melden, ook niet dat hij weg is: een Backup merkt een weggevallen Master alleen aan de stilte.',
        'r2 hoort niets meer. De timer loopt nu af.',
        { ignores: ['r1'], frames: [f('X1', -1, [], true)], notes: [note('r1', ['kabel eruit'], 'ignore'), note('r2', ['geen bericht meer', 'timer loopt'], 'hold')], ops: [op('r1_vrrp', ['Toestand', 'weg'], 'update')] }),
    step(6, 'Overname', 'Na 3,6 s stilte neemt r2 over',
        'De Backup telt vanaf het laatste bericht dat hij hoorde, niet vanaf het moment dat je de kabel uittrok. In de capture: tussen het laatste bericht van .2 (prioriteit 150) en het eerste van .3 (prioriteit 100) zit 3,6 seconden, precies de Master Down Interval. Daarna is r2 Master.',
        'r2 is Master. Het virtuele adres staat nu op zijn interface.',
        { active: ['r2'], frames: [f('X2', -1, ['VRRPv3 Advertisement', '192.168.50.3 → 224.0.0.18', 'vrid 51 · prio 100'])], ops: [op('r2_vrrp', ['Toestand', 'Master'], 'update'), op('r2_vrrp', ['Virtueel adres', '192.168.50.1 (op r2)'], 'update')] }),
    step(7, 'Overname', 'r2 stuurt meteen een gratuitous ARP',
        'De nieuwe Master stuurt een ARP-bericht dat niemand vroeg, met het virtuele MAC als afzender. Zo leert de switch het nieuwe pad zonder te wachten tot een host opnieuw vraagt.',
        'Zonder dit bericht zou de switch het virtuele MAC nog achter sw1-r1 zoeken, en zou het verkeer in een zwart gat verdwijnen tot de MAC-regel verloopt.',
        { active: ['r2'], frames: [f('X2', -1, ['Gratuitous ARP', `${VMAC} → iedereen`, '192.168.50.1 is ' + VMAC]), f('AX', -1, ['ARP'])] }),
    step(8, 'Overname', 'De switch leert het virtuele MAC achter sw1-r2',
        'Het MAC-adres blijft hetzelfde; wat verandert is de plek. De regel in de MAC-adrestabel van sw1 gaat van sw1-r1 naar sw1-r2.',
        'Het virtuele MAC staat nu achter r2. Verkeer naar de gateway gaat vanaf nu daarheen.',
        { active: ['sw1'], ops: [op('sw1_mac', [VMAC, 'sw1-r2'], 'update')] }),
    step(9, 'Overname', 'h1 merkt niets: dezelfde ARP-regel',
        'Het MAC-adres achter 192.168.50.1 blijft 00:00:5e:00:01:33. h1 hoeft zijn ARP-tabel dus niet te veranderen. Hij stuurt zijn volgende pakket naar hetzelfde MAC en de switch brengt het bij r2. De uitval was ongeveer 3,6 seconden.',
        'Eindstand: een redundante gateway zonder dat een client iets hoeft te doen. Dit is wat VRRP, HSRP of een CARP-adres voor je regelt.',
        { active: ['h1'], frames: [f('AX', 1, ['Pakket naar de gateway', `L2 aaaa → ${VMAC}`]), f('X2', 1, ['komt aan bij r2'])], ops: [op('h1_arp', ['192.168.50.1', VMAC], 'lookup')] })
]

export const vrrp: Scenario = {
    id: 'vrrp',
    label: 'VRRP: een redundante gateway',
    hint: '9 stappen: verkiezing, uitval van de Master en de overname na 3,6 seconden',
    devices: [
        { id: 'h1', label: 'h1', sub: 'gw .50.1', kind: 'host', x: 80, y: 100 },
        { id: 'sw1', label: 'sw1', sub: 'switch', kind: 'switch', x: 340, y: 100 },
        { id: 'r1', label: 'r1', sub: '.2 · prio 150', kind: 'router', x: 640, y: 45 },
        { id: 'r2', label: 'r2', sub: '.3 · prio 100', kind: 'router', x: 640, y: 155 }
    ],
    segments: { AX: ['h1', 'sw1'], X1: ['sw1', 'r1'], X2: ['sw1', 'r2'] },
    viewBox: [900, 200],
    tables: [
        table('h1_arp', 'h1', 'ARP-tabel', 'arp', ['IP', 'MAC']),
        table('sw1_mac', 'sw1', 'MAC-adrestabel', 'mac', ['MAC', 'Poort']),
        table('r1_vrrp', 'r1', 'VRRP-groep 51', 'state', ['Veld', 'Waarde'], [['Toestand', '—'], ['Virtueel adres', '—']]),
        table('r2_vrrp', 'r2', 'VRRP-groep 51', 'state', ['Veld', 'Waarde'], [['Toestand', '—'], ['Virtueel adres', '—']])
    ],
    steps,
    leftShare: 0.9,
    bands: [{ kinds: ['arp', 'mac'] }, { kinds: ['state'] }],
    weights: { arp: 1.5, mac: 1.6, state: 1.6 },
    notes: [
        { tone: 'end', title: 'Het MAC hoort bij de groep.', text: 'Het virtuele MAC-adres blijft hetzelfde na de overname. Alleen de plek op de switch verandert.' },
        { tone: 'hop', title: 'Stilte betekent uitval.', text: 'De Backup merkt een weggevallen Master alleen aan het uitblijven van berichten: 3 maal het interval plus een beetje, hier 3,6 seconden.' },
        { tone: 'nat', title: 'Gratuitous ARP.', text: 'De nieuwe Master meldt zichzelf aan de switch, zodat het verkeer meteen de goede kant op gaat.' }
    ],
    source: 'Gebaseerd op de cursus Netwerken met Linux, module 7. VRRPv3 met FRR 10.3; gemeten op 26 november 2026.'
}
