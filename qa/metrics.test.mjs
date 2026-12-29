import test from 'node:test'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
import { score } from './lab.mjs'
import { difference } from './browser.mjs'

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
