<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { isResult, nodes, start } from './decision-tree-data'
import type { Question, Result } from './decision-tree-data'

/** Het pad dat de gebruiker volgt: elke beantwoorde vraag met zijn antwoord. */
const trail = ref<{ id: string; answer: 'ja' | 'nee' }[]>([])
const current = ref<string>(start)
const shell = ref(0)

const node = computed(() => nodes[current.value])
const question = computed(() => (isResult(node.value) ? null : (node.value as Question)))
const result = computed(() => (isResult(node.value) ? (node.value as Result) : null))

const answer = (a: 'ja' | 'nee') => {
    const q = question.value
    if (!q) return
    trail.value.push({ id: q.id, answer: a })
    current.value = a === 'ja' ? q.yes : q.no
    shell.value = 0
}
const back = () => {
    const last = trail.value.pop()
    if (last) { current.value = last.id; shell.value = 0 }
}
const restart = () => { trail.value = []; current.value = start; shell.value = 0 }
const qOf = (id: string) => nodes[id] as Question
const step = computed(() => trail.value.length + 1)
</script>

<template>
    <div class="dt" aria-live="polite">
        <ol v-if="trail.length" class="dt-trail" aria-label="Je pad">
            <li v-for="t in trail" :key="t.id">
                <span class="dt-layer">{{ qOf(t.id).layer }}</span>
                <span class="dt-q">{{ qOf(t.id).question }}</span>
                <span :class="['dt-a', t.answer]">{{ t.answer === 'ja' ? 'Ja' : 'Nee' }}</span>
            </li>
        </ol>

        <div v-if="question" class="dt-card">
            <div class="dt-meta"><span class="dt-step">Vraag {{ step }}</span><span class="dt-layer">{{ question.layer }}</span></div>
            <h3>{{ question.question }}</h3>
            <p class="dt-hint">{{ question.hint }}</p>
            <div class="dt-cmds">
                <div class="dt-tabs" role="tablist">
                    <button v-for="(c, i) in question.cmds" :key="c.label" role="tab" :aria-selected="shell === i"
                        :class="{ on: shell === i }" @click="shell = i">{{ c.label }}</button>
                </div>
                <pre><code>{{ question.cmds[shell].text }}</code></pre>
            </div>
            <div class="dt-actions">
                <button class="yes" @click="answer('ja')">Ja</button>
                <button class="no" @click="answer('nee')">Nee</button>
                <button v-if="trail.length" class="ghost" @click="back">Een stap terug</button>
            </div>
        </div>

        <div v-else-if="result" class="dt-card dt-result">
            <div class="dt-meta"><span class="dt-step">Uitkomst</span><span class="dt-layer">{{ result.layer }}</span></div>
            <h3>{{ result.result }}</h3>
            <p>{{ result.text }}</p>
            <div class="dt-next">
                <strong>Wat je nu doet</strong>
                <ul><li v-for="n in result.next" :key="n">{{ n }}</li></ul>
            </div>
            <div class="dt-links">
                <a v-for="l in result.links" :key="l.href" :href="withBase(l.href)">{{ l.text }}</a>
            </div>
            <div class="dt-actions">
                <button class="ghost" @click="back">Een stap terug</button>
                <button class="yes" @click="restart">Opnieuw beginnen</button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.dt { margin: 1.5rem 0; }
.dt-trail { list-style: none; margin: 0 0 12px; padding: 0; display: grid; gap: 6px; }
.dt-trail li { display: flex; gap: 10px; align-items: baseline; flex-wrap: wrap; padding: 6px 12px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); font-size: 14px; }
.dt-layer { font-size: 12px; padding: 0 8px; border-radius: 999px; background: var(--vp-c-default-soft); color: var(--vp-c-text-2); }
.dt-q { flex: 1; }
.dt-a { font-weight: 700; font-size: 13px; }
.dt-a.ja { color: var(--vp-c-green-1); }
.dt-a.nee { color: var(--vp-c-red-1); }
.dt-card { padding: 18px 20px; border: 1px solid var(--vp-c-divider); border-left: 6px solid var(--vp-c-brand-1); border-radius: 10px; background: var(--vp-c-bg-soft); }
.dt-result { border-left-color: var(--vp-c-green-1); }
.dt-meta { display: flex; gap: 10px; align-items: center; margin-bottom: 4px; font-size: 13px; color: var(--vp-c-text-2); }
.dt-card h3 { margin: 4px 0 6px; font-size: 20px; line-height: 1.3; border: 0; padding: 0; }
.dt-card p { margin: 6px 0; line-height: 1.6; }
.dt-hint { color: var(--vp-c-text-2); }
.dt-tabs { display: flex; gap: 6px; margin-top: 10px; }
.dt-tabs button { padding: 3px 12px; border-radius: 999px; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg); color: var(--vp-c-text-2); cursor: pointer; font-size: 13px; }
.dt-tabs button.on { background: var(--vp-c-brand-soft); border-color: var(--vp-c-brand-1); color: var(--vp-c-text-1); font-weight: 600; }
.dt-cmds pre { margin: 6px 0 0; padding: 10px 14px; border-radius: 8px; background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); overflow-x: auto; }
.dt-cmds code { font-size: 13px; background: transparent; }
.dt-actions { display: flex; gap: 10px; margin-top: 16px; flex-wrap: wrap; }
.dt-actions button { padding: 8px 22px; border-radius: 8px; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg); color: var(--vp-c-text-1); cursor: pointer; font-size: 15px; font-weight: 600; }
.dt-actions .yes { background: var(--vp-c-green-soft); border-color: var(--vp-c-green-1); }
.dt-actions .no { background: var(--vp-c-red-soft); border-color: var(--vp-c-red-1); }
.dt-actions .ghost { font-weight: 400; color: var(--vp-c-text-2); }
.dt-actions button:hover { border-color: var(--vp-c-brand-1); }
.dt-next { margin-top: 10px; }
.dt-next ul { margin: 4px 0 0; padding-left: 20px; }
.dt-links { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 12px; }
.dt-links a { padding: 3px 12px; border-radius: 999px; border: 1px solid var(--vp-c-divider); font-size: 13px; text-decoration: none; }
</style>
