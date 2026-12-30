import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

test('publica a home indexável, prévia social e a rota de análise', () => {
  const ler = path => readFileSync('dist/' + path, 'utf8')
  const html = ler('index.html')
  assert.match(html, /data-static data-ia/)
  assert.match(html, /rel="canonical" href="https:\/\/kinexia.com.br\/"/)
  assert.doesNotMatch(html, /noindex|nofollow|@base@/)
  assert.match(ler('robots.txt'), /kinexia.com.br\/sitemap.xml/)
  assert.match(ler('sitemap.xml'), /<loc>https:\/\/kinexia.com.br\/<\/loc>/)
  assert.match(ler('site.js'), /\/api\/conversa/)
  assert.doesNotMatch(ler('site.js'), /VERCEL_OIDC_TOKEN|AI_GATEWAY_API_KEY/)
  for (const [, name] of (html + ler('estilo.css') + ler('site.js')).matchAll(/assets\/([a-z0-9-]+\.(?:woff2|jpg|svg))/g)) {
    assert.ok(existsSync('dist/assets/' + name), name)
  }
})
