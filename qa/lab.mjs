import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { chromium } from 'playwright'
import lighthouse from 'lighthouse'
import desktop from 'lighthouse/core/config/desktop-config.js'
import agents from 'lighthouse/core/config/agentic-browsing-config.js'

const goals = { performance: 95, accessibility: 100, 'best-practices': 100, seo: 100 }
const budgets = {
  'largest-contentful-paint': ['LCP (ms)', 2500],
  'cumulative-layout-shift': ['CLS', 0.1],
  'total-byte-weight': ['Transferência (bytes)', 1_500_000],
  'total-blocking-time': ['TBT (ms)', 200],
  'first-contentful-paint': ['FCP (ms)', 1800],
}

export function score(lhr, record) {
  if (!lhr || lhr.runtimeError) throw new Error('Lighthouse sem medição válida')
  for (const [key, min] of Object.entries(goals)) {
    const value = lhr.categories[key]?.score
    if (!Number.isFinite(value)) throw new Error('Sem nota para ' + key)
    const points = Math.round(100 * value)
    record(points < min ? 'alerta' : 'ok', key, points + '/100 · meta ≥ ' + min)
  }
  for (const [key, [name, limit]] of Object.entries(budgets)) {
    const value = lhr.audits[key]?.numericValue
    if (!Number.isFinite(value)) record('pendente', name, 'sem medição')
    else record(value > limit ? 'alerta' : 'ok', name, Number(value.toFixed(3)) + ' · meta ≤ ' + limit)
  }
  for (const item of lhr.audits['resource-summary']?.details?.items ?? []) {
    if (['script', 'image', 'font', 'stylesheet'].includes(item.resourceType)) {
      record('info', item.resourceType, Math.round(item.transferSize / 1024) + ' KiB')
    }
  }
  for (const ref of lhr.categories['agentic-browsing']?.auditRefs ?? []) {
    const audit = lhr.audits[ref.id]
    if (Number.isFinite(audit?.score)) record('info', 'Agentes · ' + ref.id, audit.score)
  }
}

// O contexto pode ficar pronto antes de o Chromium gravar a porta do DevTools.
export async function waitForPort(profile, timeout = 5000) {
  const file = join(profile, 'DevToolsActivePort')
  const deadline = Date.now() + timeout
  do {
    try {
      const match = /^(\d+)\r?\n/.exec(readFileSync(file, 'utf8'))
      const port = Number(match?.[1])
      if (port > 0 && port <= 65535) return port
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
    await wait(50)
  } while (Date.now() < deadline)
  throw new Error('Porta local do Chromium indisponível')
}

export async function lab(url, add) {
  // O mesmo navegador usado pelo Playwright abre uma porta local temporária para o Lighthouse.
  const profile = mkdtempSync(join(tmpdir(), 'knexia-lh-'))
  let chrome
  try {
    chrome = await chromium.launchPersistentContext(profile, {
      args: ['--remote-debugging-port=0', '--remote-debugging-address=127.0.0.1'],
    })
    const port = await waitForPort(profile)
    for (const device of ['mobile', 'desktop']) {
      const config = device === 'desktop' ? desktop : agents
      const { lhr } = await lighthouse(url, { port, logLevel: 'error', output: 'json' }, config)
      score(lhr, (level, name, value) => add(level, device + ' · ' + name, value))
    }
  } finally {
    await chrome?.close()
    rmSync(profile, { recursive: true, force: true })
  }
}
