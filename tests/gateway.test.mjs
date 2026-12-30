import test from 'node:test'
import assert from 'node:assert/strict'
import {orientar} from '../lib/gateway.mjs'
const turno={texto:'A entrega demora demais.',pergunta:''}
const v={briefing:'Meu pedido demora a chegar.',leitura:'O prazo depende de quando o pedido chega.',acao:'Ver o registro.',cuidado:'Evitar duplicidade.',teste:'Comparar tempos.',pauta:'Em que momento?',pergunta:'O que tentaram?'}
function simular(resposta=v,finish_reason='stop'){
 return {token:'em-memoria',request:async(url,opts)=>{
  assert.equal(new URL(url).hostname,'ai-gateway.vercel.sh')
  assert.deepEqual(Object.keys(JSON.parse(JSON.parse(opts.body).messages[1].content).turnos[0]).sort(),['pergunta','texto'])
  return Response.json({choices:[{finish_reason,message:{content:JSON.stringify(resposta)}}]})
 }}
}
const executar=(turnos,ops=simular())=>orientar({turnos},ops)
test('Bloqueia entradas vazias, gigantes, fora de ordem ou com mais de três falas',async()=>{
 for(const t of [[],[{...turno,texto:' '}],[{...turno,texto:'a'.repeat(601)}],[{...turno,pergunta:'?' }],[turno,turno],Array(4).fill(turno)])await assert.rejects(executar(t),{code:'entrada'})
})
test('O navegador recebe a pauta, o resumo e uma pergunta aberta',async()=>{
 const data=await executar([{...turno,extra:'não propagar'}])
 assert.deepEqual(Object.keys(data).sort(),['briefing','ideias','leitura','pauta','pergunta','teste'])
 assert.equal(data.pergunta,v.pergunta)
})
test('Encerra por recusa ou após duas perguntas',async()=>{
 const u={pergunta:'Qual?',texto:'na entrega'}
 for(const h of [[{texto:'Sem tempo, preciso de ajuda.',pergunta:''}],[turno,u,u]])assert.equal((await executar(h)).pergunta,'')
})
test('Barra percentuais sem base, inclusive com vírgula decimal',async()=>{
 for(const p of ['15%','3,5 por cento'])await assert.rejects(executar([turno],simular({...v,acao:'O ganho será '+p})),{code:'percentual_sem_fonte'})
 assert((await executar([{...turno,texto:'A demanda caiu 20%.'}],simular({...v,leitura:'A queda de 20%.'}))).leitura.includes('20%'))
})
test('Erro distinto para campos ausentes e saída truncada',async()=>{
 await assert.rejects(executar([turno],simular({...v,cuidado:''})),{code:'formato'})
 await assert.rejects(executar([turno],simular(v,'length')),{code:'limite_saida'})
})


test('O WhatsApp não leva uma quantia que o visitante nunca informou',async()=>{
 const resposta=await executar([turno],simular({...v,briefing:'Perdi 11 clientes.'}))
 assert.equal(resposta.briefing,turno.texto)
})
test('Nunca faz duas perguntas no mesmo turno nem repete a anterior',async()=>{
 assert.equal((await executar([turno],simular({...v,pergunta:'Onde parou? Quanto custou?'}))).pergunta,'Onde parou?')
 assert.equal((await executar([turno,{texto:'No último caso.',pergunta:v.pergunta}])).pergunta,'')
})
test('Preserva as falas se quem relata passa a ser o autor da ação sem respaldo',async()=>{
 const t={pergunta:'',texto:'A máquina parou e o inspetor liberou a peça.'}
 const r=await executar([t],simular({...v,briefing:'Eu parei a máquina.'}))
 assert.equal(r.briefing,t.texto)
})

test('Troca uma sondagem confusa pela orientação já disponível, sem mais chamadas',async()=>{
 const folha={texto:'Quero melhorar a revisão da folha.',pergunta:''}
 for(const pergunta of [
  'Em qual revisão recente da folha a equipe travou ou voltou trabalho?',
  'No fechamento de mês, o que a revisão da folha atrasou logo em seguida?',
  'Quando foi a última revisão e quais foram os problemas?',
  'Quando foi a última vez que vocês precisaram fazer a revisão mensal da folha de pagamento e conferir tudo?',
  'Fale do ocorrido.'
 ]){
  const r=await executar([folha],simular({...v,pergunta}))
  assert.equal(r.pergunta,'')
  assert.equal(r.ideias[0],v.acao)
 }
 const simples='Da última vez que vocês fecharam a folha, o que deu mais trabalho?'
 assert.equal((await executar([folha],simular({...v,pergunta:simples}))).pergunta,simples)
})

test('Respeita respostas curtas de quem prefere parar, sem bloquear quem quer começar',async()=>{
 const anterior={pergunta:'O que deu mais trabalho?',texto:'Conferir as horas.'}
 for(const texto of ['Não sei.', 'Eu não lembro', 'Prefiro pular.', 'Quero falar com um especialista', 'Pode parar.']){
  assert.equal((await executar([turno,{...anterior,texto}])).pergunta,'')
 }
 assert.equal((await executar([{texto:'Não sei por onde começar com IA.',pergunta:''}])).pergunta,v.pergunta)
 assert.equal((await executar([turno,anterior],simular({...v,pergunta:'O que deu mais TRABALHO ?'}))).pergunta,'')
 assert.equal((await executar([turno,anterior],simular({...v,pergunta:'Como vocês conferem as horas hoje?'}))).pergunta,'Como vocês conferem as horas hoje?')
})

test('A orientação pode vir no primeiro relato ou logo após uma resposta',async()=>{
 for(const turnos of [[turno],[turno,{pergunta:v.pergunta,texto:'Já fizemos uma triagem.'}]]){
  const r=await executar(turnos,simular({...v,pergunta:''}))
  assert.equal(r.pergunta,'')
  assert.equal(r.pauta,v.pauta)
  assert.equal(r.briefing,v.briefing)
 }
})
