import { chromium, firefox, webkit } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { PNG } from 'pngjs'
import pixelmatch from 'pixelmatch'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

function inspect() {
  const content = selector => document.querySelector(selector)?.content?.trim()
  const schemas = [...document.querySelectorAll('script[type="application/ld+json"]')]
  let invalid = 0
  for (const node of schemas) {
    try { JSON.parse(node.textContent) } catch { invalid++ }
  }
  const links = new Set()
  let anchors = 0
  for (const a of document.querySelectorAll('a[href]')) {
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin || url.search || url.protocol !== location.protocol) continue
    if (url.pathname === location.pathname) {
      if (url.hash && !document.getElementById(decodeURIComponent(url.hash.slice(1)))) anchors++
    } else links.add(url.pathname)
  }
  const text = document.body.innerText.trim()
  return {
    ttfb: performance.getEntriesByType('navigation')[0]?.responseStart,
    title: !!document.title.trim(), lang: !!document.documentElement.lang,
    visible: !!text && !document.querySelector('vite-error-overlay, nextjs-portal [data-nextjs-dialog-overlay]'),
    h1: [...document.querySelectorAll('h1')].filter(h => h.innerText.trim()).length,
    description: !!content('meta[name="description"]'), viewport: !!content('meta[name="viewport"]'),
    noindex: /noindex|none/i.test(content('meta[name="robots"]') || ''),
    canonical: !!document.querySelector('link[rel="canonical"][href]'),
    social: !!(content('meta[property="og:title"]') && content('meta[property="og:image"]')),
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
    images: [...document.images].filter(img => img.complete && !img.naturalWidth).length,
    schema: schemas.length, invalid, anchors, links: [...links],
    questions: [...document.querySelectorAll('h2,h3,summary')].filter(h => h.textContent.includes('?')).length,
    sources: document.querySelectorAll('article cite,article a[href^="https"],[rel="author"],article time').length,
    placeholders: /lorem ipsum|\bTODO\b|\[inserir texto\]/i.test(text),
    forms: document.forms.length,
    motion: document.getAnimations().filter(a => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity).length,
  }
}

async function checkLinks(page, links, add) {
  const subset = links.slice(0, 30)
  for (const path of subset) {
    const target = new URL(page.url())
    target.pathname = path
    const response = await page.request.head(target.href, { timeout: 6000, maxRedirects: 0 }).catch(() => null)
    const code = response?.status()
    if ([404, 410].includes(code)) add('bloqueio', 'Link interno', path + ' · HTTP ' + code)
    else if (!code || code >= 400) add('alerta', 'Link sem confirmação', path + ' · ' + (code || 'timeout'))
    await response?.dispose()
  }
  add('info', 'Links internos consultados', subset.length + '/' + links.length)
}

export function difference(actual, reference) {
  const a = PNG.sync.read(actual)
  const b = PNG.sync.read(reference)
  const { width, height } = a
  if (width !== b.width || height !== b.height) return 100
  return 100 * pixelmatch(a.data, b.data, null, width, height, { threshold: 0.12 }) / (width * height)
}

async function checkPage(page, tag, { url, out, demo, production }, add) {
  let errors = 0
  const trackers = new Set()
  page.on('pageerror', () => errors++)
  page.on('console', msg => { if (msg.type() === 'error') errors++ })
  page.on('request', req => {
    const host = new URL(req.url()).hostname
    if (/(^|\.)(google-analytics\.com|googletagmanager\.com|connect\.facebook\.net|posthog\.com)$/.test(host)) trackers.add(host)
  })
  const response = await page.goto(url, { waitUntil: 'load', timeout: 30000 })
  if (response?.status() !== 200) throw new Error('HTTP ' + response?.status())
  if (production && !page.url().startsWith('https://')) throw new Error('Redirecionamento sem HTTPS')
  await page.evaluate(() => document.fonts.ready)
  const d = await page.evaluate(inspect)
  const check = (ok, label, severity = 'bloqueio') => add(ok ? 'ok' : severity, tag + ' · ' + label, ok ? 'OK' : 'Verificar')
  check(d.visible && d.title, 'Conteúdo e título')
  check(!d.overflow, 'Largura sem rolagem horizontal')
  check(!d.images, 'Imagens carregadas')
  check(!d.motion, 'Movimento reduzido', 'alerta')
  if (d.ttfb > 0) add(d.ttfb > 800 ? 'alerta' : 'ok', tag + ' · TTFB (ms)', Math.round(d.ttfb) + ' · meta ≤ 800')
  if (tag === 'mobile') {
    check(d.h1 === 1, 'H1 único')
    check(d.lang && d.viewport, 'Idioma e viewport')
    check(d.description, 'Descrição')
    check(d.canonical, 'URL canônica', 'alerta')
    check(d.social, 'Prévia social', 'alerta')
    check(!d.placeholders, 'Texto provisório')
    if (d.schema) check(!d.invalid, 'Sintaxe JSON-LD')
    check(d.schema, 'Dados estruturados', 'alerta')
    check(!d.anchors, 'Âncoras internas')
    add('info', 'Conteúdo para revisão humana', d.questions + ' perguntas · ' + d.sources + ' sinais de fontes/autoria')
    add('info', 'Formulários encontrados, sem envio', d.forms)
    if (production) {
      const headers = response.headers()
      check(!d.noindex && !/noindex|none/i.test(headers['x-robots-tag'] || ''), 'Sem noindex em produção')
      for (const key of ['strict-transport-security', 'content-security-policy', 'x-content-type-options']) {
        check(headers[key], key, 'alerta')
      }
    }
    await checkLinks(page, d.links, add)
    add(trackers.size ? 'alerta' : 'info', 'Domínios de medição antes da interação', [...trackers].join(', ') || 'Nenhum identificado')
  }
  if (tag === 'mobile' || tag === 'desktop') {
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
    for (const v of violations) {
      add(['serious','critical'].includes(v.impact) ? 'bloqueio' : 'alerta', tag + ' · axe ' + v.id, v.nodes.length + ' ocorrência(s)')
    }
    if (!violations.length) add('ok', tag + ' · axe', 'Nenhuma violação detectada')
    const image = await page.screenshot({ path: join(out, tag + '.png'), animations: 'disabled' })
    const ref = new URL('./baseline/' + tag + '.png', import.meta.url)
    if (!demo && !production && existsSync(ref)) {
      const pct = difference(image, readFileSync(ref))
      add(pct > 1 ? 'alerta' : 'ok', tag + ' · diferença visual', pct.toFixed(2) + '%')
    } else if (!demo) add('pendente', tag + ' · comparação visual', 'Revisar captura')
  }
  if (demo && new URL(url).pathname === '/') {
    await page.locator('summary').click()
    await page.locator('details[open] p').waitFor({ state: 'visible', timeout: 3000 })
  }
  check(!errors, 'Sem erros de JavaScript ou console')
}

export async function scan(options, record, quick = false) {
  const plans = quick ? [[chromium, ['mobile']]] :
    [[chromium, ['mobile', 'desktop']], [firefox, ['firefox']], [webkit, ['webkit']]]
  for (const [engine, tags] of plans) {
    const browser = await engine.launch()
    try {
      for (const tag of tags) {
        const context = await browser.newContext({
          viewport: tag === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 },
          reducedMotion: 'reduce', locale: 'pt-BR',
        })
        try {
          await checkPage(await context.newPage(), tag, options, record)
        } catch (error) {
          record('bloqueio', tag + ' · execução', error.message.split('\n')[0])
        } finally { await context.close() }
      }
    } finally { await browser.close() }
  }
}
