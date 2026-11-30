import type { Scenario } from './wizard-types'
import { f, note, op, step, table } from './sc-helpers'

// Eigen uitwerking voor de kennisbank. De ARP- en MAC-tabellen en de korte MAC-namen (aaaa, ee01) komen uit de cursus
// "Netwerken met Linux" (module 1 en stap 1b). De aanvallen zelf staan nog niet in de cursus (S2 is gepland).

const steps = [
    step(1, 'Normaal', 'ARP vertrouwt iedereen',
        'In het netwerk van de cursus praat h1 (.11, aaaa) met de gateway r1 (.1, ee01) via sw1. Naast h1 hangt h2 (.12, bbbb) en op dezelfde switch hangt h3 (.13, cccc). ARP heeft geen authenticatie: wie een antwoord stuurt, wordt geloofd. Alle tabellen zijn nog leeg.',
        'Beginstand: niemand heeft iets geleerd. De volgende twee stappen zijn gewoon ARP.',
        { active: ['h1'], notes: [note('h3', ['dit is de aanvaller', 'cccc, .13'], 'ignore')] }),
    step(2, 'Normaal', 'h1 vraagt wie 10.10.0.1 is',
        'h1 wil naar buiten en stuurt een ARP-request als broadcast. sw1 leert poort sw1-h1 en stuurt de broadcast naar alle andere poorten. Ook h3 hoort hem.',
        'sw1 kent nu één regel. Een broadcast bereikt iedereen op het LAN, ook wie er niets mee te maken heeft.',
        { active: ['sw1'], frames: [f('AX', 1, ['ARP-request', 'aaaa → iedereen', 'wie heeft 10.10.0.1?']), f('XR', 1, ['request']), f('XC', 1, ['request']), f('BX', 1, ['request'])], ops: [op('sw1_mac', ['sw1-h1', 'aaaa'], 'new')] }),
    step(3, 'Normaal', 'r1 antwoordt gericht en alle tabellen kloppen',
        'r1 leert uit de vraag wie h1 is en antwoordt met een unicast ARP-reply. sw1 leert poort sw1-r1 en stuurt de reply alleen naar h1. h1 zet 10.10.0.1 met ee01 in zijn ARP-tabel.',
        'Zo hoort het: h1 stuurt zijn verkeer naar ee01, de echte gateway.',
        { active: ['r1'], frames: [f('XR', -1, ['ARP-reply', 'ee01 → aaaa', '10.10.0.1 is ee01']), f('AX', -1, ['reply'])], ops: [op('sw1_mac', ['sw1-r1', 'ee01'], 'new'), op('h1_arp', ['10.10.0.1', 'ee01'], 'new'), op('r1_arp', ['10.10.0.11', 'aaaa'], 'new')] }),
    step(4, 'ARP-spoofing', 'h3 liegt tegen h1: "10.10.0.1 is cccc"',
        'h3 stuurt h1 een ARP-reply die niemand vroeg (gratuitous ARP): 10.10.0.1 is cccc. h1 controleert niets en overschrijft zijn regel. Het is hetzelfde pakket als een eerlijk antwoord, alleen met een ander MAC-adres. De aanvaller herhaalt het om de paar seconden, zodat de echte vermelding niet terugkomt.',
        'De ARP-tabel van h1 is vergiftigd: de gateway heet nu cccc. sw1 leert intussen ook poort sw1-h3.',
        { active: ['h3'], frames: [f('XC', 1, ['ARP-reply (ongevraagd)', 'cccc → aaaa', '10.10.0.1 is cccc']), f('AX', -1, ['reply'])], ops: [op('sw1_mac', ['sw1-h3', 'cccc'], 'new'), op('h1_arp', ['10.10.0.1', 'cccc'], 'update')] }),
    step(5, 'ARP-spoofing', 'En tegen r1: "10.10.0.11 is cccc"',
        'Ook r1 krijgt een vervalst antwoord: 10.10.0.11 is cccc. Nu geloven beide kanten dat h3 de ander is. De aanvaller zit in het midden van het gesprek (man-in-the-middle).',
        'Beide tabellen wijzen naar cccc. Er is geen foutmelding en geen waarschuwing.',
        { active: ['h3'], frames: [f('XC', 1, ['ARP-reply (ongevraagd)', 'cccc → ee01', '10.10.0.11 is cccc']), f('XR', 1, ['reply'])], ops: [op('r1_arp', ['10.10.0.11', 'cccc'], 'update')] }),
    step(6, 'ARP-spoofing', 'h3 zet doorsturen aan, zodat niemand iets merkt',
        'Als h3 het verkeer zou weggooien, merkt de gebruiker dat meteen: het netwerk lijkt stuk. Met ip_forward = 1 stuurt h3 alles door naar de echte bestemming. Voor h1 en r1 werkt alles gewoon, en h3 leest mee.',
        'De aanval is onzichtbaar voor de gebruiker. Alleen de MAC-adressen in de ARP-tabellen verraden hem.',
        { active: ['h3'], notes: [note('h3', ['ip_forward = 1', 'leest alles mee'], 'info')], ops: [op('h3_cfg', ['ip_forward', '1'], 'update')] }),
    step(7, 'ARP-spoofing', 'Het verkeer van h1 gaat nu via h3',
        'h1 stuurt een pakket naar buiten. Hij zoekt de gateway op in zijn ARP-tabel en vindt cccc: het L2-doeladres is dus cccc, terwijl het L3-doeladres gewoon het internet blijft. sw1 kijkt alleen naar het MAC-adres en stuurt het frame naar poort sw1-h3.',
        'De IP-header klopt, het L2-adres is vervalst. sw1 doet niets verkeerds: hij volgt zijn MAC-tabel.',
        { active: ['sw1'], frames: [f('AX', 1, ['Pakket van h1', 'L2 aaaa → cccc', 'L3 .11 → internet']), f('XC', -1, ['naar poort sw1-h3'])], ops: [op('h1_arp', ['10.10.0.1', 'cccc'], 'lookup'), op('sw1_mac', ['sw1-h3', 'cccc'], 'lookup')] }),
    step(8, 'ARP-spoofing', 'h3 stuurt het door naar de echte gateway',
        'h3 pakt het frame uit, leest of wijzigt het en maakt een nieuw frame met L2 cccc → ee01. Voor r1 lijkt het gewoon verkeer van h1, want h3 geeft zich ook bij r1 uit als h1. Zonder versleuteling (HTTP, Telnet, FTP) staan wachtwoorden en inhoud open in de capture.',
        'Dit is de man-in-the-middle: beide kanten werken, de aanvaller ziet alles. TLS-verkeer blijft onleesbaar, maar de aanvaller ziet nog wel wie met wie praat.',
        { active: ['h3'], frames: [f('XC', 1, ['Doorgestuurd door h3', 'L2 cccc → ee01', 'L3 .11 → internet']), f('XR', 1, ['naar r1'])], ops: [op('r1_arp', ['10.10.0.11', 'cccc'], 'lookup')] }),
    step(9, 'Detectie', 'Eén MAC-adres voor twee IP-adressen',
        'Een SOC-analist ziet het in de ARP-tabel: 10.10.0.1 en 10.10.0.13 hebben allebei MAC cccc. Een tweede signaal is het aantal ARP-replies: een host die om de paar seconden ongevraagde replies stuurt, is verdacht. In de capture zie je ARP-replies zonder voorafgaande ARP-request (display filter: arp.opcode == 2).',
        'Het patroon is eenvoudig: een gateway die ineens een ander MAC-adres krijgt, of één MAC met meerdere IP-adressen.',
        { active: ['h1'], ops: [op('h1_arp', ['10.10.0.13', 'cccc'], 'new')], notes: [note('h1', ['.1 en .13: beide cccc'], 'hold')] }),
    step(10, 'Detectie', 'Verdediging: de switch controleert ARP',
        'Dynamic ARP Inspection (Cisco; op Linux met nftables in de bridge) vergelijkt elk ARP-antwoord met een betrouwbare koppeling van IP en MAC en laat vervalsingen vallen. Een alternatief voor kritieke hosts is een statische ARP-regel voor de gateway. Port security beperkt daarnaast het aantal MAC-adressen per poort.',
        'De vervalsing komt niet meer door. h1 herstelt zijn regel: .1 is weer ee01 en .13 is weg.',
        { active: ['sw1'], ignores: ['h3'], frames: [f('XC', 1, ['ARP-reply (ongevraagd)', 'valt weg door inspectie'])], ops: [op('h1_arp', ['10.10.0.1', 'ee01'], 'update'), op('h1_arp', ['10.10.0.13', 'cccc'], 'remove'), op('r1_arp', ['10.10.0.11', 'aaaa'], 'update')], notes: [note('sw1', ['ARP-inspectie aan'], 'info')] }),
    step(11, 'MAC-flooding', 'h3 overspoelt de switch met verzonnen bron-MAC-adressen',
        'Een tweede aanval op dezelfde tabel, nu die van de switch. h3 stuurt duizenden frames per seconde, elk met een andere verzonnen bron-MAC. sw1 leert er elk van en zet ze allemaal in zijn MAC-adrestabel. De tabel heeft maar een beperkte omvang.',
        'De MAC-adrestabel van sw1 loopt vol met regels op poort sw1-h3.',
        { active: ['h3'], frames: [f('XC', 1, ['Frames met willekeurig bron-MAC', 'duizenden per seconde'])], ops: [op('sw1_mac', ['sw1-h3', 'cccc'], 'new'), op('sw1_mac', ['sw1-h3 (2)', 'verzonnen 0001'], 'new'), op('sw1_mac', ['sw1-h3 (3)', 'verzonnen 0002'], 'new')] }),
    step(12, 'MAC-flooding', 'De tabel is vol: de echte regels vallen weg',
        'Als de tabel vol is, verdringt een nieuwe regel een oude, of de switch leert niets meer. De regels van h1 en r1 verdwijnen of worden niet ververst. sw1 kent aaaa en ee01 niet meer.',
        'De tabel van sw1 is gevuld met nepregels. De echte regels zijn weg.',
        { active: ['sw1'], ops: [op('sw1_mac', ['sw1-h1', 'aaaa'], 'remove'), op('sw1_mac', ['sw1-r1', 'ee01'], 'remove')] }),
    step(13, 'MAC-flooding', 'Een onbekende bestemming wordt overal heen gestuurd',
        'Een frame voor een MAC die niet in de tabel staat, behandelt de switch als een broadcast: hij stuurt het naar alle poorten (flooding). Nu ziet h3, en ook h2, het verkeer van h1 naar r1. De switch gedraagt zich als een hub. Dit werkt alleen binnen het eigen LAN of VLAN.',
        'Verkeer dat normaal alleen naar poort sw1-r1 gaat, bereikt nu iedereen.',
        { active: ['sw1'], frames: [f('AX', 1, ['Pakket van h1', 'L2 aaaa → ee01']), f('XR', 1, ['naar r1']), f('XC', -1, ['ook naar h3']), f('BX', -1, ['ook naar h2'])] }),
    step(14, 'MAC-flooding', 'Verdediging: port security',
        'Port security beperkt het aantal MAC-adressen dat de switch op één poort leert (bijvoorbeeld 2) en kan de poort sluiten bij overtreding. De nepregels verdwijnen, de poort van h3 gaat in een foutstatus en de echte regels worden opnieuw geleerd. In de logs staat dan een melding per overtreding.',
        'Eindstand: de aanval is afgeslagen, de switch leert weer de echte apparaten.',
        { active: ['sw1'], ignores: ['h3'], ops: [op('sw1_mac', ['sw1-h3 (2)', 'verzonnen 0001'], 'remove'), op('sw1_mac', ['sw1-h3 (3)', 'verzonnen 0002'], 'remove'), op('sw1_mac', ['sw1-h1', 'aaaa'], 'new'), op('sw1_mac', ['sw1-r1', 'ee01'], 'new')], notes: [note('sw1', ['port security: max 2 MAC'], 'info'), note('h3', ['poort uitgeschakeld'], 'ignore')] })
]

export const arpSpoof: Scenario = {
    id: 'arp-spoof',
    label: 'ARP-spoofing en MAC-flooding',
    hint: '14 stappen: normaal ARP, vergiftiging, man-in-the-middle, detectie en flooding',
    devices: [
        { id: 'h1', label: 'h1', sub: '.11 · aaaa', kind: 'host', x: 80, y: 50 },
        { id: 'h2', label: 'h2', sub: '.12 · bbbb', kind: 'host', x: 80, y: 150 },
        { id: 'sw1', label: 'sw1', sub: 'switch', kind: 'switch', x: 330, y: 100 },
        { id: 'r1', label: 'r1', sub: '.1 · ee01', kind: 'router', x: 640, y: 50 },
        { id: 'h3', label: 'h3', sub: '.13 · cccc', kind: 'attacker', x: 640, y: 150 }
    ],
    segments: { AX: ['h1', 'sw1'], BX: ['h2', 'sw1'], XR: ['sw1', 'r1'], XC: ['sw1', 'h3'] },
    viewBox: [900, 200],
    tables: [
        table('h1_arp', 'h1', 'ARP-tabel', 'arp', ['IP', 'MAC']),
        table('r1_arp', 'r1', 'ARP-tabel', 'arp', ['IP', 'MAC']),
        table('sw1_mac', 'sw1', 'MAC-adrestabel', 'mac', ['Poort', 'MAC']),
        table('h3_cfg', 'h3', 'Instellingen van h3', 'state', ['Instelling', 'Waarde'], [['ip_forward', '0']])
    ],
    steps,
    leftShare: 1.0,
    bands: [{ kinds: ['arp'] }, { kinds: ['mac', 'state'] }],
    weights: { arp: 1.8, mac: 2.2, state: 1.6 },
    notes: [
        { tone: 'end', title: 'ARP heeft geen authenticatie.', text: 'Elk antwoord wordt geloofd, ook als niemand een vraag stelde. Zo vergiftig je de ARP-tabel van een ander.' },
        { tone: 'hop', title: 'Man-in-the-middle.', text: 'Met doorsturen aan merkt niemand iets. Alleen de MAC-adressen in de ARP-tabellen verraden de aanvaller.' },
        { tone: 'nat', title: 'De MAC-tabel is eindig.', text: 'Een tabel vol nepregels laat de switch als een hub werken: onbekende bestemmingen gaan naar alle poorten.' }
    ],
    source: 'Eigen uitwerking, gebaseerd op de ARP- en MAC-tabellen uit de cursus Netwerken met Linux (module 1 en stap 1b). De aanvallen staan nog niet in de cursus.'
}
