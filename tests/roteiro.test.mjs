import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const fonte = readFileSync(new URL('../src/leituras.js', import.meta.url), 'utf8')
const roteiro = runInNewContext(fonte + '\nroteiroLocal')
const inicial = texto => ({ texto, pergunta: '' })

test('O roteiro sem IA pergunta sobre a folha sem presumir erro ou atraso', () => {
  const inicio = inicial('Gostaria de usar IA na revisão da folha.')
  const { pergunta } = roteiro([inicio], 'rh')
  assert.equal(pergunta, 'Da última vez que vocês fecharam a folha, o que deu mais trabalho?')
  const fim = roteiro([inicio, { pergunta, texto: 'Conferir as horas extras com o ponto.' }], 'rh')
  assert.equal(fim.pergunta, '')
  assert.match(fim.ideias[0], /horas aprovadas no ponto/)
  assert.doesNotMatch(JSON.stringify(fim), /atras|travou|voltou trabalho/i)
})

test('Distingue prevenção de problema já ocorrido e acolhe quem está começando', () => {
  const perguntar = texto => roteiro([inicial(texto)], 'rh').pergunta
  assert.equal(perguntar('Nunca tivemos problemas na folha de pagamento.'), 'O que vocês mais querem conferir na folha?')
  assert.equal(perguntar('Queremos evitar erros na folha.'), 'O que vocês mais querem conferir na folha?')
  assert.equal(perguntar('Já tivemos problemas com a folha.'), 'Da última vez que deu problema na folha, o que aconteceu?')
  assert.ok(perguntar('Não sei por onde começar com IA.'))
})

test('Uma dificuldade bem descrita, uma recusa ou uma dúvida encerram a sondagem', () => {
  for (const fala of [
    'Quero evitar horas extras duplicadas na folha de pagamento.',
    'Preciso rever a folha. Sem mais perguntas.',
    'Não sei.',
    'Pode parar.'
  ]) assert.equal(roteiro([inicial(fala)], '').pergunta, '')
})

test('Só aprofunda uma resposta curta sobre o uso de IA se faltar um exemplo', () => {
  const inicio = inicial('Quero usar IA para fazer orçamentos.')
  const { pergunta } = roteiro([inicio], '')
  assert.match(pergunta, /IA/)
  const resposta = texto => roteiro([inicio, { pergunta, texto }], '').pergunta
  assert.equal(resposta('Ainda não.'), 'No último orçamento, o que tomou mais tempo?')
  assert.equal(resposta('Já testamos IA e ainda precisamos pedir as medidas.'), '')
  assert.equal(resposta('Não sei.'), '')
})
