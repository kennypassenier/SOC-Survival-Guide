import type { Scenario } from './wizard-types'
import { f, note, op, step, table } from './sc-helpers'

// Bron: de cursus "Netwerken met Linux", module 8 (VXLAN), Advanced A7 (WireGuard) en A9 (IPsec met IKEv2).
// Twee LAN's (10.101.0.0/24 en 10.102.0.0/24) achter r1 en r2; ertussen een "internet" (isp). De onderlaag is 10.150.1.0/30
// en 10.150.2.0/30, de WireGuard-tunnel 10.200.0.0/30. Alle bytes en toestanden komen uit de gemeten uitvoer.

const steps = [
    // ---------- Onderlaag ----------
    step(1, 'Onderlaag', 'Alleen de routers kunnen elkaar bereiken',
        'h1 (10.101.0.2) hangt achter r1, h2 (10.102.0.2) achter r2. In het midden staat isp, die zich gedraagt als het internet: hij kent alleen 10.150.1.0/30 en 10.150.2.0/30. r1 bereikt het onderlaagadres van r2 (10.150.2.2). De privé-netwerken 10.101.0.0/24 en 10.102.0.0/24 kent isp niet.',
        'Wat een tunnel nodig heeft is aanwezig: de twee routers bereiken elkaar. Verder niets.',
        { active: ['r1', 'r2'] }),
    step(2, 'Onderlaag', 'Zonder tunnel gaat het pakket van h1 verloren',
        'r1 stuurt het pakket naar h2 met zijn standaardroute naar isp. isp kent 10.102.0.0/24 niet en gooit het weg. Een melding unreachable komt er ook niet: die zou naar 10.101.0.2 moeten, en ook dat net kent isp niet. Zo gaat het ook op het internet met privé-adressen. Resultaat: 100 procent verlies.',
        'De onderlaag werkt, maar alleen tussen de routers zelf. Precies wat een tunnel nodig heeft.',
        { active: ['h1'], ignores: ['isp'], frames: [f('AB', 1, ['ICMP echo request', '10.101.0.2 → 10.102.0.2']), f('BC', 1, ['komt bij isp, wordt weggegooid'])], notes: [note('isp', ['kent 10.102.0.0/24 niet', 'gooit weg'], 'ignore')] }),
    // ---------- WireGuard ----------
    step(3, 'WireGuard', 'wg0 aanmaken: de tunnelinterface',
        'In r1 komt wg0 (MTU 1420, geen MAC-adres) met een publieke sleutel, de peer r2 en AllowedIPs. De route naar 10.102.0.0/24 wijst nu naar wg0. WireGuard opent zijn UDP-socket (51820) in de namespace van r1: het zit in de kernel, zonder eigen proces. Zolang er geen verkeer is, is WireGuard stil: geen handshake.',
        'De tunnel is geconfigureerd, maar nog niet opgezet. Er zijn nog geen handshake en geen verkeer.',
        { active: ['r1'], ops: [op('r1_wg', ['wg0', 'mtu 1420 · UDP 51820'], 'update'), op('r1_wg', ['Peer', 'r2 · endpoint 10.150.2.2:51820'], 'update'), op('r1_wg', ['AllowedIPs', '10.200.0.2/32 · 10.102.0.0/24'], 'update'), op('r1_route', ['10.102.0.0/24', 'dev wg0'], 'new')] }),
    step(4, 'WireGuard', 'Het eerste pakket start de handshake',
        'h1 pingt h2. Het eerste pakket naar 10.102.0.0/24 zet de handshake in gang: type 1 (190 bytes) van r1 naar r2, type 2 (134 bytes) terug. Alles over UDP-poort 51820. Daarmee hebben beide kanten sessiesleutels.',
        'De handshake is klaar: wg show meldt latest handshake een paar seconden geleden.',
        { active: ['r1'], frames: [f('BC', 1, ['WireGuard type 1 (190 B)', '10.150.1.1 → 10.150.2.2:51820']), f('CD', 1, ['handshake'])], ops: [op('r1_wg', ['Handshake · verkeer', 'gelukt · 0 B'], 'update'), op('r1_route', ['10.102.0.0/24', 'dev wg0'], 'lookup')] }),
    step(5, 'WireGuard', 'Een ping van 84 bytes wordt 170 bytes UDP',
        'Het pakket van h1 gaat wg0 in en komt als WireGuard-pakket (type 4) naar buiten: 84 bytes plus de koppen van Ethernet, IP, UDP en WireGuard, plus opvulling en controle van de versleuteling: 170 bytes. De ping slaagt met ttl=62: r1 en r2 tellen mee, isp niet, want het pakket ging versleuteld door hem heen.',
        'De tunnel werkt. wg show toont het verkeer: 476 B ontvangen en 532 B verzonden na drie pings.',
        { active: ['r1'], frames: [f('AB', 1, ['ICMP 84 bytes', '10.101.0.2 → 10.102.0.2']), f('BC', 1, ['WireGuard type 4 (170 B)', 'UDP 10.150.1.1 → 10.150.2.2:51820'])], ops: [op('r1_wg', ['Handshake · verkeer', 'ok · 476 B in · 532 B uit'], 'update')] }),
    step(6, 'WireGuard', 'Wat isp ziet, en wat niet',
        'Op de kabel r1-isp zie je de capsule: wie met wie praat op de onderlaag, en dat het WireGuard is, maar niet wat erin zit. Binnen, op wg0, zie je zes ICMP-pakketten tussen 10.101.0.2 en 10.102.0.2, leesbaar. Een analist ziet dus buiten alleen UDP naar poort 51820.',
        'Hetzelfde verkeer, twee keer gezien. Voor detectie: UDP 51820 tussen twee vaste adressen, in gelijkmatige pakketten.',
        { active: ['isp'], frames: [f('BC', 1, ['UDP → 51820', 'inhoud versleuteld']), f('CD', 1, ['UDP → 51820'])], notes: [note('isp', ['ziet alleen UDP', 'geen binnenverkeer'], 'info')] }),
    step(7, 'WireGuard', 'AllowedIPs te smal: de tunnel gooit het pakket weg',
        'De route naar 10.102.0.0/24 wijst nog naar wg0, dus de kernel geeft het pakket aan WireGuard. Maar WireGuard zoekt de peer bij het doeladres in de AllowedIPs en vindt er geen. h1 krijgt Destination Host Unreachable; een programma op r1 ziet Required key not available. Route en AllowedIPs moeten dus kloppen met elkaar.',
        'De ping slaagt weer zodra AllowedIPs terug zijn naar wat het hoort te zijn.',
        { active: ['r1'], ignores: ['r1'], ops: [op('r1_wg', ['AllowedIPs', '10.200.0.2/32 (te smal)'], 'update')], notes: [note('r1', ['bestemming niet in AllowedIPs', 'pakket gaat de tunnel niet in'], 'ignore')] }),
    // ---------- IPsec ----------
    step(8, 'IPsec', 'IKE_SA_INIT: algoritmen en sleutelwaarden, onversleuteld',
        'Bij IPsec onderhandelt IKEv2 eerst een IKE SA. IKE_SA_INIT gaat onversleuteld over UDP 500: r1 stelt algoritmen voor (SA), stuurt zijn Diffie-Hellman-waarde (KE) en een nonce; r2 kiest een voorstel. Request 966 bytes, response 322 bytes. Wie meekijkt ziet welke algoritmen gekozen worden, want er is nog geen sleutel.',
        'De IKE SA is nog niet klaar. De twee kanten hebben wel een gedeeld geheim afgesproken.',
        { active: ['r1'], frames: [f('BC', 1, ['IKE_SA_INIT request (966 B)', 'UDP 500 · SA, KE, nonce']), f('CD', 1, ['IKE_SA_INIT response (322 B)'])], ops: [op('r1_ipsec', ['IKE SA', 'onderhandelen'], 'update')] }),
    step(9, 'IPsec', 'IKE_AUTH: bewijzen wie je bent, versleuteld',
        'In IKE_AUTH bewijzen r1 en r2 met de PSK wie ze zijn. In hetzelfde verzoek staan het voorstel en de traffic selectors (TSi, TSr) voor de eerste CHILD SA. Dit is versleuteld: tshark toont alleen de kop en één versleutelde payload. Na het antwoord meldt charon: CHILD_SA lab{1} established.',
        'De IKE SA staat op ESTABLISHED en de CHILD SA is INSTALLED. In swanctl en in ip xfrm state staan dezelfde SPI\'s.',
        { active: ['r2'], frames: [f('BC', 1, ['IKE_AUTH request (versleuteld)', 'UDP 500']), f('CD', -1, ['IKE_AUTH response', 'CHILD_SA aangemaakt'])], ops: [op('r1_ipsec', ['IKE SA', 'ESTABLISHED · IKEv2 · UDP 500'], 'update'), op('r1_ipsec', ['CHILD SA', 'INSTALLED · tunnel · ESP AES_GCM_16-128'], 'update'), op('r1_ipsec', ['SPI uit / in', 'c33d34ce / ce954057'], 'update')] }),
    step(10, 'IPsec', 'ESP: het verkeer zelf, met een SPI per richting',
        'Daarna gaat het verkeer als ESP (IP-protocol 50): zes pakketten van 154 bytes voor drie pings. De SPI op elk pakket zegt de ontvanger welke SA hij moet gebruiken: c33d34ce van r1 naar r2, ce954057 terug. De kernel versleutelt met wat in ip xfrm state staat; charon regelt alleen de afspraken.',
        'Buiten zie je ESP met twee SPI\'s. Wat erin zit, zie je niet.',
        { active: ['r1'], frames: [f('BC', 1, ['ESP (protocol 50) · 154 B', 'SPI c33d34ce · seq 1, 2, 3']), f('CD', 1, ['ESP'])] }),
    step(11, 'IPsec', 'NAT-T: met een NAT gaat alles over UDP 4500',
        'Staat er een NAT tussen de twee routers, dan kan ESP niet over IP-protocol 50 omdat een NAT geen poorten kent. In de meting gingen IKE_AUTH en ESP over UDP 4500 (NAT-traversal). IKE_SA_INIT bleef op 500, waarin de NAT-detectie zit. Een firewall die alleen UDP 500 toelaat, blokkeert IPsec achter een NAT.',
        'Eén verandering buiten: UDP 4500 in plaats van protocol 50. Voor het filter van een analist betekent het UDP 500 en 4500 én ESP.',
        { active: ['isp'], frames: [f('BC', 1, ['IKE_AUTH + ESP in UDP 4500', 'NAT-T']), f('CD', 1, ['UDP 4500'])] }),
    // ---------- VXLAN ----------
    step(12, 'VXLAN', 'VXLAN: een Ethernet-frame in UDP 4789, zonder versleuteling',
        'VXLAN pakt een compleet Ethernet-frame in een UDP-pakket naar poort 4789, met het VNI (netwerknummer) erbij. Het is een tunnel voor layer 2, zonder versleuteling of authenticatie. De MTU van de VXLAN-interface is 1450: 50 bytes overhead. In tcpdump op de onderlaag zie je het UDP-pakket en daarbinnen het volledige binnenframe.',
        'Alles wat in de tunnel zit, is leesbaar voor wie meekijkt op de onderlaag. Daarom bouw je VXLAN over een vertrouwd netwerk of binnen IPsec of WireGuard.',
        { active: ['r1'], frames: [f('BC', 1, ['VXLAN: UDP 4789 + VNI', 'binnenframe leesbaar']), f('CD', 1, ['UDP 4789'])] })
]

export const tunnels: Scenario = {
    id: 'tunnels',
    label: 'Tunnels: WireGuard, IPsec en VXLAN',
    hint: '12 stappen: de onderlaag, handshake en encapsulation, IKE en ESP, NAT-T en VXLAN',
    devices: [
        { id: 'h1', label: 'h1', sub: '10.101.0.2', kind: 'host', x: 70, y: 100 },
        { id: 'r1', label: 'r1', sub: '10.150.1.1', kind: 'router', x: 270, y: 100 },
        { id: 'isp', label: 'isp', sub: 'het internet', kind: 'cloud', x: 470, y: 100 },
        { id: 'r2', label: 'r2', sub: '10.150.2.2', kind: 'router', x: 670, y: 100 },
        { id: 'h2', label: 'h2', sub: '10.102.0.2', kind: 'host', x: 840, y: 100 }
    ],
    segments: { AB: ['h1', 'r1'], BC: ['r1', 'isp'], CD: ['isp', 'r2'], DE: ['r2', 'h2'] },
    viewBox: [900, 200],
    tables: [
        table('r1_route', 'r1', 'Routing table', 'route', ['Netwerk', 'Via'], [['10.150.1.0/30', 'r1-isp (DC)'], ['default', 'via 10.150.1.2']]),
        table('isp_route', 'isp', 'Routing table', 'route', ['Netwerk', 'Via'], [['10.150.1.0/30', 'DC'], ['10.150.2.0/30', 'DC']]),
        table('r1_wg', 'r1', 'WireGuard (wg0)', 'sa', ['Veld', 'Waarde'], [['wg0', 'niet aangemaakt'], ['Peer', '—'], ['AllowedIPs', '—'], ['Handshake · verkeer', 'geen · 0 B']]),
        table('r1_ipsec', 'r1', 'IPsec (strongSwan)', 'sa', ['Veld', 'Waarde'], [['IKE SA', 'geen'], ['CHILD SA', 'geen'], ['SPI uit / in', '—']])
    ],
    steps,
    leftShare: 1.0,
    bands: [{ kinds: ['route'] }, { kinds: ['sa'] }],
    weights: { route: 1.4, sa: 2 },
    notes: [
        { tone: 'end', title: 'Een tunnel pakt een pakket in een pakket.', text: 'Buiten zie je alleen de onderlaag: wie met wie praat, en dat het WireGuard (UDP 51820), IKE (UDP 500 en 4500), ESP (protocol 50) of VXLAN (UDP 4789) is.' },
        { tone: 'hop', title: 'Overhead.', text: 'Een ping van 84 bytes wordt 170 bytes UDP in WireGuard. De MTU van wg0 is 1420 en van een VXLAN-interface 1450.' },
        { tone: 'nat', title: 'Route en beleid moeten kloppen.', text: 'WireGuard gooit een pakket weg dat niet in de AllowedIPs past. IPsec heeft een SA nodig met de juiste traffic selectors.' }
    ],
    source: 'Gebaseerd op de cursus Netwerken met Linux, module 8 (VXLAN), A7 (WireGuard) en A9 (IPsec). Gemeten op 26 november 2026.'
}
