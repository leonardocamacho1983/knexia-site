function home(){
 title('IA aplicada aos negócios');
 entry='inicio';
 main.innerHTML='<section class="sky" id="inicio"><i aria-hidden="true" class="sun"></i><div class="skyCopy"><h1>Qual desafio do seu negócio<br> você precisa vencer?</h1><p>Conte o que quer mudar. A Kinexia investiga o desafio<br> e implanta a solução de IA com sua equipe.</p><div class="skyForm">'+inputBlock()+'</div></div><button id="method5">Ver como funciona '+svg('M12 2v20M4 14l8 8 8-8')+'</button></section>'+steps()+'<section id="cases" aria-label="Projetos"></section>'+areaLinks()+closing();
 bindInput();bindCase();
 const method=main.querySelector('.steps6');
 method.tabIndex=-1;
 el('method5').onclick=()=>{
  method.focus({preventScroll:true});
  method.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  track('metodo_aberto')
 };
}

let stopSky=()=>{};
function mountLandscape(){
 const box=main.querySelector('.sky,.bridge');
 if(!box)return;
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 box.prepend(canvas);
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const note=box.querySelector('#note'), motion=matchMedia('(prefers-reduced-motion:reduce)');
 let w,h,frame=0,from=0,phase=0,target=0,since=0;
 function paint(){
  const ratio=w/h;
  const shrink=note?Math.min(1,Math.max(.44,ratio*(w<=760 ? .57 : .77))):1.65;
  const lineScale=Math.max(.95,1.44/ratio);
  ctx.setTransform(canvas.width/1586,0,0,canvas.height*shrink/992,0,canvas.height*(1-shrink));
  ctx.clearRect(0,-1500,1587,2550);
  const gradient=stops=>{
   const g=ctx.createLinearGradient(0,0,1586,0);
   for(let [x,alpha] of stops)g.addColorStop(x,'rgba(220,246,242,'+alpha+')');
   return g
  };
  const rear=gradient([[0,.93],[.12,.69],[.27,.51],[.4,.21],[.53,.065],[.65,.34],[.78,.54],[.96,.66],[1,.78]]);
  const front=gradient([[0,.48],[.15,.42],[.34,.22],[.43,.05],[.52,.10],[.61,.64],[.72,.90],[.82,.78],[.92,.64],[1,.55]]);
  const light=gradient([[0,.0],[.49,0],[.52,.28],[.6,.93],[.8,1],[.93,1],[1,.77]]);
  const density=Math.max(.93,Math.min(2.4,920/(h*shrink)));
  function stroke(p,g,alpha,width=1){
   ctx.globalAlpha=alpha;
   ctx.strokeStyle=g;
   ctx.lineWidth=width*Math.min(2.3,lineScale);
   ctx.stroke(p)
  }
  function curtain(p){
   const fill=new Path2D(p);fill.lineTo(1650,1240);fill.lineTo(-40,1240);fill.closePath();
   ctx.globalAlpha=.72;ctx.fillStyle='#0b1d1c';ctx.fill(fill)
  }
  // Pontos de controle de cada curva. A distância entre as linhas varia com o relevo.
  function horizon(i){
   const a=phase*23, t=i/52, b=7*Math.sin(t*7), c=Math.sin(t*3)*27;
   const p=new Path2D();
   p.moveTo(-45,489+i*4.4);
   p.bezierCurveTo(4,481+i*3.9,16,425+i*8.8,60+1.62*i+a,425+i*8.8);
   p.bezierCurveTo(124+1.62*i+a,425+i*8.8,150+i+b,504+i*8.2,211+i+b,518+i*8.2);
   p.bezierCurveTo(316+i*.35,548+i*8.3,287+c,620+i*7.6,374+c,678+i*7.9);
   p.bezierCurveTo(498+c,756+i*7.8,428+c,733+i*7.2,522+c,768+i*7.4);
   p.bezierCurveTo(672,831+i*6+b,745,891+i*5,832+a,891+i*4);
   p.bezierCurveTo(961+a,891+i*4,1038,831+i*7,1133-c,759+i*6.4);
   p.bezierCurveTo(1211-c,701+i*6.4,1264-c,662+i*7,1333-c,643+i*7.6);
   p.bezierCurveTo(1411-c,623+i*7.8,1415-c,540+i*8,1518-i*1.9-a,536+i*8.3);
   p.bezierCurveTo(1577-i,534+i*8.3,1584,490+i*8,1626,446+i*7.6);
   return p
  }
  function ridge(i){
   const t=i/48,a=phase*19,b=Math.sin(7*t),v=16*b;
   const p=new Path2D();
   p.moveTo(-42,733+i*12);
   p.bezierCurveTo(-8,706+i*12,28,690+i*10,62+2*i-a,690+i*10);
   p.bezierCurveTo(123+2*i-a,690+i*10,185+v,796+i*9,253+v,815+i*9);
   p.bezierCurveTo(343+v,837+i*9,371,878+i*8,413,905+i*8);
   p.bezierCurveTo(470,940+i*8,605,996+i*5,709,940+i*5);
   p.bezierCurveTo(818,881+i*6,809,901+i*6,873,884+i*6);
   p.bezierCurveTo(926,870+i*6,966+v,828+i*7,1025+v+a,828+i*7);
   p.bezierCurveTo(1078+v+a,828+i*7,1098+v,850+i*3.9,1143+v,850+i*3.9);
   p.bezierCurveTo(1212+v,850+i*3.9,1318+1.8*i,676+i*9,1411+2.4*i+a,676+i*9.2);
   p.bezierCurveTo(1479+2.4*i+a,676+i*9.2,1528+2*i,757+i*6.5,1638,731+i*8.4);
   return p
  }
  for(let i=0;i<77;i+=density)stroke(horizon(i),rear,.82*Math.exp(-i/61),i===0?1.45:1.04);
  for(let i=.32;i<14;i+=.26)stroke(horizon(i*.47),gradient([[0,.96],[.042,0],[.78,0],[.92,.08],[1,.23]]),.83-i*.052,1.05);
  const crest=ridge(0);curtain(crest);
  const edge=gradient([[0,0],[.027,.1],[.091,.56],[.21,.2],[.31,0],[1,0]]);
  for(let i=0;i<8;i+=.38)stroke(ridge(-i*.41),edge,(8-i)*.06,1.3);
  for(let i=0;i<45;i+=density)stroke(ridge(i),front,.86*Math.exp(-i/52),i===0?1.5:1.08);
  ctx.globalCompositeOperation='lighter';
  for(const [width,alpha] of [[82,.012],[57,.019],[36,.037],[22,.055],[14,.1],[8,.13],[3.4,.26],[1.5,.67]])stroke(crest,light,alpha,width);
  const near=gradient([[0,0],[.53,0],[.64,.16],[.75,.82],[.84,.65],[.94,.47],[1,.18]]);
  for(let i=0;i<20;i+=.65){
   const p=new Path2D();
   p.moveTo(880,881+i*5.4);
   p.bezierCurveTo(1015,814+i*7,1112,959+i*2,1232+i*2,794-i*.2);
   p.bezierCurveTo(1294+i*2.1,715-i*.5,1433+i*.7,657-i*.15,1455+i*.7,657+i*.73);
   p.bezierCurveTo(1512+i*.7,657+i*.73,1559,726+i*.92,1626,701+i*1.1);
   stroke(p,near,.23+(i/20)*.30,1.35)
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
 }
 function resize(){
  w=box.clientWidth;h=box.clientHeight;if(!w||!h)return;
  const scale=Math.min(2,devicePixelRatio,3000/w,2600/h);
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);paint()
 }
 function animate(now){
  const t=Math.min(1,(now-since)/940);
  phase=from+(target-from)*t*t*(3-2*t);paint();
  frame=t<1?requestAnimationFrame(animate):0
 }
 function shift(){
  cancelAnimationFrame(frame);
  if(motion.matches){phase=0;paint();return}
  from=phase;target=document.activeElement===note?1:0;since=performance.now();frame=requestAnimationFrame(animate)
 }
 const observer=new ResizeObserver(resize);
 observer.observe(box);
 note?.addEventListener('focus',shift);note?.addEventListener('blur',shift);
 motion.addEventListener('change',shift);
 stopSky=()=>{cancelAnimationFrame(frame);observer.disconnect();motion.removeEventListener('change',shift);stopSky=()=>{}}
}
