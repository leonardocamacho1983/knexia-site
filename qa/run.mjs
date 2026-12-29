import { createServer } from 'node:http'
import { once } from 'node:events'
import { existsSync, mkdirSync, mkdtempSync, writeFileSync, appendFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import sirv from 'sirv'
import { scan } from './browser.mjs'
import { lab } from './lab.mjs'
import { fixture } from './fixture.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const mode = process.argv[2] || 'build'
const demo = mode === 'demo'
const production = mode === 'public'
if (!['build', 'demo', 'public'].includes(mode)) throw new Error('Use build, demo ou public')
const base = process.env.QA_OUTPUT || mkdtempSync(join(tmpdir(), 'knexia-qa-'))
const out = join(base, mode)
mkdirSync(out, { recursive: true })
const results = []
const add = (level, name, value) => results.push({ level, name, value })
let server

async function target() {
  if (production) {
    if (!process.env.QA_SITE_URL) return null
    const url = new URL(process.env.QA_SITE_URL)
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
      throw new Error('QA_SITE_URL precisa ser uma URL HTTPS pública sem credenciais ou parâmetros')
    }
    return url.href
  }
  const folder = ['dist', 'out', 'build', 'public'].find(dir => existsSync(join(root, dir, 'index.html')))
  if (!demo && !folder) {
    if (existsSync(join(root, 'package.json'))) throw new Error('Build sem HTML estático. Configure a execução do servidor do site no QA.')
    return null
  }
  server = createServer(demo ? fixture : sirv(join(root, folder), { dev: true }))
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  return 'http://127.0.0.1:' + server.address().port + '/'
}

async function verifyFailure(options) {
  const caught = []
  await scan({ ...options, out: join(out, 'controle'), url: options.url + 'falha' },
    (level, name) => { if (level === 'bloqueio') caught.push(name) }, true)
  for (const expected of ['H1 único', 'Link interno', 'Largura sem rolagem', 'axe button-name']) {
    if (!caught.some(name => name.includes(expected))) throw new Error('Falha não detectada no teste de controle: ' + expected)
    add('ok', 'Falha simulada detectada', expected)
  }
}

async function discovery(url) {
  for (const [path, pattern] of [['/robots.txt', /user-agent\s*:/i], ['/sitemap.xml', /<(urlset|sitemapindex)\b/i]]) {
    try {
      const res = await fetch(new URL(path, url), { signal: AbortSignal.timeout(10000) })
      const text = await res.text()
      const valid = res.ok && pattern.test(text)
      add(valid ? 'ok' : 'alerta', path, valid ? 'Encontrado' : 'Revisar conteúdo ou acesso')
    } catch { add('alerta', path, 'Indisponível') }
  }
}

const label = { demo: 'Autoteste com página fictícia', build: 'Site compilado', public: 'Página pública' }[mode]
try {
  const url = await target()
  if (url) {
    const options = { demo, production, out, url }
    await scan(options, add)
    if (demo) await verifyFailure(options)
    await discovery(url)
    await lab(url, add)
    if (!demo) {
      add('pendente', 'Dados reais', 'INP, conversões, menções e citações dependem de dados externos')
      add('pendente', 'Revisão humana', 'Conteúdo, consistência da marca, fontes, acessibilidade e consentimento')
    }
  } else {
    add('pendente', label, production ? 'QA_SITE_URL ainda não configurada' : 'Site ainda sem build')
  }
} catch (error) {
  add('bloqueio', 'Execução', error.message.split('\n')[0])
} finally {
  server?.close()
  server?.closeAllConnections()
}

const blockers = results.filter(r => r.level === 'bloqueio')
const warnings = results.filter(r => r.level === 'alerta')
const state = blockers.length ? 'Bloqueado' : results.every(r => r.level === 'pendente') ? 'Pendente' :
  warnings.length ? 'Com alertas' : 'Sem bloqueios'
const icons = { bloqueio: '🔴', alerta: '🟡', ok: '🟢', info: 'ℹ️', pendente: '⏳' }
const escape = value => String(value).replace(/[|<>\n\r\[\]]/g, ' ').replace(/@/g, '＠').slice(0, 200)
const report = [
  '## ' + label + ' — ' + state, '',
  blockers.length + ' bloqueio(s) · ' + warnings.length + ' alerta(s)', '',
  '| Estado | Verificação | Resultado |', '|---|---|---|',
  ...results.map(r => '| ' + icons[r.level] + ' ' + r.level + ' | ' + escape(r.name) + ' | ' + escape(r.value) + ' |'), '',
].join('\n')
writeFileSync(join(out, 'report.md'), report)
writeFileSync(join(out, 'report.json'), JSON.stringify({ mode, date: new Date(), state, results }, null, 2))
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n')
console.log(report, '\nRelatório em', out)
if (blockers.length) process.exitCode = 1
