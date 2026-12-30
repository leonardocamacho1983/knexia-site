import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

test('A Escuta acompanha cada resposta e respeita a saída da conversa', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })
  page.setDefaultTimeout(6000)
  const origem = 'https://kinexia.test'
  const erros = []
  page.on('pageerror', erro => erros.push(erro.message))
  const analise = {
    leitura: 'Parte do prazo pode ser espera por dados do pedido.',
    pergunta: 'Vocês já tentaram usar IA no orçamento?',
    ideias: ['Conferir o pedido na entrada.', 'Avisar o vendedor se faltar uma medida.'],
    teste: 'Compare os prazos de pedidos completos e incompletos.',
    pauta: 'Quais dados faltam quando o orçamento demora?'
  }

  // Cada resposta fica retida até o teste liberá-la, sem depender da duração da animação.
  const respostas = Array.from({ length: 4 }, () => Promise.withResolvers())
  const turnos = []
  await page.context().route('**/*', async route => {
    const req = route.request()
    const { origin, pathname } = new URL(req.url())
    if (origin !== origem) return route.abort()
    if (pathname === '/api/conversa') {
      const resposta = respostas[turnos.length]
      turnos.push(req.postDataJSON().turnos.length)
      return resposta ? route.fulfill(await resposta.promise) : route.abort()
    }
    return route.fulfill({ path: 'dist/' + (pathname === '/' ? 'index.html' : pathname.slice(1)) })
  })
  const escuta = page.locator('.escuta')
  const arte = escuta.locator('canvas[aria-hidden="true"]')
  async function verificarEspera(texto) {
    assert.equal((await escuta.getByRole('status').innerText()).trim(), texto)
    await arte.waitFor({ state: 'visible' })
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }

  await page.goto(origem)
  await page.fill('#note', 'Demoramos três dias para enviar o orçamento.')
  await page.click('#next')
  await verificarEspera('Lendo seu desafio…')
  respostas[0].resolve({ json: analise })
  assert.equal(await page.innerText('#questao', { timeout: 1500 }), analise.pergunta)
  assert.equal(await escuta.count(), 0)
  assert.equal(await page.locator('#dialogo .fala').count(), 0)
  assert.equal(await page.innerText('#ideias'), 'Ver uma ideia agora')
  await page.click('#ideias')
  assert.equal(await page.innerText('.conclusao .fala'), analise.leitura)
  assert.match(await page.innerText('.topoMesa .mono'), /pauta com o igor/i)
  await page.click('#continuar')
  assert.equal(await page.innerText('#questao'), analise.pergunta)
  assert.deepEqual(turnos, [1])

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.fill('#livre', 'Ainda não. Falta a medida da peça em muitos pedidos.')
  await page.press('#livre', 'Enter')
  await verificarEspera('Lendo sua resposta…')
  await page.waitForFunction(() => {
    const canvas = document.querySelector('.escuta canvas')
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    return pixels.some(valor => valor > 0)
  })
  assert(await arte.evaluate(async canvas => {
    const quadro = () => new Promise(resolve => requestAnimationFrame(() => resolve(canvas.toDataURL())))
    const primeiro = await quadro()
    return primeiro === await quadro()
  }), 'O desenho deve ficar estático com movimento reduzido')
  respostas[1].resolve({ json: { ...analise, pergunta: '' } })
  assert.equal(await page.innerText('.conclusao h1', { timeout: 1500 }), analise.pauta)
  assert.equal(await escuta.count(), 0)

  await page.click('#resetar')
  await page.fill('#note', 'Precisamos evitar conflitos de reserva.')
  await page.click('#next')
  await verificarEspera('Lendo seu desafio…')
  respostas[2].resolve({ status: 503, json: {} })
  await page.waitForSelector('#retry')
  assert.equal(await escuta.count(), 0)
  await page.click('#retry')
  await verificarEspera('Lendo seu desafio…')
  await page.locator('header').getByRole('link', { name: 'Contato' }).click()
  await page.fill('#nomeIgor', 'Ana')
  const fim = page.waitForEvent('requestfinished', req => req.url() === origem + '/api/conversa')
  respostas[3].resolve({ json: analise })
  await fim
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  assert.equal(await page.inputValue('#nomeIgor'), 'Ana')
  assert.equal(await page.locator('.escuta, #questao').count(), 0)
  assert.deepEqual(turnos, [1, 2, 1, 1])
  assert.deepEqual(erros, [])
})
