export type RowKind = 'new' | 'refreshed' | 'lookup' | 'update' | 'remove'
export type TableKind = 'arp' | 'mac' | 'route' | 'nat' | 'dns' | 'lease' | 'rib' | 'port' | 'sa' | 'state'

/** Een tabel op een apparaat (ARP, MAC-adrestabel, routing table, NAT-tabel, DNS-cache, lease, BGP-tabel, poortstatus, SA). */
export interface TableDef {
    id: string
    device: string
    title: string
    kind: TableKind
    columns: string[]
    initial: string[][]
}

/**
 * Wat een stap met een tabelregel doet.
 * new: regel erbij · refreshed: regel ververst · lookup: regel opgezocht ·
 * update: regel met dezelfde eerste cel wordt vervangen · remove: regel met dezelfde eerste cel verdwijnt na deze stap.
 */
export interface TableOp { table: string; row: string[]; kind: RowKind }

export interface DeviceInfo {
    id: string
    label: string
    sub: string
    kind: 'host' | 'switch' | 'router' | 'cloud' | 'server' | 'attacker'
}

export interface LabFrame { seg: string; dir: 1 | -1; ghost: boolean; lines: string[] }
export interface LabNote { device: string; lines: string[]; tone: 'hold' | 'ignore' | 'info' }
export interface LabStep {
    id: number
    phase?: string
    title: string
    text: string
    caption: string
    active: string[]
    ignores: string[]
    frames: LabFrame[]
    notes: LabNote[]
    ops: TableOp[]
}

/** Een scenario met kabels, frames en tabellen. De wizard tekent alles uit deze gegevens. */
export interface Scenario {
    id: string
    label: string
    hint: string
    devices: (DeviceInfo & { x: number; y: number })[]
    /** Kabels: de naam geeft de richting (dir 1 = van het eerste naar het tweede apparaat). */
    segments: Record<string, [string, string]>
    viewBox: [number, number]
    tables: TableDef[]
    steps: LabStep[]
    /** Welke tabelsoorten samen op één rij staan. */
    bands: { kinds: TableKind[] }[]
    /** Relatieve breedte van een kaart per soort (standaard 1). */
    weights?: Partial<Record<TableKind, number>>
    /** Breedte van de linkerkolom (uitleg) ten opzichte van de tabellen, 0,7 is de standaard. */
    leftShare?: number
    /** De uitklapper "Wat verandert onderweg". */
    notes: { tone: 'end' | 'hop' | 'nat'; title: string; text: string }[]
    source?: string
}
