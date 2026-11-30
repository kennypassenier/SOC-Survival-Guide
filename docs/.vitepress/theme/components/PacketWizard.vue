<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { devices as httpDevices, links as httpLinks, steps as httpSteps, httpOps, httpTables } from './scenario-http'
import type { Layer } from './scenario-http'
import { frameScenarios } from './scenarios'
import type { RowKind, TableDef, TableKind, TableOp } from './wizard-types'

/** scenario: welk scenario eerst getoond wordt. tabs: welke scenario's in de tabbalk staan (standaard alleen dit scenario). */
const props = defineProps<{ scenario?: string; tabs?: string[] }>()

const HTTP = { id: 'http', label: 'HTTP-verzoek naar het internet', hint: '29 stappen met ARP, DNS, encapsulation en NAT' }
const catalog = [...frameScenarios.map(s => ({ id: s.id, label: s.label, hint: s.hint })), HTTP]
const first = props.scenario ?? 'lab'
const tabIds = props.tabs ?? (first === 'lab' || first === 'http' ? ['lab', 'http'] : [first])
const scenarios = tabIds.map(id => catalog.find(c => c.id === id)).filter((c): c is NonNullable<typeof c> => !!c)
const scenario = ref<string>(first)
const index = ref(0)

/** Het huidige scenario met kabels en frames, of niets bij het HTTP-scenario met pakketlagen. */
const sc = computed(() => frameScenarios.find(s => s.id === scenario.value))
const total = computed(() => (sc.value ? sc.value.steps.length : httpSteps.length))
const fr = computed(() => sc.value?.steps[index.value] ?? sc.value?.steps[0])
const http = computed(() => httpSteps[index.value] ?? httpSteps[0])

/* ---------- Afspelen en bediening ---------- */
let timer: number | undefined
const playing = ref(false)
const stop = () => { clearInterval(timer); playing.value = false }
const next = () => { if (index.value < total.value - 1) index.value++ }
const prev = () => { if (index.value > 0) index.value-- }
const reset = () => { stop(); index.value = 0 }
const jump = (i: number) => { index.value = i }
const toggle = () => {
    if (playing.value) { stop(); return }
    if (index.value >= total.value - 1) index.value = 0
    playing.value = true
    timer = window.setInterval(() => {
        if (index.value >= total.value - 1) { stop(); return }
        index.value++
    }, 3500)
}
const choose = (id: string) => { if (id === scenario.value) return; stop(); scenario.value = id; index.value = 0 }
const root = ref<HTMLElement | null>(null)

/* Volledig scherm: de klasse zorgt voor de opmaak, de Fullscreen API (als die er is) voor het echte volledige scherm. */
const full = ref(false)
const setFull = async (on: boolean) => {
    full.value = on
    try {
        if (on && !document.fullscreenElement) await root.value?.requestFullscreen?.()
        if (!on && document.fullscreenElement) await document.exitFullscreen()
    } catch { /* geen Fullscreen API: de klasse is genoeg */ }
}
const onFullscreenChange = () => { if (!document.fullscreenElement) full.value = false }
const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next() }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev() }
    if (e.key === 'Escape' && full.value) { e.preventDefault(); setFull(false) }
    if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); setFull(!full.value) }
}
onMounted(() => {
    root.value?.setAttribute('tabindex', '0')
    document.addEventListener('fullscreenchange', onFullscreenChange)
})
onBeforeUnmount(() => { stop(); document.removeEventListener('fullscreenchange', onFullscreenChange) })

/* ---------- Tabellen per apparaat (voor elk scenario) ---------- */
const tableDefs = computed<TableDef[]>(() => (sc.value ? sc.value.tables : httpTables))
const deviceList = computed(() => (sc.value ? sc.value.devices : httpDevices))
const deviceName = (id: string) => deviceList.value.find(d => d.id === id)?.label ?? id
const deviceKind = (id: string) => deviceList.value.find(d => d.id === id)?.kind ?? 'host'

const opsAt = (i: number): TableOp[] =>
    sc.value ? sc.value.steps[i].ops : httpOps[httpSteps[i].id] ?? []

const GROUP_META: Record<TableKind, { title: string; sub: string }> = {
    arp: { title: 'ARP-tabellen', sub: 'IP → MAC' },
    mac: { title: 'MAC-adrestabellen', sub: 'poort → MAC' },
    route: { title: 'Routing tables', sub: 'netwerk → uitgang' },
    nat: { title: 'NAT-tabel', sub: 'intern ↔ extern' },
    dns: { title: 'DNS-caches', sub: 'naam → IP' },
    lease: { title: 'Leases', sub: 'IP ↔ client' },
    rib: { title: 'BGP-tabellen', sub: 'prefix → pad' },
    port: { title: 'Poortstatus', sub: 'poort → rol en toestand' },
    sa: { title: 'Security associations', sub: 'tunnel → toestand' },
    state: { title: 'Toestand', sub: 'wat het apparaat nu weet' }
}
/** Indeling: welke tabelsoorten samen op één rij staan, en de relatieve breedte van een kaart. */
const bands = computed<{ kinds: TableKind[] }[]>(() =>
    sc.value
        ? sc.value.bands
        : [{ kinds: ['arp', 'mac'] }, { kinds: ['route'] }, { kinds: ['nat'] }, { kinds: ['dns'] }])
const cardWeight = computed<Partial<Record<TableKind, number>>>(() =>
    sc.value ? sc.value.weights ?? {} : { arp: 1.5, mac: 1.25, route: 1.75, nat: 3, dns: 1.4 })

type Rows = Record<string, string[][]>
const emptyRows = (): Rows => Object.fromEntries(tableDefs.value.map(t => [t.id, t.initial.map(r => [...r])]))
/** Een tabelwijziging toepassen. Bij het tonen van de huidige stap blijft een te verwijderen regel nog zichtbaar. */
const applyOp = (m: Rows, op: TableOp, deferRemove: boolean) => {
    const list = m[op.table]
    const at = list.findIndex(r => r[0] === op.row[0])
    if (op.kind === 'new') {
        if (!list.some(r => r.join('|') === op.row.join('|'))) list.push([...op.row])
    } else if (op.kind === 'update') {
        if (at >= 0) list[at] = [...op.row]
        else list.push([...op.row])
    } else if (op.kind === 'remove' && !deferRemove && at >= 0) {
        list.splice(at, 1)
    }
}

/** Het grootste aantal regels dat een tabel tijdens de reis tegelijk toont: zo houden we vooraf ruimte vrij en springt niets. */
const peakRows = computed<Record<string, number>>(() => {
    const m = emptyRows()
    const peak: Record<string, number> = Object.fromEntries(Object.entries(m).map(([id, l]) => [id, l.length]))
    for (let i = 0; i < total.value; i++) {
        for (const op of opsAt(i)) applyOp(m, op, true)
        for (const id of Object.keys(m)) peak[id] = Math.max(peak[id], m[id].length)
        for (const op of opsAt(i)) if (op.kind === 'remove') applyOp(m, op, false)
    }
    return peak
})
const tableGroups = computed(() => {
    const kinds = [...new Set(bands.value.flatMap(b => b.kinds))]
    return kinds.map(kind => {
        const tables = tableDefs.value.filter(t => t.kind === kind)
        const reserve = Math.max(1, ...tables.map(t => peakRows.value[t.id]))
        return { kind, ...GROUP_META[kind], tables, reserve, grow: tables.length * (cardWeight.value[kind] ?? 1) }
    }).filter(g => g.tables.length)
})
const tableBands = computed(() =>
    bands.value
        .map(b => b.kinds.map(k => tableGroups.value.find(g => g.kind === k)).filter((g): g is NonNullable<typeof g> => !!g))
        .filter(b => b.length))

/** De stand van alle tabellen na de huidige stap. */
const rows = computed<Rows>(() => {
    const m = emptyRows()
    for (let i = 0; i <= index.value; i++) for (const op of opsAt(i)) applyOp(m, op, i === index.value)
    return m
})
const marks = computed(() => {
    const m = new Map<string, RowKind>()
    for (const op of opsAt(index.value)) m.set(op.table + '|' + op.row.join('|'), op.kind)
    return m
})
const rowKind = (table: string, row: string[]) => marks.value.get(table + '|' + row.join('|'))
const rowCount = computed(() => Object.values(rows.value).reduce((n, r) => n + r.length, 0))
const deviceActive = (id: string) => (sc.value ? !!fr.value?.active.includes(id) : http.value.at === id)

/* ---------- Scenario met kabels en frames: topologie ---------- */
/** Kolomverdeling: standaard 0,7 voor de uitleg en 1,3 voor de tabellen; een scenario met veel tekst mag meer ruimte vragen. */
const lowerStyle = computed(() => {
    const l = sc.value?.leftShare
    return l ? { gridTemplateColumns: `minmax(0, ${l}fr) minmax(0, ${(2 - l).toFixed(2)}fr)` } : {}
})
const segments = computed(() => sc.value?.segments ?? {})
const pos = (id: string) => sc.value!.devices.find(d => d.id === id)!
const segEnds = (seg: string, dir: 1 | -1) => {
    const [a, b] = segments.value[seg]
    return dir === 1 ? [a, b] : [b, a]
}
const cables = computed(() => Object.entries(segments.value).map(([seg, [a, b]]) => {
    const frames = fr.value?.frames.filter(f => f.seg === seg) ?? []
    const live = frames.find(f => !f.ghost)
    const ghost = frames.find(f => f.ghost)
    const pa = pos(a), pb = pos(b)
    return { seg, x1: pa.x, y1: pa.y, x2: pb.x, y2: pb.y, live, ghost, rev: live ? live.dir === -1 : false }
}))
const arrows = computed(() => (fr.value?.frames ?? []).filter(f => !f.ghost).map(f => {
    const [from, to] = segEnds(f.seg, f.dir)
    const a = pos(from), b = pos(to)
    return {
        key: f.seg + f.dir,
        x: (a.x + b.x) / 2, y: (a.y + b.y) / 2,
        angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
        label: f.lines[0] ?? ''
    }
}))
const frameList = computed(() => (fr.value?.frames ?? []).map(f => {
    const [from, to] = segEnds(f.seg, f.dir)
    return { key: f.seg + f.dir + f.ghost, route: `${from} → ${to}`, ghost: f.ghost, lines: f.lines }
}))
const phaseOf = (i: number) =>
    sc.value ? sc.value.steps[i]?.phase ?? '' : httpSteps[i]?.phase ?? 'HTTP'
const phase = computed(() => phaseOf(index.value))
/** Opeenvolgende stappen met dezelfde fase, als snelkoppeling om heen te springen. */
const chips = computed(() => {
    const out: { label: string; start: number; end: number }[] = []
    for (let i = 0; i < total.value; i++) {
        const label = phaseOf(i)
        if (!label) continue
        const last = out[out.length - 1]
        if (last && last.label === label) last.end = i
        else out.push({ label, start: i, end: i })
    }
    return out.length > 1 ? out : []
})

/* ---------- HTTP: topologie en pakketlagen ---------- */
const httpPos = computed(() => httpDevices.find(d => d.id === http.value.at) ?? httpDevices[0])
const httpPrevious = computed(() => httpSteps[index.value - 1])
/** Kortste pad tussen twee apparaten, zodat ook een sprong over meer dan één kabel zichtbaar is. */
const pathLinks = (from: string, to: string): Set<string> => {
    const out = new Set<string>()
    if (from === to) return out
    const queue: string[][] = [[from]]
    const seen = new Set([from])
    while (queue.length) {
        const route = queue.shift()!
        const last = route[route.length - 1]
        if (last === to) {
            for (let i = 0; i < route.length - 1; i++) out.add([route[i], route[i + 1]].sort().join('|'))
            return out
        }
        for (const [a, b] of httpLinks) {
            const nxt = a === last ? b : b === last ? a : null
            if (nxt && !seen.has(nxt)) { seen.add(nxt); queue.push([...route, nxt]) }
        }
    }
    return out
}
const activeLinks = computed(() => pathLinks(httpPrevious.value?.at ?? http.value.at, http.value.at))
const linkActive = (l: [string, string]) => activeLinks.value.has([...l].sort().join('|'))
const httpLink = (l: [string, string]) => {
    const a = httpDevices.find(d => d.id === l[0])!, b = httpDevices.find(d => d.id === l[1])!
    return { x1: a.x, y1: a.y, x2: b.x, y2: b.y }
}
const statusLabel: Record<string, string> = { added: 'Toegevoegd', changed: 'Gewijzigd', removed: 'Verwijderd', kept: '' }
const sortedLayers = computed<Layer[]>(() => http.value.layers)
</script>

<template>
    <div ref="root" :class="['pw', 'is-' + scenario, { full }]" @keydown="onKey" aria-label="Animatie">
        <div class="pw-top">
            <div class="pw-tabs" role="tablist" aria-label="Scenario" :class="{ single: scenarios.length === 1 }">
                <button v-for="s in scenarios" :key="s.id" role="tab" :aria-selected="scenario === s.id"
                    :class="{ on: scenario === s.id }" :title="s.hint" @click="choose(s.id)">{{ s.label }}</button>
            </div>
            <div class="pw-top-right">
                <details class="pw-always">
                    <summary>Wat verandert onderweg</summary>
                    <ul v-if="sc">
                        <li v-for="n in sc.notes" :key="n.title"><i :class="['pw-dot', n.tone]" /><strong>{{ n.title }}</strong> {{ n.text }}</li>
                        <li v-if="sc.source" class="pw-note-small">{{ sc.source }}</li>
                    </ul>
                    <ul v-else>
                        <li><i class="pw-dot end" /><strong>Blijft gelijk:</strong> de payload, Destination IP, Destination port en het protocol.</li>
                        <li><i class="pw-dot hop" /><strong>Verandert bij elke hop:</strong> Source en Destination MAC, de FCS en de TTL (min 1 per router).</li>
                        <li><i class="pw-dot nat" /><strong>Verandert bij NAT:</strong> Source IP en Source port, één keer, op de router naar het internet.</li>
                        <li class="pw-note-small">Poortnummers van de switch en het adres van de ISP-router zijn voorbeeldwaarden.</li>
                    </ul>
                </details>
            <button class="pw-full-btn" :aria-pressed="full" @click="setFull(!full)">
                {{ full ? 'Sluiten (Esc)' : 'Volledig scherm' }}
            </button>
            </div>
        </div>

        <div class="pw-main">
            <!-- ===== Bovenaan: het netwerk, over de volle breedte ===== -->
            <template v-if="sc && fr">
            <svg class="pw-topo" :viewBox="`0 0 ${sc.viewBox[0]} ${sc.viewBox[1]}`" role="img" :aria-label="sc.label">
                <g v-for="c in cables" :key="c.seg">
                    <line :x1="c.x1" :y1="c.y1" :x2="c.x2" :y2="c.y2"
                        :class="['pw-cable', { live: c.live, ghost: !c.live && c.ghost, rev: c.rev }]" />
                </g>
                <g v-for="d in sc.devices" :key="d.id"
                    :class="['pw-node', d.kind, { current: fr.active.includes(d.id), ignore: fr.ignores.includes(d.id) }]">
                    <rect :x="d.x - 52" :y="d.y - 28" width="104" height="56" rx="10" />
                    <text :x="d.x" :y="d.y - 3" class="pw-label">{{ d.label }}</text>
                    <text :x="d.x" :y="d.y + 16" class="pw-sub">{{ d.sub }}</text>
                    <text v-if="fr.ignores.includes(d.id)" :x="d.x + 40" :y="d.y - 14" class="pw-cross">✕</text>
                </g>
                <g v-for="a in arrows" :key="a.key">
                    <g :transform="`translate(${a.x} ${a.y}) rotate(${a.angle})`">
                        <polygon points="-10,-8 10,0 -10,8" class="pw-arrow" />
                    </g>
                    <text :x="a.x" :y="a.y - 14" class="pw-frame-label">{{ a.label }}</text>
                </g>
            </svg>
            </template>
            <template v-else>
            <svg class="pw-topo" viewBox="0 0 900 180" role="img" aria-label="Netwerktopologie">
                        <g v-for="l in httpLinks" :key="l[0] + l[1]">
                            <line v-bind="httpLink(l)" :class="['pw-link', { active: linkActive(l) }]" />
                        </g>
                        <g v-for="d in httpDevices" :key="d.id" :class="['pw-node', d.kind, { current: d.id === http.at }]">
                            <rect :x="d.x - 56" :y="d.y - 27" width="112" height="54" rx="10" />
                            <text :x="d.x" :y="d.y - 3" class="pw-label">{{ d.label }}</text>
                            <text :x="d.x" :y="d.y + 17" class="pw-sub">{{ d.sub }}</text>
                        </g>
                        <g class="pw-packet" :style="{ transform: `translate(${httpPos.x - 76}px, ${httpPos.y}px)` }">
                            <rect x="-16" y="-10" width="32" height="20" rx="4" />
                            <text x="0" y="4" class="pw-packet-text">{{ http.layers.length ? 'pkt' : '-' }}</text>
                        </g>
                    </svg>
            </template>

            <div class="pw-lower" :style="lowerStyle">
            <!-- ===== Links: de reis ===== -->
            <div class="pw-left">
                <!-- Scenario met kabels en frames -->
                <template v-if="sc && fr">

                    <div class="pw-steprow">
                        <span>Stap {{ index + 1 }} van {{ total }}</span>
                        <span class="pw-osi">{{ phase }}</span>
                    </div>
                    <h4 class="pw-h">{{ fr.title }}</h4>
                    <p class="pw-text">{{ fr.text }}</p>

                    <div class="pw-cols">
                        <div>
                            <div class="pw-title">Op de kabel</div>
                            <div v-if="!frameList.length" class="pw-empty">Geen frame onderweg</div>
                            <div v-for="f in frameList" :key="f.key" :class="['pw-frame', { ghost: f.ghost }]">
                                <span class="pw-frame-route">{{ f.route }}<template v-if="f.ghost"> · vorige stap</template></span>
                                <template v-if="!f.ghost"><span v-for="(l, i) in f.lines" :key="i" :class="{ strong: i === 0 }">{{ l }}</span></template>
                            </div>
                        </div>
                        <div>
                            <div class="pw-title">Bij de apparaten</div>
                            <div v-if="!fr.notes.length" class="pw-empty">Geen bijzonderheden</div>
                            <div v-for="n in fr.notes" :key="n.device + n.tone" :class="['pw-note', n.tone]">
                                <strong>{{ n.device }}</strong>
                                <span v-for="(l, i) in n.lines" :key="i">{{ l }}</span>
                            </div>
                        </div>
                    </div>
                    <p class="pw-caption"><strong>Na deze stap:</strong> {{ fr.caption }}</p>
                </template>

                <!-- Scenario: HTTP-verzoek naar het internet -->
                <template v-else>

                    <div class="pw-steprow">
                        <span>Stap {{ index + 1 }} van {{ total }}</span>
                        <span class="pw-osi">{{ phase }}</span>
                        <span v-if="http.osi" class="pw-osi">{{ http.osi }}</span>
                    </div>
                    <h4 class="pw-h">{{ http.title }}</h4>
                    <p class="pw-text">{{ http.text }}</p>

                    <div class="pw-stack">
                        <div class="pw-title">Pakket op dit moment</div>
                        <div v-if="!sortedLayers.length" class="pw-empty">Nog geen pakket</div>
                        <div v-for="l in sortedLayers" :key="l.id + l.status" :class="['pw-layer', l.status, l.id]">
                            <div class="pw-layer-head">
                                <strong>{{ l.label }}</strong>
                                <span class="pw-osi">{{ l.osi }}</span>
                                <span v-if="statusLabel[l.status]" class="pw-badge">{{ statusLabel[l.status] }}</span>
                            </div>
                            <div class="pw-fields">
                                <span v-for="f in l.fields" :key="f.k" :class="['pw-field', f.kind, { changed: f.changed }]">
                                    <i class="pw-dot" />{{ f.k }}: <code>{{ f.v }}</code>
                                </span>
                            </div>
                        </div>
                    </div>
                </template>

            </div>

            <!-- ===== Rechts: de tabellen van alle apparaten, altijd zichtbaar ===== -->
            <section class="pw-tables" aria-label="Tabellen per apparaat">
                <div class="pw-tables-head">
                    <div class="pw-title">Tabellen per apparaat</div>
                    <div class="pw-tables-sub">Na stap {{ index + 1 }} · {{ rowCount }} regels</div>
                </div>
                <div class="pw-tgroups">
                    <div v-for="(band, bi) in tableBands" :key="bi" class="pw-band"
                        :style="{ flexGrow: Math.max(...band.map(g => g.reserve)) + 3, maxHeight: (Math.max(...band.map(g => g.reserve)) * 2.7 + 4) + 'em' }">
                        <div v-for="g in band" :key="g.kind" class="pw-tgroup" :style="{ flexGrow: g.grow }">
                            <div class="pw-tgroup-title">{{ g.title }} <small>{{ g.sub }}</small></div>
                            <div class="pw-cards" :style="{ '--n': g.tables.length }">
                                <div v-for="tb in g.tables" :key="tb.id"
                                    :class="['pw-card', deviceKind(tb.device), { active: deviceActive(tb.device) }]">
                                    <div class="pw-card-head">
                                        <span>{{ deviceName(tb.device) }}</span>
                                        <small>{{ rows[tb.id].length }}</small>
                                    </div>
                                    <div class="pw-grid" :style="{ '--c': tb.columns.length, '--r': g.reserve }" role="table">
                                        <div v-for="c in tb.columns" :key="c" class="pw-th" role="columnheader">{{ c }}</div>
                                        <template v-for="i in g.reserve" :key="i">
                                            <template v-if="rows[tb.id][i - 1]">
                                                <div v-for="(cell, j) in rows[tb.id][i - 1]" :key="j"
                                                    :class="['pw-td', rowKind(tb.id, rows[tb.id][i - 1])]" role="cell">{{ cell }}</div>
                                            </template>
                                            <template v-else>
                                                <div v-for="j in tb.columns.length" :key="j" class="pw-td ph" aria-hidden="true">·</div>
                                            </template>
                                        </template>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="pw-legend">
                    <span class="new">Nieuw</span>
                    <span class="refreshed">Ververst</span>
                    <span class="lookup">Opgezocht</span>
                    <span class="update">Gewijzigd</span>
                    <span class="remove">Verwijderd</span>
                    <span class="hint">← → stappen · F volledig scherm</span>
                </div>
            </section>
            </div>

            <div class="pw-controls">
                <button @click="reset" :disabled="index === 0">Reset</button>
                <button @click="prev" :disabled="index === 0">Vorige</button>
                <button @click="toggle">{{ playing ? 'Pauze' : 'Afspelen' }}</button>
                <button @click="next" :disabled="index === total - 1">Volgende</button>
                <button v-for="c in chips" :key="c.label" class="pw-chip" :class="{ on: index >= c.start && index <= c.end }"
                    @click="jump(c.start)">{{ c.label }} {{ c.start + 1 }}–{{ c.end + 1 }}</button>
                <div class="pw-dots">
                    <button v-for="i in total" :key="i" :class="{ on: i - 1 === index }" :aria-label="'Stap ' + i"
                        @click="jump(i - 1)" />
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* Vast formaat: de hele kaart heeft een vaste hoogte, zodat je niet hoeft te scrollen */
.pw { display: flex; flex-direction: column; --pw-fs: clamp(11px, calc((100vh - 96px) / 56), 22px); height: calc(var(--pw-fs) * 56); font-size: var(--pw-fs); margin: 1.5rem 0; padding: 14px; border: 1px solid var(--vp-c-divider); border-radius: 10px; background: var(--vp-c-bg-soft); outline: none; box-sizing: border-box; }
.pw:focus-visible { border-color: var(--vp-c-brand-1); }
.pw.full { position: fixed; left: 0; transform: none; width: 100vw; inset: 0; z-index: 200; height: 100vh; margin: 0; border-radius: 0; border: 0; padding: 18px 22px; background: var(--vp-c-bg); font-size: calc((100vh - 40px) / 56); }
.pw-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
.pw-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
.pw-tabs.single button { cursor: default; }
.pw-tabs button, .pw-full-btn { padding: 4px 12px; border-radius: 999px; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg); color: var(--vp-c-text-2); cursor: pointer; font-size: 0.929em; }
.pw-tabs button.on { background: var(--vp-c-brand-soft); border-color: var(--vp-c-brand-1); color: var(--vp-c-text-1); font-weight: 600; }
.pw-full-btn:hover { border-color: var(--vp-c-brand-1); color: var(--vp-c-text-1); }

@media (min-width: 960px) {
    /* Gebruik de beschikbare breedte van het scherm in plaats van de smalle tekstkolom */
    .pw:not(.full) { position: relative; left: 50%; transform: translateX(-50%); width: min(calc(100vw - var(--vp-sidebar-width) - 72px), 1800px); }
}
.pw-main { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; }
.pw-lower { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr); gap: 16px; }
.pw-left { display: flex; flex-direction: column; min-height: 0; min-width: 0; }
@media (max-width: 900px) {
    .pw { height: auto; }
    .pw-lower { grid-template-columns: 1fr; }
}

.pw-topo { width: 100%; height: auto; flex: 0 0 auto; max-height: 12em; margin: 0 auto; }
.pw-link { stroke: var(--vp-c-divider); stroke-width: 3; }
.pw-link.active { stroke: var(--vp-c-brand-1); stroke-dasharray: 8 6; animation: pw-dash 0.8s linear infinite; }
.pw-cable { stroke: var(--vp-c-divider); stroke-width: 3; }
.pw-cable.ghost { stroke: var(--vp-c-gray-2); stroke-width: 2; stroke-dasharray: 3 5; }
.pw-cable.live { stroke: var(--vp-c-yellow-1); stroke-width: 4; stroke-dasharray: 8 6; animation: pw-dash 0.8s linear infinite; }
.pw-cable.live.rev { animation-direction: reverse; }
@keyframes pw-dash { to { stroke-dashoffset: -14; } }
.pw-arrow { fill: var(--vp-c-yellow-1); }
.pw-frame-label { text-anchor: middle; font-size: 12px; font-weight: 600; fill: var(--vp-c-text-1); paint-order: stroke; stroke: var(--vp-c-bg-soft); stroke-width: 4px; }
.pw-cross { font-size: 16px; font-weight: 700; fill: var(--vp-c-red-1); }

.pw-node rect { fill: var(--vp-c-bg); stroke: var(--vp-c-divider); stroke-width: 2; }
.pw-node.switch rect { stroke: var(--vp-c-indigo-1); }
.pw-node.router rect { stroke: var(--vp-c-red-1); }
.pw-node.attacker rect { stroke: var(--vp-c-red-1); fill: var(--vp-c-red-soft); }
.pw-node.current rect { stroke: var(--vp-c-green-1); stroke-width: 4; fill: var(--vp-c-green-soft); }
.pw-node.ignore rect { stroke: var(--vp-c-red-1); stroke-dasharray: 5 4; }
.pw-label { text-anchor: middle; font-size: 17px; font-weight: 600; fill: var(--vp-c-text-1); }
.pw-sub { text-anchor: middle; font-size: 12px; fill: var(--vp-c-text-2); }
.pw-packet { transition: transform 0.6s ease; }
.pw-packet rect { fill: var(--vp-c-brand-1); }
.pw-packet-text { text-anchor: middle; font-size: 12px; fill: #fff; font-weight: 700; }

.pw-steprow { display: flex; gap: 8px; align-items: center; margin-top: 2px; font-size: 0.857em; color: var(--vp-c-text-2); }
.pw-h { margin: 1px 0 3px; font-size: 1.143em; line-height: 1.3; }
.pw-text { margin: 0 0 4px; font-size: 0.964em; line-height: 1.45; }
.pw-cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; flex: 1; min-height: 0; overflow: auto; align-content: start; }
.pw-frame, .pw-note { display: flex; flex-direction: column; padding: 4px 10px; margin-bottom: 4px; border-radius: 8px; border: 1px solid var(--vp-c-divider); border-left: 5px solid var(--vp-c-yellow-1); background: var(--vp-c-bg); font-size: 0.893em; line-height: 1.4; }
.pw-frame.ghost { border-left-color: var(--vp-c-gray-2); opacity: .6; }
.pw-frame .strong { font-weight: 600; }
.pw-frame-route { font-size: 0.786em; color: var(--vp-c-text-2); }
.pw-note { border-left-color: var(--vp-c-gray-2); }
.pw-note.hold { border-left-color: var(--vp-c-yellow-1); }
.pw-note.ignore { border-left-color: var(--vp-c-red-1); }
.pw-note.info { border-left-color: var(--vp-c-green-1); }
.pw-caption { margin: 4px 0 0; padding: 5px 10px; border-radius: 8px; background: var(--vp-c-default-soft); font-size: 0.893em; line-height: 1.4; flex: 0 0 auto; }

.pw-title { font-size: 0.786em; text-transform: uppercase; letter-spacing: .05em; color: var(--vp-c-text-2); margin-bottom: 4px; }
.pw-empty { padding: 6px 10px; border: 1px dashed var(--vp-c-divider); border-radius: 8px; color: var(--vp-c-text-2); font-size: 0.893em; }
.pw-osi { font-size: 0.786em; padding: 0 6px; border-radius: 4px; background: var(--vp-c-default-soft); color: var(--vp-c-text-2); }

.pw-stack { flex: 1; min-height: 0; overflow: auto; }
.pw-stack > .pw-title { display: none; }
.pw-layer { padding: 2px 8px; margin-bottom: 2px; border-radius: 8px; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg); border-left-width: 5px; }
.pw-layer { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 12px; }
.pw-layer-head { flex: 0 0 auto; }
.pw-fields { flex: 1 1 auto; }
.pw-layer.added { border-left-color: var(--vp-c-green-1); }
.pw-layer.changed { border-left-color: var(--vp-c-yellow-1); }
.pw-layer.removed { border-left-color: var(--vp-c-red-1); opacity: .65; text-decoration: line-through; }
.pw-layer.kept { border-left-color: var(--vp-c-gray-2); }
.pw-layer-head { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; font-size: 0.893em; line-height: 1.3; }
.pw-badge { font-size: 0.786em; margin-left: auto; color: var(--vp-c-text-2); }
.pw-fields { display: flex; flex-wrap: wrap; gap: 0 10px; margin-top: 1px; font-size: 0.786em; line-height: 1.4; color: var(--vp-c-text-2); }
.pw-field.changed { color: var(--vp-c-text-1); font-weight: 600; }
.pw-field.changed code { background: var(--vp-c-yellow-soft); }

.pw-controls { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; flex: 0 0 auto; }
.pw-controls > button { padding: 4px 12px; border-radius: 6px; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg); color: var(--vp-c-text-1); cursor: pointer; font-size: 0.929em; }
.pw-controls > button:hover:not(:disabled) { border-color: var(--vp-c-brand-1); }
.pw-controls > button:disabled { opacity: .4; cursor: default; }
.pw-controls > .pw-chip { border-radius: 999px; font-size: 0.857em; padding: 3px 10px; color: var(--vp-c-text-2); }
.pw-controls > .pw-chip.on { background: var(--vp-c-brand-soft); color: var(--vp-c-text-1); border-color: var(--vp-c-brand-1); }
.pw-dots { display: flex; gap: 4px; margin-left: auto; flex-wrap: wrap; }
.pw-dots button { width: 10px; height: 10px; padding: 0; border-radius: 50%; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg); cursor: pointer; }
.pw-dots button.on { background: var(--vp-c-brand-1); border-color: var(--vp-c-brand-1); }

/* Tabellen per apparaat: rechts, altijd zichtbaar */
.pw-tables { gap: .5em; display: flex; flex-direction: column; min-height: 0; min-width: 0; overflow: auto; padding-left: 14px; border-left: 1px solid var(--vp-c-divider); }
@media (max-width: 900px) { .pw-tables { padding-left: 0; border-left: 0; } }
.pw-tables-head { line-height: 1.2; display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.pw-tables-sub { font-size: 0.857em; color: var(--vp-c-text-2); margin-bottom: 2px; }

.pw-legend { display: flex; gap: 12px; font-size: 0.786em; margin-top: 0; color: var(--vp-c-text-2); flex-wrap: wrap; }
.pw-legend span::before { content: ''; display: inline-block; width: 9px; height: 9px; margin-right: 4px; border-radius: 2px; }
.pw-legend .new::before { background: var(--vp-c-green-1); }
.pw-legend .refreshed::before { border-bottom: 3px solid var(--vp-c-green-1); height: 6px; }
.pw-legend .update::before { background: var(--vp-c-yellow-1); }
.pw-legend .remove::before { background: var(--vp-c-red-1); }
.pw-legend .lookup::before { border-top: 2px solid var(--vp-c-text-2); border-bottom: 2px solid var(--vp-c-text-2); height: 5px; }
.pw-legend .hint { margin-left: auto; }
.pw-legend .hint::before { display: none; }
.pw-note-small { font-size: 0.786em; color: var(--vp-c-text-2); }

.pw-dot { display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; background: var(--vp-c-gray-2); }
.pw-dot.end, .pw-field.end .pw-dot { background: var(--vp-c-brand-1); }
.pw-dot.hop, .pw-field.hop .pw-dot { background: var(--vp-c-yellow-1); }
.pw-dot.nat, .pw-field.nat .pw-dot { background: var(--vp-c-red-1); }
.pw-always { position: relative; font-size: 0.9em; }
.pw-top-right { display: flex; align-items: center; gap: .5em; }
.pw-always summary { cursor: pointer; color: var(--vp-c-text-2); font-size: 0.857em; padding: .2em .8em; border: 1px solid var(--vp-c-divider); border-radius: 999px; background: var(--vp-c-bg); list-style: none; }
.pw-always summary::-webkit-details-marker { display: none; }
.pw-always ul { position: absolute; top: 2.2em; right: 0; z-index: 6; width: 30em; margin: 0; padding: .7em .9em; list-style: none; background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: .6em; box-shadow: var(--vp-shadow-3); }
.pw-always li { padding: 2px 0; line-height: 1.4; }
/* Tabellen per apparaat: vaste, uniforme kaarten. De maten volgen uit de volledig ingevulde stand en veranderen niet. */
.pw-tgroups { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-evenly; gap: .35em; }
.pw-band { flex: 1 1 0; min-height: 0; display: flex; gap: .7em; align-items: stretch; }
.pw-tgroup { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; }
.pw-tgroup-title { display: flex; align-items: baseline; gap: .6em; font-size: .72em; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; color: var(--vp-c-text-2); margin-bottom: .2em; line-height: 1.2; }
.pw-tgroup-title small { text-transform: none; letter-spacing: 0; font-weight: 400; opacity: .8; }
.pw-cards { flex: 1; display: grid; grid-template-columns: repeat(var(--n, 1), minmax(0, 1fr)); gap: .5em; }
.pw-card { --accent: var(--vp-c-gray-1); display: flex; flex-direction: column; min-width: 0; padding: .2em .55em .25em; background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-top: .24em solid var(--accent); border-radius: .55em; }
.pw-card.switch { --accent: var(--vp-c-indigo-1); }
.pw-card.router { --accent: var(--vp-c-red-1); }
.pw-card.attacker { --accent: var(--vp-c-red-1); }
.pw-card.active { box-shadow: 0 0 0 2px var(--vp-c-green-1); }
.pw-card-head { display: flex; justify-content: space-between; align-items: baseline; gap: .5em; font-weight: 700; font-size: .95em; line-height: 1.15; }
.pw-card-head small { font-weight: 400; color: var(--vp-c-text-2); font-size: .8em; }
.pw-grid { flex: 1; display: grid; grid-template-columns: repeat(var(--c), auto); justify-content: space-between; column-gap: .5em; grid-template-rows: auto repeat(var(--r), minmax(1.38em, 1fr)); margin-top: .15em; font-size: .8em; }
.pw-th { padding: 0 .3em; font-weight: 600; font-size: .85em; line-height: 1.5; color: var(--vp-c-text-2); border-bottom: 1px solid var(--vp-c-divider); }
.pw-td { display: flex; align-items: center; padding: 0 .3em; font-family: var(--vp-font-family-mono); border-bottom: 1px solid var(--vp-c-divider); white-space: nowrap; }
.pw.is-lab .pw-grid { font-size: .98em; }
.pw.is-lab .pw-card-head { font-size: 1.1em; }
.pw-td.ph { color: var(--vp-c-text-3); opacity: .5; }
.pw-td.new { background: var(--vp-c-green-soft); font-weight: 600; }
.pw-td.update { background: var(--vp-c-yellow-soft); font-weight: 600; }
.pw-td.remove { background: var(--vp-c-red-soft); text-decoration: line-through; opacity: .85; }
.pw-td.refreshed { box-shadow: inset 0 -2px 0 var(--vp-c-green-1); }
.pw-td.lookup { background: var(--vp-c-default-soft); box-shadow: inset 0 2px 0 var(--accent), inset 0 -2px 0 var(--accent); }
</style>
