function frasesDaEscuta(turnos){
 if(turnos.length>1)return [
  'Lendo sua resposta…',
  'Ligando os pontos da conversa…',
  turnos.length>=3?'Preparando uma ideia para testar…':'Avaliando caminhos possíveis…'
 ]
 const relato=turnos[0].texto
 const orcamento=/\bor[cç]amentos?\b/i.test(relato)
 const demora=/\b(demor\w*|atras\w*|lent[oa]s?|agilizar|acelerar)\b/i.test(relato)
  && !/\b(não|nao|sem)\s+(demor|atras)/i.test(relato)
 return [
  'Lendo seu desafio…',
  orcamento&&demora?'Investigando a demora no orçamento…':'Analisando o que você quer mudar…',
  'Avaliando onde a IA pode ajudar…'
 ]
}

// Só a requisição decide quando a espera termina. Cada nova tela cancela o desenho anterior.
let pararEscuta=()=>{}
function iniciarEscuta(painel,frases,inicio){
 const canvas=painel.querySelector('canvas'),titulo=painel.querySelector('h1')
 const reduzir=matchMedia('(prefers-reduced-motion: reduce)')
 let quadro=0,ultimo=-Infinity,temporizador,encerrada=false,desenharArte
 const tempos=[0,2660,5610,13500]
 const textos=[...frases,'A análise está levando um pouco mais de tempo…']
 function legenda(){
  if(encerrada)return
  const tempo=performance.now()-inicio
  const etapa=tempos.findLastIndex(t=>t<=tempo)
  if(titulo.textContent!==textos[etapa]){
   titulo.textContent=textos[etapa]
   if(!reduzir.matches)titulo.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'})
  }
  if(etapa+1<tempos.length)temporizador=setTimeout(legenda,Math.ceil(tempos[etapa+1]-tempo))
 }
 function pintar(agora){
  if(encerrada||document.hidden||!canvas.isConnected)return
  if(agora-ultimo>=31){
   ultimo=agora
   const t=Math.max(0,(agora-inicio)/1000)
   const f=Math.min(1,(t+.08)/1.05)
   if(!desenharArte)desenharArte=criarGravura(canvas)
   if(!desenharArte){canvas.hidden=true;return}
   if(reduzir.matches)desenharArte(9.88)
   else desenharArte(8.9+t*.79,.17+.83*f*f*(3-2*f))
  }
  if(!reduzir.matches)quadro=requestAnimationFrame(pintar)
 }
 function atualizar(){
  cancelAnimationFrame(quadro)
  if(encerrada||document.hidden||canvas.hidden)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const escala=Math.min(1260/w,1260/h,Math.max(1.65,devicePixelRatio))
  canvas.width=Math.round(w*escala)
  canvas.height=Math.round(h*escala)
  ultimo=-Infinity
  quadro=requestAnimationFrame(pintar)
 }
 const observer=new ResizeObserver(atualizar)
 pararEscuta=()=>{
  encerrada=true
  clearTimeout(temporizador)
  cancelAnimationFrame(quadro)
  observer.disconnect()
  reduzir.removeEventListener('change',atualizar)
  document.removeEventListener('visibilitychange',atualizar)
  pararEscuta=()=>{}
 }
 legenda()
 observer.observe(canvas)
 reduzir.addEventListener('change',atualizar)
 document.addEventListener('visibilitychange',atualizar)
}

// A superfície dobra 103 curvas em três dimensões e as projeta no plano.
function criarGravura(canvas) {
 const c=canvas.getContext('2d'), {sin,cos,pow,exp,PI}=Math, TAU=2*PI
 const glow=document.createElement('canvas'), g=glow.getContext('2d')
 if(!c||!g)return null
 const seed=x=>{const n=sin(22.319*x+96.141)*16578.397;return n-Math.floor(n)}
 const poeira=Array.from({length:1150},(_,j)=>({
  a:TAU*seed(j+1),direcao:seed(j+13)>.8?1:-1,v:seed(j+4345)*2-1,
  deriva:seed(971+j)**3,cor:seed(j)>.71?'#fbbb70':'#b4dacd',raio:.31+.82*seed(j+1123)**4
 }))
 const bell=x=>exp(-x*x)
 const mix=(a,b,t)=>a+(b-a)*t
 const dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 return function pintar(t,bloom=1) {
  const w=canvas.width,h=canvas.height,k=Math.min(w/590,h/520)
  const p=TAU*t/12, breath=sin(p*3-.8)
  const zoom=.96+.045*breath, ax=1.09+.17*sin(2*p+.6), ay=-.25+.27*sin(p-.6),az=-.21+.23*cos(2*p-1.2)
  const sx=sin(ax),cx=cos(ax),sy=sin(ay),cy=cos(ay),sz=sin(az),cz=cos(az)
  let X,Y,Z
  function at(a,v){
   const theta=a+.5*v+.12*cos(a*3-p*2)*v
   const fj=PI*v+2*theta+2*p+.42*sin(theta*3+p)
   const u=2*theta-2*p+.65*cos(fj)
   const r=135+68*cos(fj)+18*sin(3*theta-p+.39*cos(fj))+11*cos(5*theta+p)+12*sin(theta*2+p*2)+8*cos(4*theta-fj+p)
   const z=70*sin(u)+77*sin(fj)+15*cos(theta*3+2*p)+9*cos(4*theta+2*fj-p)+14*cos(2*theta-fj*2+2*p)
   const x=r*cos(theta), y=r*sin(theta)
   const y1=y*cx-z*sx,z1=y*sx+z*cx
   const x2=x*cy+z1*sy,z2=z1*cy-x*sy
   const s=zoom*930/(980-z2)
   X=(x2*cz-y1*sz)*s
   Y=(x2*sz+y1*cz)*s
   Z=z2
   if(bloom<1){
    const f=1-bloom
    X=mix(X,218*cos(a)*(1+.11*v),f)
    Y=mix(Y,87+v*32+32*sin(3.4*cos(a)+v*1.8+p*2)+20*cos(6.5*cos(a)+v+p)+9*sin(a+v+p),f)
   }
  }
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.setTransform(k,0,0,k,w*.5,h*.5);
  c.globalCompositeOperation='lighter'
  let l=0,r=0,b=0,u=0
  for(let ii=0;ii<20;ii++)for(let jj=0;jj<64;jj++){
   at(jj*TAU/64,ii*.1-1)
   l=Math.min(l,X);r=Math.max(r,X);b=Math.max(b,Y);u=Math.min(u,Y)
  }
  c.translate(-(l+r)*.41,-(u+b)*.41)
  const n=103,N=240
  const energy=.52*sin(p+1.6)+.2*sin(3*p-.1)
  const light=c.createLinearGradient(-186,-128,202,175)
  light.addColorStop(0,'#87aead')
  light.addColorStop(.28,'#fffbde')
  light.addColorStop(.52,'#739793')
  light.addColorStop(.78,'#a7d3ce')
  light.addColorStop(1,'#fff9e5')
  for(let i=0;i<n;i++){
   const v=2*i/(n-1)-1
   const hot=bell((v-energy)*5),fire=bell((v-energy)*21)
   const edge=pow(Math.abs(v),22)
   const alpha=.55+.18*sin(v*7-p*2)+.07*cos(v*19+p*3)+.26*edge
   const level=.5+.5*cos(v*4+2*p)
   const a0=mix(163,255,Math.min(1,hot*3.2)),a1=mix(222,77,Math.min(1,hot*1.45))+63*fire,a2=mix(212,26,Math.min(1,hot*1.4))+36*fire
   c.strokeStyle=light
   if(hot>.0003){
    const h=Math.min(1,hot*4)
    const offset=68*sin(v*8+2*p)
    const orange=c.createLinearGradient(-172+offset,128,180+offset,-124)
    for(const [pos,R,G,B] of [[0,143,194,186],[.36,139,169,167],[.77,236,242,220],[1,166,211,206]]){
     orange.addColorStop(pos,'rgb('+~~mix(R,a0,h)+','+~~mix(G,a1,h)+','+~~mix(B,a2,h)+')')
    }
    c.strokeStyle=orange
   }
   c.globalAlpha=Math.min(1,alpha*.54+.21*fire+.036*level+.12*hot)
   c.lineWidth=.74+.21*level+.2*edge+.77*fire
   c.beginPath()
   for(let j=0;j<N;j++){at(j*TAU/N,v);c.lineTo(X,Y)}
   c.closePath();c.stroke()
  }
  for(let j=0;j<poeira.length;j++){
   const d=poeira[j]
   at(d.a+p*d.direcao,d.v)
   const light=.5+.5*cos(p*4+j*11), drift=d.deriva
   const scatter=1.02+drift*.26+.015*sin(p*3+j)
   const x=X*scatter+(drift*18+4)*sin(j*13+p*2),y=Y*scatter+(drift*13+4)*cos(j*47+2*p)
   c.fillStyle=d.cor
   c.globalAlpha=(.15+.7*light*light)*(.6+.15*Z/160)
   dot(x,y,d.raio+.2*light)
  }
  if(glow.width!==Math.round(w*.32)||glow.height!==Math.round(h*.32)){glow.width=Math.round(w*.32);glow.height=Math.round(h*.32)}
  g.clearRect(0,0,glow.width,glow.height)
  g.drawImage(canvas,0,0,glow.width,glow.height)
  c.setTransform(1,0,0,1,0,0)
  c.globalAlpha=.42;c.filter='blur('+Math.max(k*5,1)+'px)';c.drawImage(glow,0,0,w,h)
  c.globalAlpha=.31;c.filter='blur('+Math.max(k*23,4)+'px)';c.drawImage(glow,0,0,w,h);c.filter='none'
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
}
