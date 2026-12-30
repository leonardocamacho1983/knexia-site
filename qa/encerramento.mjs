import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

test('Preserva a pauta e o texto editado ao voltar do WhatsApp', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(6000)
  const origem = 'https://kinexia.test'
  const pauta = 'Quais pedidos precisam de uma segunda conferência?'
  const teste = 'Compare os pedidos devolvidos com os aprovados na primeira análise.'
  let chamadas = 0

  // A página só pode carregar o build local e a resposta fictícia.
  await page.context().route('**/*', route => {
    const { origin, pathname } = new URL(route.request().url())
    if (origin !== origem) return route.abort()
    if (pathname === '/api/conversa') {
      chamadas++
      return route.fulfill({ json: {
        leitura: 'Há retrabalho na conferência.', pergunta: '', pauta, teste,
        ideias: ['Sinalizar divergências.', 'Conferir falsos alertas.'],
        briefing: 'Quero reduzir as devoluções.'
      } })
    }
    return route.fulfill({ path: 'dist/' + (pathname === '/' ? 'index.html' : pathname.slice(1)) })
  })
  await page.addInitScript(() => {
    window.saidas = []
    document.addEventListener('click', event => {
      const link = event.target.closest('a')
      if (link?.hostname !== 'wa.me') return
      event.preventDefault()
      window.saidas.push(link.href)
    }, true)
  })
  await page.goto(origem)
  await page.fill('#note', 'Há pedidos que precisam de três conferências.')
  await page.click('#next')
  await page.click('#especialista')
  await page.fill('#nomeIgor', 'Ana Silva')
  await page.click('.revisar summary')
  const texto = (await page.inputValue('#briefing')) + '\nPedidos & devoluções'
  await page.fill('#briefing', texto)
  await page.press('#nomeIgor', 'Enter')
  assert.equal(await page.innerText('#pautaFinal'), pauta)
  assert.equal(page.url(), origem + '/?pagina=proximo-passo')
  await page.click('.desfecho summary')
  assert.equal(await page.innerText('.desfecho details p'), teste)
  await page.click('#reabrirWhatsApp')
  const links = await page.evaluate(() => window.saidas)
  assert.equal(links.length, 2)
  assert.equal(links[0], links[1])
  assert.equal(new URL(links[0]).searchParams.get('text'), texto)
  await page.click('#revisarContato')
  assert(await page.isVisible('#briefing'))
  assert.equal(await page.inputValue('#briefing'), texto)
  await page.click('#handoff button')
  await page.click('#voltarInicio')
  assert.equal(await page.inputValue('#note'), '')
  await page.goBack()
  await page.waitForSelector('#note')
  assert.equal(await page.evaluate(() => window.saidas.length), 3)
  assert.equal(chamadas, 1)
  await page.goto(origem + '/?pagina=proximo-passo')
  assert.equal(await page.inputValue('#note'), '')
  assert.equal(await page.evaluate(() => window.saidas.length), 0)
})
