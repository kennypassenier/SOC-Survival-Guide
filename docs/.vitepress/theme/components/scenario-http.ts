import type { TableDef, TableOp } from './wizard-types'
import { coreSteps } from './http-core'
import type { Device, Step } from './http-core'
import { ISP_IP, ISP_MAC, LAPTOP, LAPTOP_IP, ROUTER_IP, ROUTER_LAN, prepSteps } from './http-prep'

export type { Kind, Layer, Status, Step, Device } from './http-core'

export const devices: (Device & { x: number; y: number })[] = [
    { id: 'laptop', label: 'Laptop', sub: '192.168.1.15', kind: 'host', x: 80, y: 90 },
    { id: 'switch', label: 'Switch', sub: 'Layer 2', kind: 'switch', x: 235, y: 90 },
    { id: 'router', label: 'Router', sub: 'NAT, 192.168.1.1', kind: 'router', x: 390, y: 90 },
    { id: 'isp', label: 'ISP-router', sub: 'hop', kind: 'cloud', x: 545, y: 90 },
    { id: 'dns', label: 'DNS-resolver', sub: '195.130.130.1', kind: 'server', x: 780, y: 34 },
    { id: 'server', label: 'Webserver', sub: '93.184.216.34', kind: 'server', x: 780, y: 146 }
]
/** Kabels tussen de apparaten (de ISP-router heeft twee uitgangen: de resolver en de webserver). */
export const links: [string, string][] = [
    ['laptop', 'switch'], ['switch', 'router'], ['router', 'isp'], ['isp', 'dns'], ['isp', 'server']
]

const OFFSET = prepSteps.length
/** ARP, DNS en daarna de bestaande HTTP-reis (hun id's schuiven op). */
export const steps: Step[] = [...prepSteps, ...coreSteps.map(s => ({ ...s, id: s.id + OFFSET, phase: 'HTTP' }))]

/* ---------- Tabellen per apparaat ----------
   Alle geleerde tabellen (ARP, MAC, NAT, DNS) beginnen leeg: de apparaten zijn net aangesloten.
   De routing tables bevatten alleen wat er door de configuratie staat (directe netwerken en default gateway).
   Poortnummers van de switch en het adres van de ISP-router zijn voorbeeldwaarden. */
export const httpTables: TableDef[] = [
    { id: 'laptop_arp', device: 'laptop', title: 'ARP-tabel', kind: 'arp', columns: ['IP', 'MAC'], initial: [] },
    { id: 'laptop_dns', device: 'laptop', title: 'DNS-cache', kind: 'dns', columns: ['Naam', 'IP'], initial: [] },
    {
        id: 'laptop_route', device: 'laptop', title: 'Routing table', kind: 'route', columns: ['Netwerk', 'Uitgang', 'Soort'],
        initial: [['192.168.1.0/24', 'eth0', 'DC'], ['default', 'via 192.168.1.1', 'route']]
    },
    { id: 'switch_mac', device: 'switch', title: 'MAC-adrestabel', kind: 'mac', columns: ['Poort', 'MAC'], initial: [] },
    { id: 'router_arp', device: 'router', title: 'ARP-tabel', kind: 'arp', columns: ['IP', 'MAC'], initial: [] },
    {
        id: 'router_route', device: 'router', title: 'Routing table', kind: 'route', columns: ['Netwerk', 'Uitgang', 'Soort'],
        initial: [['192.168.1.0/24', 'LAN', 'DC'], ['203.0.113.0/24', 'WAN', 'DC'], ['default', 'via 203.0.113.1', 'route']]
    },
    { id: 'router_nat', device: 'router', title: 'NAT-tabel', kind: 'nat', columns: ['Intern', 'Extern', 'Bestemming'], initial: [] },
    { id: 'dns_cache', device: 'dns', title: 'DNS-cache', kind: 'dns', columns: ['Naam', 'IP'], initial: [] }
]

const DEFAULT_LAPTOP = ['default', 'via 192.168.1.1', 'route']
const DEFAULT_ROUTER = ['default', 'via 203.0.113.1', 'route']
const NAT_DNS = ['UDP 192.168.1.15:50123', '203.0.113.5:40000', '195.130.130.1:53']
const NAT_HTTP = ['TCP 192.168.1.15:51432', '203.0.113.5:40001', '93.184.216.34:80']
const DNS_ROW = ['www.voorbeeld.be', '93.184.216.34']

const core = (n: number) => n + OFFSET
export const httpOps: Record<number, TableOp[]> = {
    // ARP: laptop en router leren elkaar kennen, de switch leert poort 1 en 2
    3: [{ table: 'switch_mac', row: ['poort 1', LAPTOP], kind: 'new' }],
    4: [{ table: 'router_arp', row: [LAPTOP_IP, LAPTOP], kind: 'new' }],
    5: [{ table: 'switch_mac', row: ['poort 2', ROUTER_LAN], kind: 'new' }],
    6: [{ table: 'laptop_arp', row: [ROUTER_IP, ROUTER_LAN], kind: 'new' }],
    // DNS-query heen
    7: [
        { table: 'laptop_route', row: DEFAULT_LAPTOP, kind: 'lookup' },
        { table: 'laptop_arp', row: [ROUTER_IP, ROUTER_LAN], kind: 'lookup' }
    ],
    8: [
        { table: 'switch_mac', row: ['poort 1', LAPTOP], kind: 'refreshed' },
        { table: 'switch_mac', row: ['poort 2', ROUTER_LAN], kind: 'lookup' }
    ],
    9: [
        { table: 'router_route', row: DEFAULT_ROUTER, kind: 'lookup' },
        { table: 'router_nat', row: NAT_DNS, kind: 'new' }
    ],
    10: [{ table: 'router_arp', row: [ISP_IP, ISP_MAC], kind: 'new' }],
    // De resolver en het antwoord terug
    12: [{ table: 'dns_cache', row: DNS_ROW, kind: 'new' }],
    13: [{ table: 'router_nat', row: NAT_DNS, kind: 'lookup' }],
    14: [{ table: 'laptop_dns', row: DNS_ROW, kind: 'new' }],
    // Het HTTP-verzoek: nu is alles al geleerd, behalve de NAT-regel voor de TCP-verbinding
    [core(1)]: [{ table: 'laptop_dns', row: DNS_ROW, kind: 'lookup' }],
    [core(4)]: [{ table: 'laptop_route', row: DEFAULT_LAPTOP, kind: 'lookup' }],
    [core(5)]: [{ table: 'laptop_arp', row: [ROUTER_IP, ROUTER_LAN], kind: 'lookup' }],
    [core(7)]: [
        { table: 'switch_mac', row: ['poort 1', LAPTOP], kind: 'refreshed' },
        { table: 'switch_mac', row: ['poort 2', ROUTER_LAN], kind: 'lookup' }
    ],
    [core(9)]: [
        { table: 'router_route', row: DEFAULT_ROUTER, kind: 'lookup' },
        { table: 'router_nat', row: NAT_HTTP, kind: 'new' }
    ],
    [core(10)]: [{ table: 'router_arp', row: [ISP_IP, ISP_MAC], kind: 'lookup' }]
}
