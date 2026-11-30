import type { Scenario } from './wizard-types'
import { labSteps } from './scenario-lab'
import { labDevices, labSegments, labTables } from './lab-meta'
import { dhcpScenarios } from './sc-dhcp'
import { dns } from './sc-dns'
import { arpSpoof } from './sc-arp'
import { bgp } from './sc-bgp'
import { mtu } from './sc-mtu'
import { stp } from './sc-stp'
import { vrrp } from './sc-vrrp'
import { tunnels } from './sc-tunnels'

const lab: Scenario = {
    id: 'lab',
    label: 'Ping door het lab',
    hint: '30 stappen met ARP, switches en een router',
    devices: labDevices,
    segments: labSegments,
    viewBox: [900, 200],
    tables: labTables,
    steps: labSteps.map((s, i) => ({ ...s, phase: i < 22 ? 'Heenreis' : 'Terugreis' })),
    bands: [{ kinds: ['arp'] }, { kinds: ['mac', 'route'] }],
    weights: { arp: 1, mac: 1.1, route: 2.1 },
    notes: [
        { tone: 'hop', title: 'L2-header: nieuw bij elke halte.', text: 'Eerst aaaa → ee01, na de router ee02 → dddd.' },
        { tone: 'end', title: 'L3-header: blijft gelijk.', text: 'Bron .11 en bestemming .14, alleen de TTL gaat bij r1 van 64 naar 63.' },
        { tone: 'nat', title: 'Tabellen: door verkeer geleerd.', text: 'De routing table van r1 bestaat al (DC). ARP en MAC-adrestabellen vullen zich op de heenreis; op de terugreis hoeft niemand te vragen.' }
    ],
    source: 'Gebaseerd op de cursus Netwerken met Linux, stap 1b. aaaa is 02:aa:aa:aa:aa:aa.'
}

/** Alle scenario's met kabels en frames. Nieuwe scenario's komen hier bij. */
export const frameScenarios: Scenario[] = [lab, ...dhcpScenarios, dns, arpSpoof, stp, vrrp, bgp, mtu, tunnels]
