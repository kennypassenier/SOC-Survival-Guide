import type { LabFrame, LabNote, LabStep, TableDef, TableKind, TableOp, RowKind } from './wizard-types'

/** Een frame op een kabel. dir 1 = van het eerste naar het tweede apparaat in de kabelnaam. */
export const f = (seg: string, dir: 1 | -1, lines: string[], ghost = false): LabFrame => ({ seg, dir, ghost, lines })
/** Een kader bij een apparaat. */
export const note = (device: string, lines: string[], tone: LabNote['tone'] = 'info'): LabNote => ({ device, lines, tone })
/** Een tabelwijziging. */
export const op = (table: string, row: string[], kind: RowKind): TableOp => ({ table, row, kind })
/** Een stap met redelijke standaardwaarden. */
export const step = (
    id: number, phase: string, title: string, text: string, caption: string, o: Partial<LabStep> = {}
): LabStep => ({ id, phase, title, text, caption, active: [], ignores: [], frames: [], notes: [], ops: [], ...o })
/** Een tabeldefinitie. */
export const table = (
    id: string, device: string, title: string, kind: TableKind, columns: string[], initial: string[][] = []
): TableDef => ({ id, device, title, kind, columns, initial })
