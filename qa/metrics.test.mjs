import test from 'node:test'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { score, waitForPort } from './lab.mjs'
import { difference } from './browser.mjs'

test('Lighthouse aguarda a porta completa do Chromium e limita a espera', async t => {
  const profile = mkdtempSync(join(tmpdir(), 'knexia-port-'))
  t.after(() => rmSync(profile, { recursive: true, force: true }))
  const file = join(profile, 'DevToolsActivePort')
  const port = waitForPort(profile)
  writeFileSync(file, '42')
  await assert.rejects(waitForPort(profile, 1), /Porta local/)
  writeFileSync(file, '42819\n/devtools/browser/teste')
  assert.equal(await port, 42819)
})

test('Lighthouse avisa sobre regressões e sinaliza medições ausentes', () => {
  const lhr = {
    categories: { performance: { score: 0.94 }, accessibility: { score: 1 }, seo: { score: 1 }, 'best-practices': { score: 1 } },
    audits: { 'largest-contentful-paint': { numericValue: 2500 }, 'cumulative-layout-shift': { numericValue: 0.11 } },
  }
  const results = {}
  score(lhr, (state, name) => { results[name] = state })
  assert.equal(results.performance, 'alerta')
  assert.equal(results.accessibility, 'ok')
  assert.equal(results['LCP (ms)'], 'ok')
  assert.equal(results.CLS, 'alerta')
  assert.equal(results['TBT (ms)'], 'pendente')
  assert.throws(() => score({ runtimeError: {} }, () => {}))
})

test('comparação visual detecta alterações e preserva a referência', () => {
  const img = new PNG({ width: 10, height: 10 })
  img.data.fill(255)
  const before = PNG.sync.write(img)
  assert.equal(difference(before, before), 0)
  for (let i = 0; i < 100; i++) img.data.fill(0, i * 4, i * 4 + 3)
  assert.equal(difference(before, PNG.sync.write(img)), 100)
})
