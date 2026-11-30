export type RowKind = 'new' | 'refreshed' | 'lookup'
export type TableKind = 'arp' | 'mac' | 'route' | 'nat' | 'dns'

/** Een tabel op een apparaat (ARP, MAC-adrestabel, routing table of NAT-tabel). */
export interface TableDef {
    id: string
    device: string
    title: string
    kind: TableKind
    columns: string[]
    initial: string[][]
}

/** Wat een stap met een tabelregel doet: toevoegen, verversen of opzoeken. */
export interface TableOp { table: string; row: string[]; kind: RowKind }

export interface DeviceInfo { id: string; label: string; sub: string; kind: 'host' | 'switch' | 'router' | 'cloud' | 'server' }

export interface LabFrame { seg: string; dir: 1 | -1; ghost: boolean; lines: string[] }
export interface LabNote { device: string; lines: string[]; tone: 'hold' | 'ignore' | 'info' }
export interface LabStep {
    id: number
    title: string
    text: string
    caption: string
    active: string[]
    ignores: string[]
    frames: LabFrame[]
    notes: LabNote[]
    ops: TableOp[]
}
