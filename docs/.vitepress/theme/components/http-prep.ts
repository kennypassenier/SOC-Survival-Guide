import type { Layer, Status, Step } from './http-core'
import { eth, fcs } from './http-core'

// Voorfase van het HTTP-voorbeeld: alle apparaten zijn net aangesloten en hun tabellen zijn leeg.
// Eerst leert de laptop het MAC-adres van de gateway (ARP), daarna vraagt hij het IP-adres van de website op via DNS.
export const LAPTOP = 'AA:AA:AA:11:11:11'
export const ROUTER_LAN = 'CC:CC:CC:33:33:33'
export const ROUTER_WAN = 'CC:CC:CC:44:44:44'
export const ISP_MAC = 'EE:EE:EE:55:55:55'
export const LAPTOP_IP = '192.168.1.15'
export const ROUTER_IP = '192.168.1.1'
export const ROUTER_PUBLIC = '203.0.113.5'
export const ISP_IP = '203.0.113.1'
export const DNS_IP = '195.130.130.1'
export const WEB_IP = '93.184.216.34'

const ETHER_ARP = '0x0806 (ARP)'
const BROADCAST = 'FF:FF:FF:FF:FF:FF'

const arpRequest = (s: Status): Layer => ({
    id: 'arp', label: 'ARP-request', osi: 'L2/L3', status: s,
    fields: [
        { k: 'Wie heeft', v: ROUTER_IP, kind: 'end' },
        { k: 'Vraagt', v: `${LAPTOP_IP} (${LAPTOP})`, kind: 'end' }
    ]
})
const arpReply = (s: Status): Layer => ({
    id: 'arp', label: 'ARP-reply', osi: 'L2/L3', status: s,
    fields: [{ k: 'Antwoord', v: `${ROUTER_IP} is ${ROUTER_LAN}`, kind: 'end' }]
})
const dnsQuery = (s: Status): Layer => ({
    id: 'dns', label: 'DNS-query', osi: 'L7', status: s,
    fields: [{ k: 'Naam', v: 'www.voorbeeld.be', kind: 'end' }, { k: 'Type', v: 'A (IPv4-adres)', kind: 'end' }]
})
const dnsAnswer = (s: Status): Layer => ({
    id: 'dns', label: 'DNS-antwoord', osi: 'L7', status: s,
    fields: [{ k: 'Naam', v: 'www.voorbeeld.be', kind: 'end' }, { k: 'Antwoord', v: WEB_IP, kind: 'end' }]
})
const udp = (s: Status, src: string, dst: string, changed: string[] = []): Layer => ({
    id: 'udp', label: 'UDP-header', osi: 'L4', status: s,
    fields: [
        { k: 'Source port', v: src, changed: changed.includes('src'), kind: 'nat' },
        { k: 'Destination port', v: dst, changed: changed.includes('dst'), kind: 'nat' }
    ]
})
const ipUdp = (s: Status, ttl: string, src: string, dst: string, changed: string[] = []): Layer => ({
    id: 'ip', label: 'IP-header', osi: 'L3', status: s,
    fields: [
        { k: 'Source IP', v: src, changed: changed.includes('src'), kind: 'nat' },
        { k: 'Destination IP', v: dst, changed: changed.includes('dst'), kind: 'nat' },
        { k: 'TTL', v: ttl, changed: changed.includes('ttl'), kind: 'hop' },
        { k: 'Protocol', v: '17 (UDP)', kind: 'end' }
    ]
})

export const prepSteps: Step[] = [
    {
        id: 1, phase: 'ARP', at: 'laptop', title: 'Alles is leeg: net aangesloten', osi: 'L7',
        text: 'De browser wil www.voorbeeld.be openen en moet daarvoor het IP-adres weten. De DNS-resolver (195.130.130.1) ligt buiten het eigen subnet, dus de vraag moet naar de default gateway. Geen enkel apparaat heeft nog iets onthouden: alle ARP-, MAC- en NAT-tabellen zijn leeg.',
        layers: []
    },
    {
        id: 2, phase: 'ARP', at: 'laptop', title: 'Laptop kent het MAC-adres van de gateway niet', osi: 'L2',
        text: 'Er staat nog geen ARP-regel voor 192.168.1.1. De laptop houdt de DNS-query vast en stuurt een ARP-request als broadcast (doel-MAC FF:FF:FF:FF:FF:FF) het netwerk in.',
        layers: [eth('added', BROADCAST, LAPTOP, false, ETHER_ARP), arpRequest('added'), fcs('added')]
    },
    {
        id: 3, phase: 'ARP', at: 'switch', title: 'Switch leert poort 1 en flood de broadcast', osi: 'L2',
        text: 'Het bron-MAC AA:AA:AA:11:11:11 hoort bij poort 1: de switch zet dat in zijn MAC-adrestabel. Een broadcast gaat naar alle andere poorten (flooding).',
        layers: [eth('kept', BROADCAST, LAPTOP, false, ETHER_ARP), arpRequest('kept'), fcs('kept')]
    },
    {
        id: 4, phase: 'ARP', at: 'router', title: 'Router leert de laptop en antwoordt', osi: 'L2, L3',
        text: 'De vraag gaat over het eigen adres 192.168.1.1. De router onthoudt wie vraagt (192.168.1.15 is AA:AA:AA:11:11:11) en stuurt een ARP-reply gericht terug (unicast).',
        layers: [eth('added', LAPTOP, ROUTER_LAN, false, ETHER_ARP), arpReply('added'), fcs('added')]
    },
    {
        id: 5, phase: 'ARP', at: 'switch', title: 'Switch leert poort 2 en stuurt alleen naar poort 1', osi: 'L2',
        text: 'Bron CC:CC:CC:33:33:33 hoort bij poort 2. De bestemming AA:AA:AA:11:11:11 staat al in de tabel: de reply gaat alleen naar poort 1.',
        layers: [eth('kept', LAPTOP, ROUTER_LAN, false, ETHER_ARP), arpReply('kept'), fcs('kept')]
    },
    {
        id: 6, phase: 'ARP', at: 'laptop', title: 'Laptop leert het MAC-adres van de gateway', osi: 'L2',
        text: 'De laptop zet 192.168.1.1 met CC:CC:CC:33:33:33 in zijn ARP-tabel. De wachtende DNS-query mag nu weg.',
        layers: []
    },
    {
        id: 7, phase: 'DNS', at: 'laptop', title: 'Laptop verstuurt de DNS-query', osi: 'L7, L4, L3, L2',
        text: 'De query (UDP poort 53) gaat naar 195.130.130.1. De laptop zoekt de default gateway op in zijn routing table en het MAC-adres in zijn ARP-tabel, en verstuurt het frame naar de router.',
        layers: [
            eth('added', ROUTER_LAN, LAPTOP), ipUdp('added', '64', LAPTOP_IP, DNS_IP), udp('added', '50123', '53'),
            dnsQuery('added'), fcs('added')
        ]
    },
    {
        id: 8, phase: 'DNS', at: 'switch', title: 'Switch stuurt het frame door', osi: 'L2',
        text: 'Beide MAC-adressen staan al in de tabel (sinds de ARP-uitwisseling). Het frame gaat alleen naar poort 2 en blijft ongewijzigd.',
        layers: [
            eth('kept', ROUTER_LAN, LAPTOP), ipUdp('kept', '64', LAPTOP_IP, DNS_IP), udp('kept', '50123', '53'),
            dnsQuery('kept'), fcs('kept')
        ]
    },
    {
        id: 9, phase: 'DNS', at: 'router', title: 'Router routeert en doet NAT voor de query', osi: 'L2, L3, L4',
        text: 'De router haalt L2 eraf en zoekt 195.130.130.1 op in zijn routing table: de default route via de ISP. Hij verlaagt de TTL en vervangt bron-IP en bronpoort. Daarvoor komt er een regel in de NAT-tabel.',
        layers: [
            eth('removed', ROUTER_LAN, LAPTOP), ipUdp('changed', '63', ROUTER_PUBLIC, DNS_IP, ['src', 'ttl']),
            udp('changed', '40000', '53', ['src']), dnsQuery('kept'), fcs('removed')
        ]
    },
    {
        id: 10, phase: 'DNS', at: 'router', title: 'Router vraagt het MAC-adres van de ISP-router', osi: 'L2',
        text: 'Voor de volgende hop heeft de router het MAC-adres van 203.0.113.1 nodig. Een ARP-request en -reply aan de WAN-kant vult zijn ARP-tabel. Daarna gaat de query in een nieuw frame naar de ISP-router.',
        layers: [
            eth('added', ISP_MAC, ROUTER_WAN), ipUdp('kept', '63', ROUTER_PUBLIC, DNS_IP), udp('kept', '40000', '53'),
            dnsQuery('kept'), fcs('added')
        ]
    },
    {
        id: 11, phase: 'DNS', at: 'isp', title: 'ISP-router: volgende hop naar de resolver', osi: 'L2, L3',
        text: 'De ISP-router vervangt de L2-header en verlaagt de TTL met 1. De IP-adressen en poorten veranderen niet.',
        layers: [
            eth('changed', 'DD:DD:DD:88:88:88', 'EE:EE:EE:77:77:77', true), ipUdp('changed', '62', ROUTER_PUBLIC, DNS_IP, ['ttl']),
            udp('kept', '40000', '53'), dnsQuery('kept'), fcs('changed')
        ]
    },
    {
        id: 12, phase: 'DNS', at: 'dns', title: 'DNS-resolver zoekt het antwoord en onthoudt het', osi: 'L7',
        text: 'De resolver pakt de headers uit en leest de vraag. Hij zoekt www.voorbeeld.be op (hier niet in detail uitgewerkt) en bewaart het antwoord 93.184.216.34 in zijn cache. Een volgende vraag naar dezelfde naam kan hij dan direct beantwoorden.',
        layers: [dnsQuery('kept'), dnsAnswer('added')]
    },
    {
        id: 13, phase: 'DNS', at: 'router', title: 'Router draait de NAT om voor het antwoord', osi: 'L3, L4',
        text: 'Het antwoord komt aan bij 203.0.113.5:40000. De router zoekt die poort op in de NAT-tabel en zet bestemming en poort terug naar 192.168.1.15:50123. Zonder die regel zou hij niet weten voor welke laptop het antwoord is.',
        layers: [
            ipUdp('changed', '61', DNS_IP, LAPTOP_IP, ['dst', 'ttl']), udp('changed', '53', '50123', ['dst']), dnsAnswer('kept')
        ]
    },
    {
        id: 14, phase: 'DNS', at: 'laptop', title: 'Laptop onthoudt het antwoord in zijn DNS-cache', osi: 'L7',
        text: 'De laptop heeft het IP-adres 93.184.216.34 en bewaart het. Nu kan de eigenlijke HTTP-reis beginnen. Een tweede bezoek aan dezelfde naam slaat de hele DNS-fase over.',
        layers: [dnsAnswer('kept')]
    }
]
