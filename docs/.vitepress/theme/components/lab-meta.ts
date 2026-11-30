import type { DeviceInfo, TableDef } from './wizard-types'

// Lab uit de cursus "Netwerken met Linux", stap 1b. MAC-adressen staan in de korte vorm van de cursus:
// aaaa is 02:aa:aa:aa:aa:aa, ee01 en ee02 zijn de twee kanten van r1.
export const labDevices: (DeviceInfo & { x: number; y: number })[] = [
    { id: 'h1', label: 'h1', sub: '.11 · aaaa', kind: 'host', x: 70, y: 60 },
    { id: 'h2', label: 'h2', sub: '.12 · bbbb', kind: 'host', x: 70, y: 190 },
    { id: 'sw1', label: 'sw1', sub: 'switch', kind: 'switch', x: 270, y: 125 },
    { id: 'r1', label: 'r1', sub: 'ee01 | ee02', kind: 'router', x: 470, y: 125 },
    { id: 'sw2', label: 'sw2', sub: 'switch', kind: 'switch', x: 670, y: 125 },
    { id: 'h4', label: 'h4', sub: '.14 · dddd', kind: 'host', x: 830, y: 60 },
    { id: 'h3', label: 'h3', sub: '.13 · cccc', kind: 'host', x: 830, y: 190 }
]

/** Kabels: de naam geeft de volgorde aan (dir 1 = van het eerste naar het tweede apparaat). */
export const labSegments: Record<string, [string, string]> = {
    AX: ['h1', 'sw1'], BX: ['h2', 'sw1'], XR: ['sw1', 'r1'], RY: ['r1', 'sw2'], YD: ['sw2', 'h4'], YC: ['sw2', 'h3']
}

export const labTables: TableDef[] = [
    { id: 'h1_arp', device: 'h1', title: 'ARP-tabel', kind: 'arp', columns: ['IP', 'MAC'], initial: [] },
    { id: 'h2_arp', device: 'h2', title: 'ARP-tabel', kind: 'arp', columns: ['IP', 'MAC'], initial: [] },
    { id: 'sw1_mac', device: 'sw1', title: 'MAC-adrestabel', kind: 'mac', columns: ['Poort', 'MAC'], initial: [] },
    { id: 'r1_arp', device: 'r1', title: 'ARP-tabel', kind: 'arp', columns: ['IP', 'MAC'], initial: [] },
    {
        id: 'r1_route', device: 'r1', title: 'Routing table', kind: 'route', columns: ['Uitgang', 'Netwerk', 'Soort'],
        initial: [['r1-sw1', '10.10.0.0/24', 'DC'], ['r1-sw2', '10.20.0.0/24', 'DC']]
    },
    { id: 'sw2_mac', device: 'sw2', title: 'MAC-adrestabel', kind: 'mac', columns: ['Poort', 'MAC'], initial: [] },
    { id: 'h3_arp', device: 'h3', title: 'ARP-tabel', kind: 'arp', columns: ['IP', 'MAC'], initial: [] },
    { id: 'h4_arp', device: 'h4', title: 'ARP-tabel', kind: 'arp', columns: ['IP', 'MAC'], initial: [] }
]
