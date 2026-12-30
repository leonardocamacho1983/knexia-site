import test from 'node:test'
import assert from 'node:assert/strict'
import { criarHandler } from '../lib/http.mjs'
import conversa from '../api/conversa.js'

const body = { turnos: [{ pergunta: '', texto: 'Quero reduzir o tempo de espera.' }] }
const headers = { host: 'site.test', origin: 'https://site.test', 'content-type': 'application/json' }
async function enviar(handler, props = {}) {
  const res = {
    headers: {},
    setHeader(k, v) { this.headers[k] = v },
    end(s) { this.json = JSON.parse(s) },
  }
  await handler({ method: 'POST', body, headers, ...props }, res)
  return res
}

test('recusa requisições inválidas antes de acessar a IA', async () => {
  for (const [props, code] of [
    [{ method: 'GET' }, 405],
    [{ headers: { ...headers, origin: 'https://outra.test' } }, 403],
    [{ headers: { ...headers, 'content-type': 'text/plain' } }, 415],
    [{ body: '{' }, 400],
    [{ body: { turnos: [] } }, 400],
    [{ body: { texto: 'x'.repeat(13000) } }, 413],
  ]) assert.equal((await enviar(conversa, props)).statusCode, code)
})

test('repassa apenas a conversa e não expõe erros ou credenciais', async () => {
  let falhar = false
  const app = criarHandler({
    obterToken: async () => 'local',
    analisar: async (entrada, opcoes) => {
      assert.deepEqual(entrada, { ...body, area: '' })
      assert.equal(opcoes.token, 'local')
      if (falhar) throw new Error('detalhe privado')
      return { leitura: 'Resposta simulada' }
    },
  })
  const ok = await enviar(app, { body: { ...body, nome: 'omitido' } })
  assert.equal(ok.statusCode, 200)
  assert.equal(ok.headers['Cache-Control'], 'private, no-store')
  assert.deepEqual(ok.json, { leitura: 'Resposta simulada' })
  falhar = true
  const falha = await enviar(app)
  assert.equal(falha.statusCode, 503)
  assert.deepEqual(falha.json, { erro: 'indisponivel' })
})

test('limite por origem se renova sem bloquear outros clientes', async () => {
  let relogio = 0
  const app = criarHandler({
    obterToken: () => 'local',
    analisar: () => ({}),
    agora: () => relogio,
  })
  for (let i = 0; i < 12; i++) assert.equal((await enviar(app)).statusCode, 200)
  assert.equal((await enviar(app)).statusCode, 429)
  assert.equal((await enviar(app, {headers: {...headers, 'x-real-ip': '192.0.2.10'}})).statusCode, 200)
  relogio = 60000
  assert.equal((await enviar(app)).statusCode, 200)
})
