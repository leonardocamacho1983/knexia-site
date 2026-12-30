const navRoles=Object.keys(roles),navGoals=Object.keys(goals),links7={metodo:'Como trabalhamos',projetos:'Projetos',kinexia:'A Kinexia',inicio:'Início',orcamento:'Orçamento na fábrica',agencias:'Expansão de agências',contato:'Falar com um consultor',desafio:'Contar meu desafio'};
const leaf7=(k,name,icon=true)=>'<a href="#'+k+'"><span>'+(name||named(k)||links7[k])+'</span>'+(icon?arrow:'')+'</a>';
const stack7=(ids,icons=true)=>ids.map(k=>leaf7(k,'',icons)).join('');
const info7=()=>'<div class="key7">'+stack7(['metodo','projetos','kinexia'])+'</div>';
const navMap=(txt,keys,expanded=false)=>'<details class="more7"'+(expanded?' open':'')+'><summary>'+txt+'<i aria-hidden="true"></i></summary><div>'+stack7(keys)+'</div></details>';

let selectedArea="direcao";
const benefits7=[
 ['O que vale mudar na sua empresa?','Da escolha do primeiro investimento à implantação com a equipe, acompanhe o retorno de cada mudança.'],
 ['Mais tempo para ouvir as pessoas.','Organize as políticas internas e deixe as decisões que pedem interpretação com o RH.'],
 ['Em que momento agir sobre uma diferença?','Compare documentos com lançamentos e leve as divergências à equipe antes do fechamento.'],
 ['Onde o trabalho perde o ritmo?','Acompanhe um pedido do início à entrega e identifique o que precisa chegar a tempo.'],
 ['O que vendas já sabe sobre o cliente?','Conecte o que o cliente disse na campanha à conversa de vendas e à proposta.'],
 ['O que dá para resolver no primeiro contato?','Reúna o histórico e as orientações do produto para a equipe retomar cada conversa.'],
 ['O que falta para entrar em produção?','Defina acessos, teste exceções e combine com a operação como agir em caso de falha.']
];
function area7(){
 return '<div class="leader7"><div class="rail7">'+label('Qual é a sua área?')+navRoles.map((k,i)=>'<div class="slot7"><button data-pick="'+k+'" aria-controls="preview-'+k+'"><small>'+seq(i)+'</small><span>'+named(k)+'</span><i aria-hidden="true"></i></button><div id="preview-'+k+'" class="detail7" hidden></div></div>').join('')+'</div></div><div class="railFoot">'+info7()+navMap('Objetivos',navGoals)+leaf7('desafio')+'</div>'
}
function setArea7(k,scroll=false){
 selectedArea=k;let card=el('preview-'+k),data=roles[k],i=navRoles.indexOf(k);
 main.querySelectorAll('[data-pick]').forEach(b=>{
  let yes=b.dataset.pick===k;b.setAttribute('aria-expanded',String(yes));let other=el('preview-'+b.dataset.pick);other.hidden=!yes;if(!yes)other.replaceChildren()
 });
 card.innerHTML='<div class="guide7">'+label(i===0?'Direção geral / Empresa média':data[0])+'<h2>'+benefits7[i][0]+'</h2><p>'+benefits7[i][1]+'</p><div class="metrics7">'+label('O que medir')+'<div>'+data[7][0]+'</div><div>'+data[8][0]+'</div></div>'+link(k,'Explorar a área',true)+'</div><div class="obraMenu">'+picture([8,13,10,9,6,7,11][i])+'</div>';

 bindLinks();if(scroll&&matchMedia('(max-width:760px)').matches)card.parentElement.scrollIntoView({block:'start'})
}

function menu(){
 title("Áreas");
 const here=previous.split("/").find(k=>navRoles.includes(k));
 selectedArea=here||"direcao";
 main.innerHTML='<section class="menu7 v2"><h1 class="assist7">Navegação por área</h1>'+area7()+'</section>';
const list=main.querySelectorAll('[data-pick]');
 list.forEach((btn,i)=>{
 btn.onclick=()=>{
 if(btn.getAttribute('aria-expanded')==='true'&&matchMedia('(max-width:760px)').matches){
 btn.setAttribute('aria-expanded','false');el(btn.getAttribute('aria-controls')).hidden=true
 }else setArea7(btn.dataset.pick,true)
 };
 btn.onkeydown=e=>{if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const pos=e.key==='Home'?0:e.key==='End'?6:(i+(e.key==='ArrowUp'?6:1))%7;list[pos].focus();setArea7(list[pos].dataset.pick,true)}}
 });setArea7(selectedArea)
 }
