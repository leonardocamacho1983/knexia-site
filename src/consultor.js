let sessao=null,nomeContato='',edicao=null,chaveEdicao='',passagem=null
function limparConversa(){
 sessao=null;draft='';scope='';edicao=null;nomeContato='';chaveEdicao='';passagem=null
}
function analyze(enviar=false){
 if(!enviar||sessao?.origem===draft&&sessao.area===scope)return
 passagem=null
 sessao={origem:draft,area:scope,turnos:[{texto:draft.trim(),pergunta:''}],livre:'',resposta:null,local:!aiAvailable,erro:false,final:false,pendente:false}
 edicao=null
}
function consult(direto,k){
 title(direto?'Conversa estratégica com Igor':'Seu desafio')
 main.innerHTML='<section class="mesa"><div id="dialogo" tabindex="-1"></div><div class="bridge" aria-hidden="true"></div></section>'
 if(direto){contatoIgor(k);return}
 if(!sessao.resposta&&!sessao.pendente&&!sessao.erro)proxima(sessao)
 else mostrar(sessao)
}
const topoMesa=(txt,acao='')=>'<div class="topoMesa"><div class="mono"><i aria-hidden="true"></i>'+txt+'</div>'+acao+'</div>'
function historico(s){
 return '<details class="relato"><summary>Ver conversa</summary><div>'+s.turnos.map((t,i)=>'<p>'+(t.pergunta?'<b>'+safe(t.pergunta)+'</b>':'')+safe(t.texto)+'</p>').join('')+'<a href="#'+entry+'">Editar desafio</a></div></details>'
}
function desenhar(html){
 const d=el('dialogo')
 const estavaLendo=!!d.querySelector('.escuta')
 pararEscuta()
 d.innerHTML=html;bindLinks()
 if(estavaLendo&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  d.animate([{opacity:.55,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'})
 }
 if(d.getBoundingClientRect().top<0)window.scrollTo(0,0)
 d.focus({preventScroll:true})
}
async function proxima(s){
 if(s.pendente)return
 s.pendente=true;s.inicioLeitura=performance.now();s.erro=false;s.pausa=false;s.resposta=null;edicao=null
 if(!s.local)mostrar(s)
 try{
  if(s.local)s.resposta=roteiroLocal(s.turnos,s.area)
  else{
   const r=await fetch('/api/conversa',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({turnos:s.turnos,area:s.area}),signal:AbortSignal.timeout(26000)})
   s.pausa=r.status===429
   if(!r.ok)throw Error()
   const data=await r.json()
   if(!data.leitura||!data.teste||!data.pauta||data.ideias?.length!==2||typeof data.pergunta!=='string')throw Error()
   s.resposta=data
  }

  s.final=!s.resposta.pergunta||s.turnos.length>=3
 }catch{s.erro=true;track('ia_indisponivel',s.area)}
 finally{s.pendente=false;mostrar(s)}
}
function mostrar(s){
 if(s!==sessao||!['conversa','pauta','mensagem'].includes(current)||!el('dialogo'))return
 const topo=topoMesa(s.local?'Roteiro local · sem IA':'Kinexia  /  Estratégia em IA',historico(s))
 if(s.pendente){
  const frases=frasesDaEscuta(s.turnos)
  desenhar(topo+'<div class="escuta"><canvas aria-hidden="true"></canvas><div role="status" aria-atomic="true"><h1>'+frases[0]+'</h1></div></div>')
  iniciarEscuta(el('dialogo').querySelector('.escuta'),frases,s.inicioLeitura)
  return
 }
 if(s.erro){
  desenhar(topo+'<h1>'+(s.pausa?'Aguarde um minuto para continuar.':'A IA ficou indisponível.')+'</h1><p class="fala">Sua conversa está aqui. Você pode tentar de novo ou levar o que já contou diretamente ao Igor.</p><div class="mesaLinks"><button class="cta" id="retry">Tentar de novo '+arrow+'</button><a href="#contato">Falar com Igor</a><button id="local">Usar roteiro sem IA</button></div>')
  el('retry').onclick=()=>proxima(s)
  el('local').onclick=()=>{s.local=true;proxima(s)}
  return
 }
 const r=s.resposta
 if(s.final){
  track('ideias_vistas',s.area)
  desenhar(topo+'<article class="conclusao">'+
   '<h1>'+safe(r.pauta)+'</h1>'+
   '<p class="fala">'+safe(r.leitura)+'</p>'+
   '<p class="primeiroPasso">'+safe(r.ideias[0])+'</p>'+
   '<details class="ensaio"><summary>Como testar essa ideia</summary>'+
   '<p>'+safe(r.teste)+'</p><h2>O que observar</h2><p>'+safe(r.ideias[1])+'</p></details>'+
   '<div class="convite"><p id="conviteIgor">Na conversa, o Igor ajuda você a escolher o primeiro teste e definir como medir o resultado.</p>'+
   '<div class="chamada"><a class="cta" id="especialista" href="#contato" aria-describedby="canalIgor">Quero uma conversa estratégica '+arrow+'</a>'+
   '<p id="canalIgor">Igor, consultor de estratégia em IA <span>· WhatsApp</span></p></div></div>'+
   '<div class="mesaLinks">'+(r.pergunta?'<button id="continuar">Voltar à pergunta</button>':'')+'<button id="resetar">Outro desafio</button></div></article>')
  el('especialista').addEventListener('click',()=>track('conversa_estrategica_solicitada',s.area))
  el('dialogo').querySelector('.ensaio').ontoggle=e=>{if(e.target.open)track('detalhes_do_teste',s.area)}
  el('resetar').onclick=()=>{limparConversa();go('inicio');setTimeout(()=>el('note')?.focus(),60)}
  if(el('continuar'))el('continuar').onclick=()=>{s.final=false;mostrar(s)}
  return
 }
 const tenta=s.turnos.length===1&&/\bIA\b|inteligência artificial/i.test(r.pergunta)&&/\bjá\b|já |alguma vez|por conta/i.test(r.pergunta)&&/tenta|tentou|test|us[aoe]|experim|cheg|por conta/i.test(r.pergunta)
 desenhar(topo+'<p class="fala">'+safe(r.leitura)+'</p><h1 id="questao">'+safe(r.pergunta)+'</h1><form class="entry5" id="responder"><textarea rows="1" id="livre" maxlength="600" aria-labelledby="questao" placeholder="Escreva do seu jeito…" required></textarea><button aria-label="Enviar resposta">'+arrow+'</button></form><div class="mesaLinks">'+(tenta?'<button id="nunca">Ainda não</button>':'')+'<button id="ideias">Pular e ver a orientação '+svg('M4 12h16m-7-7 7 7-7 7')+'</button></div>')
 const n=el('livre')
 const fit=()=>{n.style.height='auto';n.style.height=Math.min(n.scrollHeight+2,160)+'px'}
 n.value=s.livre;fit()
 n.oninput=()=>{s.livre=n.value;fit();n.setCustomValidity('')}
 n.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();n.form.requestSubmit()}}
 function responder(txt){
  if(s.pendente||s.turnos.length>=3)return
  if(!txt.trim()){n.setCustomValidity('Conte um pouco do que aconteceu.');n.reportValidity();return}
  s.turnos.push({pergunta:r.pergunta,texto:txt.trim()});s.livre=''
  track('resposta_'+s.turnos.length,s.area)
  proxima(s)
 }
 n.form.onsubmit=e=>{e.preventDefault();responder(n.value)}
 if(el('nunca'))el('nunca').onclick=()=>responder('Ainda não tentamos usar IA para isso.')
 el('ideias').onclick=()=>{s.final=true;track('perguntas_puladas',s.area);mostrar(s)}
}
function contatoIgor(k){
 const s=sessao?.origem===draft?sessao:null
 const chaveAtual=JSON.stringify([draft,k,s?.turnos.length||0,s?.resposta?.pauta])
 if(chaveAtual!==chaveEdicao){edicao=null;chaveEdicao=chaveAtual}
 const r=s?.resposta
 const texto=s?.turnos||(draft.trim()?[{texto:draft.trim(),pergunta:''}]:[])
 const resumo=r?.briefing?.trim()||texto.map(t=>t.texto).join('\n')
 const saudacao=nome=>'Olá, Igor! Sou '+(nome.trim()||'[seu nome]')
 const msg=nome=>{
  const intro=saudacao(nome)+' e quero uma conversa estratégica com a Kinexia.'
  const corpo=resumo||(named(k)?'Meu interesse é '+named(k).toLowerCase()+'.':'Quero entender por onde começar com IA na minha empresa.')
  return [intro,corpo,r?.pauta].filter(Boolean).join('\n\n')
 }
 desenhar(topoMesa('Conversa estratégica',s?'<a class="voltar" href="#conversa">Voltar à conversa</a>':'')+
  '<h1 id="nomePergunta">Como o Igor pode te chamar?</h1>'+
  '<p class="fala">'+(texto.length?'Sua mensagem já traz o que você contou. Assim, vocês podem começar pela decisão que importa.':'O Igor é consultor de estratégia em IA da Kinexia. Você pode contar seu desafio direto a ele pelo WhatsApp.')+'</p>'+
  '<form id="handoff"><div class="nomeLinha"><input id="nomeIgor" aria-labelledby="nomePergunta" autocomplete="given-name" placeholder="Seu nome" required maxlength="60"><button class="cta">Abrir WhatsApp '+arrow+'</button></div>'+
  '<details class="revisar"><summary>Revisar mensagem</summary><label class="mensagemLabel" for="briefing">Edite o que quiser antes de abrir o WhatsApp.</label><textarea id="briefing" rows="8" required></textarea></details><p class="aviso">Você confirma o envio no WhatsApp.</p></form>')
 const n=el('nomeIgor'),b=el('briefing'),d=b.closest('details')
 n.value=nomeContato
 b.value=edicao??msg(n.value)
 if(passagem?.k===k&&edicao!==null)d.open=true
 n.oninput=()=>{
  const antes=saudacao(nomeContato)
  nomeContato=n.value;n.setCustomValidity('')
  if(edicao!==null&&b.value.startsWith(antes+' e '))edicao=saudacao(n.value)+b.value.slice(antes.length)
  b.value=edicao??msg(n.value)
 }
 b.oninput=()=>{edicao=b.value;b.setCustomValidity('')}
 b.oninvalid=()=>{d.open=true}
 el('handoff').onsubmit=e=>{
  e.preventDefault()
  if(!n.value.trim()){n.setCustomValidity('Digite seu nome.');n.reportValidity();return}
  if(!b.value.trim()){d.open=true;b.setCustomValidity('Inclua uma mensagem.');b.reportValidity();return}
  nomeContato=n.value
  edicao=b.value
  passagem={nome:n.value.trim().split(/\s+/)[0],mensagem:b.value.trim(),pauta:r?.pauta,teste:r?.teste,k}
  track('whatsapp_clique',s?.area||k)
  abrirWhatsApp(passagem.mensagem)
  go('proximo-passo')
 }
}

function abrirWhatsApp(mensagem){
 const a=document.createElement('a')
 a.href='https://wa.me/'+especialista.whatsapp+'?text='+encodeURIComponent(mensagem)
 a.rel='noopener noreferrer';a.target='_blank'
 document.body.appendChild(a);a.click();a.remove()
}

function encerramento(){
 const {nome,mensagem,pauta,teste,k}=passagem
 title('Sua conversa com o Igor')
 const contato='contato'+(k?'/'+k:'')
 const pergunta=pauta||goals[k]?.[3]||'Se a IA pudesse melhorar uma única coisa na sua empresa, que resultado você gostaria de ver primeiro?'
 main.innerHTML='<section class="desfecho">'+
  '<div class="orbita" aria-hidden="true"><i></i><i></i><i></i><span></span></div>'+
  '<div class="bridge" aria-hidden="true"></div>'+
  '<div class="desfechoTexto">'+
   '<h1>Até já, '+safe(nome)+'.</h1>'+
   '<div class="mono">'+(pauta?'Sua pauta com o Igor':'Para começar a conversa com o Igor')+'</div>'+
   '<p id="pautaFinal">'+safe(pergunta)+'</p>'+
   (teste?'<details><summary>Rever o primeiro teste</summary><p>'+safe(teste)+'</p></details>':'')+
   '<div class="desfechoAcoes"><a id="voltarInicio" class="cta" href="#inicio">'+svg('M21 12H3m8-8-8 8 8 8')+'Voltar ao início</a>'+
   '<button id="reabrirWhatsApp">Reabrir WhatsApp '+arrow+'</button></div>'+
   '<p class="desfechoNota">Você confirma o envio no WhatsApp. <a id="revisarContato" href="#'+contato+'">Editar mensagem</a></p>'+
  '</div></section>'
 el('reabrirWhatsApp').onclick=()=>{track('whatsapp_reabertura',k);abrirWhatsApp(mensagem)}
}
