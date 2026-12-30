import { validar, orientar } from './gateway.mjs'

// Limita picos por instância. As contagens e os IPs expiram a cada minuto.
export function criarHandler({ obterToken, analisar = orientar, agora = Date.now }) {
  const contagens = new Map()
  let inicio = agora()
  let ativas = 0
  let usadas = 0

  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store')
    const responder = (code, data) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.statusCode = code
      res.end(JSON.stringify(data))
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST')
      return responder(405, { erro: 'metodo' })
    }
    const h = req.headers
    if (!h.host || h.origin !== 'https://' + h.host ||
        (h['sec-fetch-site'] && h['sec-fetch-site'] !== 'same-origin')) {
      return responder(403, { erro: 'origem' })
    }
    if (!/^application\/json(?:\s*;|$)/i.test(h['content-type'] || '')) {
      return responder(415, { erro: 'tipo' })
    }
    const max = 12000
    if (Number(h['content-length']) > max) return responder(413, { erro: 'tamanho' })
    let pedido
    try {
      pedido = req.body
      if (Buffer.isBuffer(pedido)) pedido = pedido.toString('utf8')
      if (typeof pedido === 'string') pedido = JSON.parse(pedido)
      if (Buffer.byteLength(JSON.stringify(pedido)) > max) return responder(413, { erro: 'tamanho' })
    } catch {
      return responder(400, { erro: 'json' })
    }
    const { turnos, area = '' } = pedido || {}
    if (!validar(turnos, area)) return responder(400, { erro: 'entrada' })

    if (agora() - inicio >= 60000) {
      inicio = agora()
      contagens.clear()
      usadas = 0
    }
    const origem = h['x-vercel-forwarded-for'] || h['x-real-ip'] || req.socket?.remoteAddress || 'local'
    const usadasPorOrigem = contagens.get(origem) || 0
    if (usadasPorOrigem >= 12 || usadas >= 80 || ativas >= 6) {
      res.setHeader('Retry-After', '60')
      return responder(429, { erro: 'aguarde' })
    }
    contagens.set(origem, usadasPorOrigem + 1)
    usadas++
    ativas++
    try {
      const token = await obterToken()
      const resultado = await analisar({ turnos, area }, { token })
      return responder(200, resultado)
    } catch {
      return responder(503, { erro: 'indisponivel' })
    } finally {
      ativas--
    }
  }
}
