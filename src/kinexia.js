
const staticSite=document.documentElement.hasAttribute("data-static");
const goals={
'investir':['Escolher onde investir','Compare o impacto, o custo e os riscos de aplicar IA.',11,'Que decisão faria diferença no resultado da empresa?','Com quem executa o trabalho, levantamos onde se perdem tempo, dinheiro ou oportunidades. Estimamos o benefício com os números da sua operação e comparamos custo e viabilidade.','Uma lista de prioridades e um primeiro teste com responsável, indicador e condição para seguir ou parar.'],
'testar':['Testar uma ideia','Veja se a IA melhora o resultado antes de ampliar o investimento.',7,'O que precisa melhorar para o teste valer a pena?','Escolhemos uma amostra que inclua exceções. Sua equipe compara o trabalho de hoje com o piloto, conferindo tanto a velocidade quanto a qualidade.','Uma decisão sobre avançar, corrigir ou interromper, com os resultados do teste e os limites observados.'],
'operar':['Colocar em operação','Integre a solução aos sistemas e à rotina da sua equipe.',9,'Quem responde pela decisão quando a IA entra na rotina?','Ligamos o piloto aos sistemas necessários. Com a equipe, definimos acessos, exceções e revisão humana. Acompanhamos o uso e ajustamos o que falhar.','Um fluxo em uso, com responsáveis, indicadores, suporte e um plano para voltar ao processo anterior se for preciso.']};
const svg=d=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="'+d+'"/></svg>',arrow=svg('M3 21 21 3M4 3h17v17'),cross=svg('M3 3 21 21M21 3 3 21'),burger=svg('M1 8h22M1 16h22');
const link=(r,l,b=false)=>'<a href="#'+r+'" class="'+(b?'cta':'link')+'">'+l+arrow+'</a>', nav=document.querySelector('.nav'),main=document.querySelector('main');
let current='inicio',draft='',mode=false;
const imgs={11:'./assets/kinexia-5.svg',agencias:'./assets/kinexia-6.jpg',orcamento:'./assets/kinexia-7.jpg',6:'./assets/kinexia-8.jpg',7:'./assets/kinexia-9.jpg',8:'./assets/kinexia-10.jpg',9:'./assets/kinexia-11.jpg',10:'./assets/kinexia-12.jpg',13:'./assets/kinexia-13.jpg'};
// Nome, valor, obra, abertura, escopo, exemplo, decisão humana, métricas, pergunta e item para a reunião.
const roles={
direcao:['Direção geral','Escolha uma mudança, implante com a equipe e acompanhe o retorno.',8,
'O que vale mudar na sua empresa?',
'Você define o resultado que importa. A Kinexia acompanha a operação, testa onde a IA ajuda e assume a implantação com quem vai usar a solução.',
'Se a prioridade é crescer com a equipe atual, escolhemos uma etapa que limita o volume de trabalho. A IA pode preparar a análise de cada pedido e mostrar quais exigem uma decisão.',
'A direção define quanto vale liberar essa capacidade. Quem executa o trabalho confere as exceções. A Kinexia integra a solução, prepara a equipe e acompanha o uso.',
['Retorno do investimento','Compare o ganho de margem com os custos de implantação e manutenção. Conte como ganho de tempo só o que a equipe conseguiu reaproveitar.'],
['Adoção pela equipe','Acompanhe quantos pedidos seguem o novo processo e quantos precisam voltar ao anterior.'],
'Que resultado você quer mudar na empresa, e o que já tentou fazer?',
'Uma prioridade da empresa e a pessoa que responde pelo resultado.'],
rh:['Recursos Humanos','Dê respostas consistentes e reserve tempo para decisões sobre pessoas.',13,
'O que o RH precisa ouvir de perto?',
'Podemos organizar o acesso às políticas internas e preparar respostas com a fonte à vista. O RH ganha tempo para conversar com quem precisa de orientação individual.',
'Em uma dúvida sobre benefícios, a IA localiza a versão vigente da política, indica o trecho que sustenta a resposta e sinaliza quando faltam informações.',
'O RH aprova as fontes, confere a orientação e assume os casos que pedem interpretação. A Kinexia configura os acessos com TI e testa o fluxo com a equipe.',
['Tempo de resposta','Compare o tempo até a primeira orientação útil em solicitações da mesma categoria.'],
['Qualidade da orientação','Confira quantas respostas precisaram de correção e quantas dúvidas voltaram ao RH.'],
'Em que parte da rotina do RH você quer abrir mais espaço para a equipe?',
'Uma pergunta frequente e a política que orienta a resposta, sem dados de colaboradores.'],
financeiro:['Financeiro','Identifique divergências enquanto ainda dá tempo de agir.',10,
'Quando uma diferença nos números muda a decisão?',
'Ligamos documentos, regras de conferência e lançamentos para que o financeiro veja o que precisa revisar antes de fechar a conta.',
'Na conferência de uma cobrança, a IA extrai o valor e o vencimento. Uma regra compara esses dados com o pedido e mostra a origem de cada diferença.',
'O financeiro define tolerâncias e aprova ajustes. A Kinexia integra a leitura ao sistema e mantém o documento de origem disponível para consulta.',
['Prazo da conciliação','Meça o intervalo entre o recebimento dos documentos e a conclusão da conferência.'],
['Precisão da conferência','Audite uma amostra dos itens liberados e conte os alertas que levaram a uma correção.'],
'Que informação faria diferença se chegasse mais cedo ao financeiro?',
'Uma etapa de conferência e a decisão que depende dela.'],
operacoes:['Operações','Reduza a espera entre etapas e acompanhe o retrabalho.',9,
'Onde o trabalho perde o ritmo?',
'Seguimos um pedido do início à entrega. A equipe mostra o que precisa conferir e a Kinexia testa como fazer a informação chegar a tempo.',
'Na entrada de um pedido, a IA reúne os requisitos descritos em mensagens e anexos. As regras da operação apontam o que falta antes de a ordem ir para produção.',
'A operação decide quais pendências impedem o avanço. A Kinexia conecta o fluxo aos sistemas e mantém um caminho de revisão para os pedidos fora do padrão.',
['Tempo de ciclo','Separe o tempo de execução da espera entre etapas. Compare pedidos de complexidade parecida.'],
['Retrabalho','Conte quantas ordens tiveram de voltar para uma etapa anterior e por qual motivo.'],
'O que você gostaria de mudar entre a entrada do pedido e a entrega?',
'Um processo do início ao fim e alguém que conheça as exceções.'],
comercial:['Vendas e Marketing','Leve o que o cliente pediu na campanha até a proposta.',6,
'O que o vendedor já sabe quando o cliente atende?',
'A Kinexia conecta a origem da oportunidade ao histórico comercial. Marketing entende quais conversas avançam e vendas pode retomar o que o cliente já contou.',
'A IA reúne o pedido do cliente, as respostas do formulário e as últimas conversas. No CRM, o vendedor vê os pontos confirmados e o que ainda precisa perguntar.',
'Marketing combina com vendas o que caracteriza uma oportunidade. O vendedor valida o contexto e decide a abordagem. A Kinexia integra os registros e testa a passagem entre os times.',
['Conversão em oportunidade','Compare por campanha a proporção de contatos que avançam para uma reunião qualificada.'],
['Qualidade da passagem','Acompanhe quantas oportunidades voltam para marketing por falta de contexto.'],
'O que você quer melhorar entre a primeira conversa e a venda?',
'Uma campanha e o caminho que uma oportunidade percorreu até a venda ou a perda.'],
clientes:['Pós-venda e Relacionamento','Resolva o pedido com o histórico do cliente à mão.',7,
'O que sua equipe precisa saber para resolver o caso?',
'Ajudamos quem atende a reconstruir o histórico do cliente, encontrar a orientação aplicável e assumir a conversa do ponto em que ela parou.',
'Em uma solicitação de assistência, a IA organiza os contatos anteriores, consulta o manual do produto e indica a instrução relevante junto da fonte.',
'O atendente confirma o diagnóstico e decide o que oferecer. A Kinexia conecta as fontes autorizadas e define com a equipe quando encaminhar a um especialista.',
['Resolução no primeiro contato','Compare a proporção de casos resolvidos no primeiro atendimento por tipo de solicitação.'],
['Reabertura','Verifique quantos clientes voltam pelo mesmo motivo dentro do prazo definido pela equipe.'],
'O que você quer que o cliente consiga resolver com mais facilidade?',
'Um tipo de solicitação e a sequência de atendimento, sem identificar o cliente.'],
tecnologia:['Tecnologia e Dados','Coloque a solução em produção com controle sobre dados e falhas.',11,
'O que precisa estar sob controle para entrar em produção?',
'Trabalhamos com tecnologia e negócio para definir acessos, testar exceções e integrar a IA ao sistema em que a decisão acontece.',
'Em uma consulta interna, o sistema limita a busca aos documentos permitidos para cada perfil. A IA indica as fontes e pede revisão quando a evidência é insuficiente.',
'TI valida acessos, registros e contingência. A área usuária define o que aceita. A Kinexia implementa a integração e acompanha os erros com ambas.',
['Cobertura do teste','Compare o desempenho por tarefa e perfil de acesso, incluindo entradas incompletas e tentativas de consultar fontes restritas.'],
['Recuperação','Meça o tempo para detectar uma falha e retomar a operação pelo caminho alternativo.'],
'Que condição sua equipe precisa atender para colocar a solução em uso?',
'Um fluxo prioritário, os sistemas envolvidos e um critério de aceite.']
};
const studies={
orcamento:['Empresa média','Teste em uma fábrica de móveis','Uma primeira estimativa em 20 minutos.','A prévia levava cinco dias. No teste, a equipe descreveu os móveis por voz e a IA montou a estimativa usando a tabela da fábrica.','O que foi medido','O intervalo até preparar a primeira estimativa. A fábrica continuou responsável por conferir e aprovar o preço antes do envio.','O que falta acompanhar','Quanto da prévia muda depois da revisão e quanto tempo leva até o orçamento final. Os 20 minutos dizem respeito apenas à prévia no teste.','Ver o teste na fábrica'],
agencias:['Grande banco','Exemplo de aplicação','Onde procurar uma nova agência?','Um banco conhece o bairro e as dimensões de que precisa. Como ampliar a busca quando os imóveis anunciados não atendem aos requisitos?','Uma aplicação possível','Cruzar os critérios da agência com informações disponíveis sobre os imóveis. A IA poderia organizar uma lista de endereços e destacar quais dados ainda precisam de confirmação.','O que caberia à equipe','Confirmar as condições de cada ponto e consultar os proprietários. Comparar o tempo de busca e a proporção de endereços viáveis com os resultados da busca manual. Este cenário é ilustrativo.','Explorar o exemplo do banco']
};
const goalExtras={
investir:['O que vale testar primeiro?','Um processo que você conhece bem e uma medida de como ele funciona hoje.','A direção escolhe uma prioridade. A Kinexia calcula com a equipe quanto custa o processo hoje e onde uma mudança pode trazer retorno.'],
testar:['O que precisa melhorar para justificar a implantação?','Uma tarefa recorrente e uma situação em que ela foge do padrão.','Montamos um piloto com a equipe. Comparamos o resultado com o processo atual e conferimos as exceções antes de ampliar o uso.'],
operar:['O que falta para sua equipe usar a solução no dia a dia?','O sistema que a equipe usa e uma condição que precisa ser respeitada.','Integramos a IA à rotina, preparamos quem vai usá-la e acompanhamos os resultados. Definimos juntos quem intervém quando algo falha.']
};

const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let entry='inicio';
const el=id=>document.getElementById(id);
const safe=t=>t.replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));

let scope='',project='orcamento',previous='inicio',menuScroll=0;
const all={...goals,...roles},label=t=>'<div class="mono">'+t+'</div>',l=(k,t)=>link(k,t),seq=i=>('0'+(i+1)).slice(-2);
const picture=n=>'<div class="printArt art'+n+'"><img alt="" src="'+imgs[n]+'"></div>';
const navitems='<a href="#projetos">Projetos</a><a href="#kinexia">A Kinexia</a>';
const named=k=>all[k]?.[0]||studies[k]?.[0]||'';
const title=t=>document.title=t+' · Kinexia';
const asklink=(k,t,b=true)=>link('desafio'+(k?'/'+k:''),t,b);
const talk=(k,b=false)=>link('contato'+(k?'/'+k:''),'Falar com um consultor',b);
const clicks=k=>'<div class="pair">'+asklink(k,'Contar meu desafio')+talk(k)+'</div>';
function header(){
 nav.innerHTML=navitems+talk('',true)+'<a class="tiny" href="#contato">Contato</a><button class="link" id="toggle" aria-label="'+(mode?'Fechar menu':'Abrir menu')+'" aria-expanded="'+mode+'" aria-controls="main">'+(mode?cross:burger)+'</button>';
 el('toggle').onclick=()=>{if(mode)closeMenu();else go('menu')};
 document.querySelector('.foot').innerHTML='<a href="#inicio">Kinexia &nbsp; / &nbsp; IA aplicada aos negócios</a><a href="#projetos">Projetos</a><a href="#kinexia">A Kinexia</a><a href="#contato">Contato</a><a href="#privacidade">Privacidade</a>'
}
function closeMenu(){
 const restore=()=>{scrollTo(0,menuScroll);el('toggle').focus({preventScroll:true})};
 if(!staticSite)window.addEventListener('hashchange',restore,{once:true});
 go(previous);if(staticSite)restore()
}
function route(){return staticSite?new URLSearchParams(location.search).get('pagina')||'inicio':location.hash.slice(1)||'inicio'}
function go(k){
 if(route()===k){render();return}
 if(!staticSite){location.hash=k;return}
 history.pushState(null,'',k==='inicio'?location.pathname:'?pagina='+encodeURIComponent(k));render()
}
@menu@
function inputBlock(){
 return '<form class="entry5"><textarea id="note" rows="1" maxlength="480" placeholder="Escreva do seu jeito…" aria-label="Conte seu desafio" aria-describedby="privacy" required></textarea><button id="next" title="Ver por onde começar" aria-label="Ver por onde começar">'+arrow+'</button></form><div id="privacy" class="msg5" role="status"></div>'
}
function bindInput(){
 const n=el('note');n.value=draft;
 const fit=()=>{n.style.height='auto';n.style.height=Math.min(n.scrollHeight+2,158)+'px'};
 n.onfocus=()=>el('privacy').textContent=aiAvailable?'Ao enviar, a IA analisa seu relato. Evite dados confidenciais.':'Demonstração sem IA. O relato fica nesta aba.';
 n.onblur=()=>{if(el('privacy')&&!n.value)el('privacy').textContent=''};
 n.oninput=()=>{draft=n.value;n.setCustomValidity('');fit();track('desafio_iniciado')};
 n.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();n.form.requestSubmit()}};
 n.form.onsubmit=e=>{e.preventDefault();if(!n.value.trim()){n.setCustomValidity('Escreva uma frase sobre seu desafio.');n.reportValidity();return}
 draft=n.value;scope=entry.split('/')[1]||'';analyze(true);go('conversa')};
 if(n.value)fit()
}
const goalstrip=()=>'<nav class="directions" aria-label="Objetivos">'+Object.entries(goals).map(([k,d],i)=>'<a href="#'+k+'"><span>'+seq(i)+'</span>'+d[0]+arrow+'</a>').join('')+'</nav>';
function projectFrame(k){return '<div class="scene '+k+'"><img alt="'+(k==='orcamento'?'Microfone, lista de materiais e calculadora.':'Localização de um imóvel vista no mapa da cidade.')+'" src="'+imgs[k]+'"></div>'}
function projectBlock(k){
 let d=studies[k];
 return '<div class="caseText"><div class="projectTabs" aria-label="Escolha o projeto">'+Object.entries(studies).map(([id,x])=>'<button data-case="'+id+'" aria-pressed="'+(id===k)+'">'+x[0]+'</button>').join('')+'</div><div class="caseBody">'+label(d[1])+'<h2>'+d[2]+'</h2><p>'+d[3]+'</p>'+l(k,d[8])+'</div></div>'+projectFrame(k)
}
function bindCase(){
 const slot=el('cases');
 slot.innerHTML=projectBlock(project);
 slot.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{if(b.dataset.case===project)return;project=b.dataset.case;bindCase();bindLinks();slot.querySelector('[aria-pressed=true]').focus({preventScroll:true});track('projeto_explorado',project)})
}
function areaLinks(){
 return '<section class="byarea"><div>'+label('Por área')+'<h2>Onde você quer ver a mudança?</h2><p>Veja o que a Kinexia pode implantar com a sua equipe e como acompanhar o resultado.</p></div><nav aria-label="Escolha sua área">'+Object.entries(roles).map(([k,v],i)=>'<a href="#'+k+'"><small>'+seq(i)+'</small>'+v[0]+arrow+'</a>').join('')+'</nav></section>'
}
function steps(){return '<section class="steps6">'+label('Como trabalhamos')+'<h2>Como a IA entra na rotina da empresa?</h2><div>'+Object.entries(goals).map(([k,d],i)=>'<a href="#'+k+'">'+label(seq(i)+' &nbsp; / &nbsp; '+['Direção','Equipe','Operação e TI'][i])+'<h3>'+d[0]+arrow+'</h3><p>'+goalExtras[k][2]+'</p></a>').join('')+'</div></section>'}
function closing(k='',what=''){
 return '<section class="closer"><div>'+label('Primeira conversa')+'<h2>Por onde começar?</h2></div><div><p>'+(what?'Vale trazer '+what[0].toLowerCase()+what.slice(1):'Conte o que você quer mudar para receber uma primeira orientação ou fale direto com um consultor de estratégia em IA.')+'</p><p>Juntos, vamos decidir o que vale testar e como saber se funcionou.</p>'+clicks(k)+'</div></section>'
}
@inicio@
function lead(eyebrow,h,p,art,actions=''){
 return '<section class="lead6"><div class="leadcopy">'+label(eyebrow)+'<h1>'+h+'</h1><p>'+p+'</p>'+actions+'</div>'+art+'</section>'
}
function challenge(k){
 title('Contar meu desafio');entry='desafio'+(k?'/'+k:'');
 let h=roles[k]?.[9]||goalExtras[k]?.[0]||'O que você quer mudar no seu negócio?';
 main.innerHTML=lead(named(k)||'Primeira conversa',h,'Conte o que acontece hoje e o que gostaria de mudar. Vamos sugerir um primeiro passo que você pode testar com sua equipe.',picture(all[k]?.[2]||11),inputBlock()+'<div class="skip">'+talk(k)+'</div>');bindInput()
}
function rolePage(k){
 const d=roles[k],i=Object.keys(roles).indexOf(k);
 title(d[0]);track('area_aberta',k);
 main.innerHTML=lead('<a href="#menu-areas">Áreas</a> &nbsp; / &nbsp; '+d[0]+(k==='direcao'?' · Empresa média':''),d[3],d[4],picture(d[2]),clicks(k))+
 '<section class="worked"><div>'+label('Uma aplicação possível')+'<h2>'+d[1]+'</h2></div><div><p>'+d[5]+'</p><h3>Quem decide</h3><p>'+d[6]+'</p></div></section>'+
 '<section class="measures">'+label('Como medir o resultado')+'<div>'+[d[7],d[8]].map(([h,p],n)=>'<div><span>0'+(n+1)+'</span><h2>'+h+'</h2><p>'+p+'</p></div>').join('')+'</div></section>'+closing(k,d[10])+
 '<nav class="next6">'+l('menu-areas','Todas as áreas')+l(Object.keys(roles)[(i+1)%7],Object.values(roles)[(i+1)%7][0])+'</nav>'
}
function goal(k){
 let g=goals[k],i=Object.keys(goals).indexOf(k);
 title(g[0]);main.innerHTML=lead('Como trabalhamos &nbsp; / &nbsp; '+seq(i),g[0],g[4],picture(g[2]),clicks(k))+'<section class="worked"><div>'+label('Ao final desta etapa')+'<h2>'+g[3]+'</h2></div><div><h3>O que você leva</h3><p>'+g[5]+'</p>'+l('metodo','Ver todas as etapas')+'</div></section>'+closing(k,goalExtras[k][1])
}
function guide(id){
 if(id==='projetos'){
 title('Projetos');main.innerHTML='<section class="intro6">'+label('Projetos')+'<h1>O que muda na prática?</h1></section>'+Object.entries(studies).map(([k,d])=>'<section class="projectRow"><div class="caseText">'+label(d[0]+' &nbsp; / &nbsp; '+d[1])+'<h2>'+d[2]+'</h2><p>'+d[3]+'</p>'+l(k,d[8])+'</div>'+projectFrame(k)+'</section>').join('')+closing();return}
 if(studies[id]){
 const d=studies[id];title(d[1]);track('projeto_aberto',id);
 const other=id==='agencias'?'orcamento':'agencias';
 main.innerHTML=lead('<a href="#projetos">Projetos</a> &nbsp; / &nbsp; '+d[1],d[2],d[3],projectFrame(id),clicks(''))+'<section class="worked"><div>'+label(d[0])+'<h2>'+d[4]+'</h2><p>'+d[5]+'</p></div><div><h3>'+d[6]+'</h3><p>'+d[7]+'</p>'+l(other,studies[other][8])+'</div></section>'+closing();return}
 if(id==='privacidade'){
 title('Privacidade');main.innerHTML=lead('Privacidade','Você escolhe o que compartilhar.','A página guarda o rascunho nesta aba até você recarregar. Evite nomes, contratos e dados confidenciais.',picture(10),l('inicio','Voltar ao início'))+'<section class="worked"><div><h2>Como a conversa continua</h2></div><div><p>'+(aiAvailable?'Para analisar cada resposta, enviamos o relato, as perguntas e suas respostas ao modelo da OpenAI pelo Vercel AI Gateway. O nome informado no fim fica fora da análise. Se a IA falhar, você pode seguir com um roteiro local, identificado na tela.':'Nesta versão, um roteiro local organiza as sugestões sem enviar seu texto para uma IA.')+'</p><p>Ao abrir o WhatsApp, o texto da mensagem vai no link para o serviço e pode ficar no histórico do navegador. Você pode revisar ou retirar detalhes antes de abrir o aplicativo. O consultor recebe a mensagem quando você a envia por lá.</p></div></section>';return}

 const a=id==='kinexia';title(a?'A Kinexia':'Como trabalhamos');
 main.innerHTML=lead(a?'A Kinexia':'Como trabalhamos',a?'IA aplicada aos negócios.':'Da primeira decisão à implantação.',a?'Trabalhamos com quem conhece a operação. Acompanhamos um caso do começo ao fim, combinamos como medir a melhora e implantamos a solução com quem vai usá-la.':'A cada etapa, você decide se vale seguir. A Kinexia desenvolve a solução, integra os sistemas e acompanha a equipe no uso diário.',picture(a?13:9),clicks(''))+steps()+areaLinks()+closing()
}

const aiAvailable=document.documentElement.hasAttribute('data-ia');
const stats=[],seen=new Set();
function track(event,area=''){
 const tag=Object.hasOwn(all,area)||Object.hasOwn(studies,area)?area:'';
 if(seen.has(event+'-'+tag))return;seen.add(event+'-'+tag);
 stats.push({evento:event,area:tag,tempo_s:Math.floor(performance.now()/1000)});
}
@consultor@
function render(){
 pararEscuta();
 stopSky();
 if(route().split('/')[0]==='proximo-passo'&&!passagem)history.replaceState(null,'',location.pathname);
 const parts=route().split('/'),id=parts[0]||'inicio',k=Object.hasOwn(all,parts[1])?parts[1]:'';
 if(id==='inicio'&&passagem)limparConversa();
 const wasMenu=mode;
 mode=id==='menu'||id==='menu-areas';if(mode&&!wasMenu){previous=current;menuScroll=window.scrollY}
 current=id+(k?'/'+k:'');document.body.dataset.page=id;header();
 if(mode)menu(id);
 else if(Object.hasOwn(roles,id))rolePage(id);
 else if(Object.hasOwn(goals,id))goal(id);
 else if(['conversa','pauta','mensagem'].includes(id)&&draft.trim()&&sessao?.origem===draft){analyze();consult(false,scope);track('orientacao_vista',scope)}
 else if(id==='contato'||id==='mensagem'){consult(true,k);track('contato_aberto',k)}
 else if(id==='proximo-passo')encerramento();
 else if(['metodo','projetos','kinexia','privacidade','orcamento','agencias'].includes(id))guide(id);
 else if(id==='desafio')challenge(k);
 else{document.body.dataset.page="inicio";current="inicio";home();track('visita_site')}
 bindLinks();mountLandscape();window.scrollTo(0,0);main.focus({preventScroll:true});
 if(mode&&previous!=='inicio'){const sel=main.querySelector('[aria-expanded=true]');if(sel&&matchMedia('(max-width:760px)').matches&&sel.dataset.pick!=='direcao')sel.parentElement.scrollIntoView({block:'start'})}
}
document.addEventListener('keydown',e=>{if(mode&&e.key==='Escape'){e.preventDefault();const d=main.querySelector('details[open]');if(d){d.open=false;d.querySelector('summary').focus()}else closeMenu()}});
function bindLinks(){
 if(!staticSite)return;
 document.querySelectorAll('a[href^="#"]').forEach(a=>{const id=a.hash.slice(1);a.href=id==="inicio"?location.pathname:"?pagina="+encodeURIComponent(id);a.dataset.to=id})
}
document.addEventListener("click",e=>{
 const a=e.target.closest("a");if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0)return;
 if(a.dataset.to){e.preventDefault();go(a.dataset.to)}else if(a.hash&&a.hash===location.hash){e.preventDefault();render()}
});
window.addEventListener(staticSite?"popstate":"hashchange",render);render();
