import type { Scenario } from './wizard-types'
import { f, note, op, step, table } from './sc-helpers'

// Bron: de cursus "Netwerken met Linux", module 12 (DNS: vraag en antwoord) en 12c (recordtypen, NXDOMAIN en NODATA).
// Adressen, ID's, tellers en uitvoer komen uit de gemeten testrun van de cursus.

const steps = [
    step(1, 'Vraag en antwoord', 'h1 wil weten welk adres bij web.lab.test hoort',
        'h1 is de client, dns1 is de DNS-server (alleen DNS, geen domain controller). dnsmasq op dns1 kent één naam, web.lab.test, en luistert alleen op 10.97.0.53, niet op 10.97.0.54. De server heeft twee adressen; de DNS-dienst zit maar op één ervan.',
        'h1 heeft nog geen vraag gesteld. De zone van dns1 bevat één A-record.',
        { active: ['h1'], notes: [note('dns1', ['dnsmasq luistert op .53', 'op .54 luistert niets'])] }),
    step(2, 'Vraag en antwoord', 'De vraag: één UDP-pakket naar poort 53',
        'Een DNS-vraag is meestal één UDP-pakket van een willekeurige poort naar poort 53 van de server. Het getal 62979 is het ID: het antwoord draagt hetzelfde nummer, zo koppelt de client antwoord en vraag. De + betekent: de client vraagt om recursie.',
        'De vraag staat open bij h1. Zonder antwoord met hetzelfde ID is er niets afgerond.',
        { active: ['h1'], frames: [f('AX', 1, ['DNS-vraag', '10.97.0.10:57818 → 10.97.0.53:53', 'ID 62979+ · A? web.lab.test.', 'EDNS: [1au]'])], ops: [op('h1_queries', ['62979', 'A? web.lab.test', 'wacht op antwoord'], 'new')] }),
    step(3, 'Vraag en antwoord', 'dns1 zoekt de naam op in zijn zone',
        'dnsmasq is de baas over lab.test (--local=/lab.test/): een naam die hij niet kent, bestaat niet. Hij vindt web.lab.test en maakt het antwoord.',
        'Het antwoord is klaar. De regel in de zone is opgezocht.',
        { active: ['dns1'], ops: [op('dns1_records', ['web.lab.test', 'A', '10.97.0.80'], 'lookup')], notes: [note('dns1', ['zone lab.test: gezaghebbend'])] }),
    step(4, 'Vraag en antwoord', 'Het antwoord: hetzelfde ID, status NOERROR',
        'Het antwoord komt als één pakket terug met hetzelfde ID 62979. De * betekent authoritative (in dig: vlag aa). 1/0/1 is: 1 antwoord, 0 records in AUTHORITY, 1 extra record. De TTL is 0: dnsmasq zegt dat je het antwoord niet mag onthouden.',
        'h1 heeft zijn antwoord: web.lab.test is 10.97.0.80. Elk antwoord heeft een status: NOERROR hier.',
        { active: ['h1'], frames: [f('AX', -1, ['DNS-antwoord', '10.97.0.53:53 → 10.97.0.10:57818', 'ID 62979* · 1/0/1', 'A 10.97.0.80 (TTL 0)'])], ops: [op('h1_queries', ['62979', 'A? web.lab.test', 'NOERROR · 10.97.0.80'], 'update')] }),
    step(5, 'Statussen', 'NXDOMAIN: de naam bestaat niet',
        'h1 vraagt nergens.lab.test. De server antwoordt wel, maar met status NXDOMAIN en zonder ANSWER SECTION. dnsmasq is hier de baas over lab.test, dus een onbekende naam bestaat niet.',
        'Het antwoord is een "nee": de naam bestaat niet. Dat is iets anders dan niet antwoorden.',
        { active: ['h1'], frames: [f('AX', 1, ['DNS-vraag', 'A? nergens.lab.test']), f('AX', -1, ['DNS-antwoord', 'status NXDOMAIN, ANSWER: 0'])], ops: [op('h1_queries', ['nergens', 'A? nergens.lab.test', 'NXDOMAIN'], 'new')] }),
    step(6, 'Statussen', 'NODATA: de naam bestaat, het type niet',
        'Er is een derde soort nee. web.lab.test heeft een A-record maar geen AAAA. Een vraag naar AAAA geeft status NOERROR met ANSWER: 0. Dat is geen eigen foutcode (RFC 2308). Een programma dat dit als NXDOMAIN leest, denkt dat de host niet bestaat terwijl alleen het adrestype ontbreekt.',
        'NXDOMAIN en NODATA hebben allebei ANSWER: 0. Alleen de status verschilt: bij NODATA is het NOERROR.',
        { active: ['h1'], frames: [f('AX', 1, ['DNS-vraag', 'AAAA? web.lab.test']), f('AX', -1, ['DNS-antwoord', 'status NOERROR, ANSWER: 0'])], ops: [op('h1_queries', ['web AAAA', 'AAAA? web.lab.test', 'NOERROR · geen antwoord (NODATA)'], 'new')] }),
    step(7, 'Verkeerde server', 'Een collega gebruikt DNS-server 10.97.0.54',
        'Een collega meldt: "Ik krijg geen antwoord op web.lab.test." Op zijn computer staat de DNS-server ingesteld op 10.97.0.54. Op dns1 draait toch DNS: maar alleen op .53.',
        'De vraag gaat naar een adres van dns1 waar de DNS-dienst niet luistert.',
        { active: ['h1'], frames: [f('AX', 1, ['DNS-vraag', '10.97.0.10:53954 → 10.97.0.54:53', 'ID 45842+ · A? web.lab.test'])], ops: [op('h1_queries', ['45842', 'A? web.lab.test @.54', 'wacht op antwoord'], 'new')] }),
    step(8, 'Verkeerde server', 'ICMP: udp port 53 unreachable',
        'Er komt wel iets terug: ICMP 10.97.0.54 udp port 53 unreachable. Het apparaat bestaat en antwoordt, maar daar draait geen DNS-dienst. dig meldt connection refused en probeert het drie keer. Een weigering wijst naar de plek waar de dienst ontbreekt of de verkeerde server is ingesteld.',
        'Weigering is iets anders dan stilte: het pad werkt, alleen de dienst niet.',
        { active: ['dns1'], frames: [f('AX', -1, ['ICMP port unreachable', '10.97.0.54 → 10.97.0.10', 'udp port 53 unreachable', 'dig: connection refused (3×)'])],
          ops: [op('dns1_ports', ['10.97.0.54', 'niets'], 'lookup'), op('h1_queries', ['45842', 'A? web.lab.test @.54', 'connection refused'], 'update')] }),
    step(9, 'Time-out', 'Iemand zet een firewallregel op dns1',
        'Op de server wordt een regel gezet die DNS-vragen weggooit: udp dport 53 drop in een nftables-tabel. De teller staat op 0. Jij weet dat nog niet; je ziet alleen het symptoom.',
        'De regel staat er, nog niets is weggegooid.',
        { active: ['dns1'], ops: [op('dns1_fw', ['udp dport 53 drop', '0 pakketten'], 'new')] }),
    step(10, 'Time-out', 'De vraag gaat weg en er komt niets terug',
        'h1 stuurt zijn vraag (ID 10497) en wacht. Na twee seconden volgt de tweede poging. Er komt geen antwoord en ook geen weigering. dig meldt timed out.',
        'Stilte: geen ICMP en geen antwoord. Zit het onderweg of bij de server?',
        { active: ['h1'], frames: [f('AX', 1, ['DNS-vraag', 'ID 10497+ · A? web.lab.test', '2e poging na 2 s'])], notes: [note('h1', ['dig: timed out', '+time=2 +tries=2'], 'hold')], ops: [op('h1_queries', ['10497', 'A? web.lab.test', 'time-out'], 'new')] }),
    step(11, 'Time-out', 'De ping werkt en de vragen komen aan',
        'De server antwoordt op ping. Een capture aan de kant van de server toont dat beide DNS-vragen aankomen op zijn kabel; er gaat geen antwoord terug. tcpdump ziet een pakket vóór de firewall het beoordeelt. Het pad is dus in orde.',
        'De vragen komen aan. De fout zit niet onderweg.',
        { active: ['dns1'], frames: [f('AX', 1, ['DNS-vraag', 'aangekomen bij dns1'])] }),
    step(12, 'Time-out', 'De teller loopt op: het probleem zit bij de server',
        'De regel udp dport 53 … drop gooit de vraag stil weg. Daarom ziet dnsmasq niets en antwoordt hij niet. De teller (4 pakketten, 324 bytes na twee proeven) bewijst dat de vragen de server bereikten. Een stille time-out wijst bijna altijd naar een firewall of een weggevallen dienst, niet naar het netwerk.',
        'Eindstand: weigering en stilte wijzen naar verschillende plekken. Eerst de status of het ontbreken ervan lezen, dan pas zoeken.',
        { active: ['dns1'], ignores: ['dns1'], ops: [op('dns1_fw', ['udp dport 53 drop', '4 pakketten · 324 bytes'], 'update')], notes: [note('dns1', ['regel gooit vragen weg', 'dnsmasq ziet niets'], 'ignore')] })
]

export const dns: Scenario = {
    id: 'dns',
    label: 'DNS: vraag, antwoord en fouten',
    hint: '12 stappen: antwoord, NXDOMAIN, NODATA, weigering en time-out',
    devices: [
        { id: 'h1', label: 'h1', sub: '10.97.0.10', kind: 'host', x: 170, y: 100 },
        { id: 'dns1', label: 'dns1', sub: '10.97.0.53', kind: 'server', x: 700, y: 100 }
    ],
    segments: { AX: ['h1', 'dns1'] },
    viewBox: [900, 200],
    tables: [
        table('h1_queries', 'h1', 'Vragen van h1', 'dns', ['ID', 'Vraag', 'Uitkomst']),
        table('dns1_records', 'dns1', 'Zone lab.test', 'dns', ['Naam', 'Type', 'Waarde'], [['web.lab.test', 'A', '10.97.0.80']]),
        table('dns1_ports', 'dns1', 'Wie luistert op poort 53', 'state', ['Adres', 'Dienst'], [['10.97.0.53', 'dnsmasq (UDP)'], ['10.97.0.54', 'niets']]),
        table('dns1_fw', 'dns1', 'Firewall (nftables)', 'state', ['Regel', 'Teller'])
    ],
    steps,
    leftShare: 1.0,
    bands: [{ kinds: ['dns'] }, { kinds: ['state'] }],
    weights: { dns: 2.4, state: 2 },
    notes: [
        { tone: 'end', title: 'Eerst de status lezen.', text: 'NOERROR met antwoord, NXDOMAIN (de naam bestaat niet), NODATA (naam bestaat, type niet), REFUSED en SERVFAIL zijn allemaal antwoorden.' },
        { tone: 'hop', title: 'Weigering of stilte.', text: 'ICMP port unreachable betekent: daar luistert niets. Helemaal niets terug betekent bijna altijd een firewall of een weggevallen dienst.' },
        { tone: 'nat', title: 'Het ID koppelt vraag en antwoord.', text: 'Zie je een vraag in een capture, zoek dan het antwoord met hetzelfde ID. Ontbreekt dat, dan heb je het begin van een storing gevonden.' }
    ],
    source: 'Gebaseerd op de cursus Netwerken met Linux, module 12 en 12c. dnsmasq 2.91 en dig 9.20; gemeten op 26 november 2026.'
}
