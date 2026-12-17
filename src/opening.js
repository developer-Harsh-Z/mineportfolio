// Sample the transparent portrait once. Each point has its own relief, brightness
// and drift. A shallow projection keeps the face recognisable as it rotates.
export function opening(root,on){
  const $=q=>root.querySelector(q), stage=$('.instrument'),canvas=$('#signal'),ctx=canvas.getContext('2d')
  const tabs=Array.from(root.querySelectorAll('[data-scene]')),word=$('#word')
  const {sin,cos,min,max,abs,sqrt,pow}=Math
  let visible=true,frame=0,mode=0,seconds=0,prev=0,started=0,seed=1984,stars=[],portrait=[],letters=[]
  let x=0,y=0,tx=0,ty=0,near=false,swirl=0,alive=true
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const source=document.createElement('canvas'),ink=source.getContext('2d',{willReadFrequently:true})
  const base=document.createElement('canvas')
  const photo=new Image()
  const small=matchMedia('(max-width: 700px)').matches
  const N=small?540:810
  canvas.width=canvas.height=N
  const palette=[[80,252,201],[255,163,76],[155,177,255],[248,130,196]]
  const labels=['Move to scatter','Move to bend the waves','Drag to rotate','Type to reshape']
  const field=ctx.createImageData(N,N),data=field.data
  const colors=[]
  function makePalette(){
    let dark=root.classList.contains('night'),accent=palette[mode]
    for(let i=0;i<256;i++){
      let v=i/255
      colors[i]=accent.map(ch=>dark?Math.min(255,(ch*v+max(0,v-.63)*2.8*(255-ch))|0):Math.min(245,(v*(280-ch*.4))|0))
    }
  }
  function wake(){if(!frame&&visible&&alive&&!document.hidden)frame=requestAnimationFrame(render)}
  function sample(){
    if(!alive)return
    const size=small?420:610;source.width=source.height=size
    ink.drawImage(photo,0,0,photo.naturalWidth,photo.naturalWidth,0,0,size,size)
    const d=ink.getImageData(0,0,size,size).data
    base.width=base.height=size
    const layer=base.getContext('2d'), toned=layer.createImageData(size,size)
    for(let i=0;i<d.length;i+=4){
      const lum=(d[i]*.32+d[i+1]*.54+d[i+2]*.14)
      toned.data[i]=lum*.82;toned.data[i+1]=lum*1.24;toned.data[i+2]=lum*1.13
      toned.data[i+3]=d[i+3]*min(1,(1-i/d.length)*3)
    }
    layer.putImageData(toned,0,0)
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const o=(j*size+i)*4
      if(d[o+3]<110)continue
      const u=(i*420/size-204)/395,v=(j*420/size-205)/395
      const lum=(d[o]*.32+d[o+1]*.54+d[o+2]*.14)/255
      const light=min(1,lum*1.4+.03)
      const fade=min(1,(420-j*420/size)/64)
      const edge=pow(rand(),23)*(1-light)*(.16+.8*max(0,v))
      if(rand()>.48+light*.59)continue
      const z=.16*sqrt(max(0,1-u*u*6))+.024*lum-.12
      portrait.push([u+(rand()-.5)*edge,v+(rand()-.5)*edge,z,light*fade*(.8+rand()*.4),rand()*6.28,edge])
    }
    $('.sample').textContent=portrait.length.toLocaleString('en-US')+' points'
    started=seconds;wake()
  }
  photo.onload=sample
  photo.onerror=()=>{if(alive)choose(1)}
  photo.src=$('.headshot img').getAttribute('src')
  for(let i=0;i<780;i++)stars.push([rand(),rand(),rand(),rand()*6.28])
  function typography(){
    source.width=520;source.height=220
    ink.font='900 174px Arial';ink.textAlign='center';ink.textBaseline='middle'
    ink.fillText(word.value.trim()||'HVS',260,111,495)
    const pixels=ink.getImageData(0,0,520,220).data
    letters=[]
    for(let j=0;j<220;j+=2)for(let i=0;i<520;i+=2){
      if(pixels[(j*520+i)*4+3]>65)letters.push([(i-260)/548,(j-110)/548,rand()])
    }
    wake()
  }
  typography()
  on(word,'input',typography)
  let darkInk=true
  function dot(u,v,a,w=1){
    const i=(u*N)|0,j=(v*N)|0
    if(i<1||j<1||i>=N-2||j>=N-2||a<=0)return
    const o=(i+j*N)*4,col=colors[min(255,a*255|0)]
    if(!col)return
    for(let z=0;z<w;z++){
      const q=o+(z%2+(z>>1)*N)*4
      data[q]=min(255,data[q]+col[0]);data[q+1]=min(255,data[q+1]+col[1]);data[q+2]=min(255,data[q+2]+col[2]);data[q+3]=darkInk?255:max(data[q+3],min(255,255*a))
    }
  }
  function render(now){
    frame=0
    if(!visible||document.hidden||mode===2||!alive)return
    const frozen=root.classList.contains('still')
    const dt=min(.05,(now-prev)/1000)
    prev=now
    if(!frozen)seconds+=dt
    const t=seconds,fly=frozen?0:pow(max(0,1-(t-started)/1.2),3)
    x+=(tx-x)*.095;y+=(ty-y)*.095;swirl*=.91
    const dark=root.classList.contains('night')
    darkInk=dark
    data.fill(0)
    for(const [i,j,k,b] of stars){
      dot((i+.05*x*k+1)%1,(j+.035*y*k+.012*sin(t*.45+b)+1)%1,(.1+k*.44)*(.7+.28*cos(b+t)),k>.83?4:1)
    }
    if(mode===0){
      const turn=.42*x+.075*sin(t*.7),c=cos(turn),s=sin(turn)
      for(let k=0;k<portrait.length;k++){
        const p=portrait[k],u=p[0],v=p[1],z=p[2]
        const f=1/(1+.38*(s*u-c*z))
        let a=.5+(c*u+s*z)*f,b=.5+(v+.14*y*z)*f
        const dx=a-.5-x,dy=b-.5-y,rr=dx*dx+dy*dy
        const force=(near&&!frozen&&rr<.021)?(.021-rr)*22:0
        const dis=fly*.55+force*.19+swirl*.12+p[5]*.067
        if(dis>.0003){a+=cos(p[4]+t*.7)*dis;b+=sin(p[4]+t*.7)*dis}
        const l=p[3]*(1+force*1.2+max(0,1-abs(v-.44*sin(t*.72))*48)*.48)
        dot(a,b,l,l>.16&&p[4]<2.2?4:1)
      }
    }else if(mode===1){
      for(let i=0;i<102;i++){
        const z=i/102-.5,f=1/(1+z*.91)
        for(let j=0;j<244;j++){
          const u=(j/244-.5)*1.4
          const r=sqrt((u-x)**2+(z-y)**2)
          const h=.105*sin(u*8+z*6+t*1.2)+.055*cos(z*12-u*4-t*.96)+.11*sin(r*21-t*3)*Math.exp(-r*3)
          dot(.5+u*f,.52+(z*.6+h+.13*x*u)*f+fly*z,.38+h*2+.2*sin(i*.38+t),i>40?1:4)
        }
      }
    }else{
      const turn=.8*x+.32*sin(t*.5)
      for(const [u,v,rand] of letters){
        const z=.09*sin(8*u+t*1.6)+.06*(rand-.5)
        const f=1/(1+u*sin(turn)-z)
        const a=.5+(u*cos(turn)+z*sin(turn))*f,b=.5+(v+y*z)*f+fly*(rand-.5)
        dot(a,b,.53+.43*rand,4)
        dot(a-.013,b+.012,.27,4)
        dot(a-.026,b+.024,.18,4)
      }
    }
    ctx.putImageData(field,0,0)
    if(!dark){
      ctx.globalCompositeOperation='source-in';ctx.fillStyle=['#075a4e','#8e3513','#2b2754','#9e2051'][mode];ctx.fillRect(0,0,N,N);ctx.globalCompositeOperation='source-over'
    }
    if(mode===0&&portrait.length){
      ctx.save()
      ctx.globalCompositeOperation='destination-over'
      ctx.globalAlpha=.93*max(0,1-fly*8-swirl*2)
      const turn=.42*x+.075*sin(t*.7),scale=N*420/395*1.018
      ctx.translate(N*(.5+sin(turn)*.043),N*(.5+y*.006))
      ctx.scale(cos(turn),1)
      ctx.drawImage(base,-scale*204/420,-scale*205/420,scale,scale)
      ctx.restore()
      if(near&&!frozen){
        const px=N*(.5+x),py=N*(.5+y)
        const mask=ctx.createRadialGradient(px,py,0,px,py,N*.126)
        mask.addColorStop(0,'rgba(0,0,0,.97)');mask.addColorStop(1,'transparent')
        ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle=mask;ctx.fillRect(0,0,N,N);ctx.restore()
      }
    }
    if(!frozen)wake()
  }
  function choose(index){
    mode=index;root.dataset.opening=String(index)
    tabs.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
    stage.hidden=index===2;$('.art').hidden=index!==2
    $('.wordBox').hidden=index!==3
    $('.hintMove').textContent=labels[index]
    $('.sample').hidden=index!==0
    started=seconds;makePalette();wake()
  }
  tabs.forEach((el,index)=>on(el,'click',()=>{choose(index);if(index===3){word.focus({preventScroll:true});word.select()}}))
  on(root,'artwork',()=>choose(2))
  on($('.theme'),'click',()=>{makePalette();wake()})
  on($('.pause'),'click',wake)
  on(canvas,'pointermove',e=>{
    const r=canvas.getBoundingClientRect()
    tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5;near=true;wake()
  })
  on(canvas,'pointerdown',()=>{swirl=1;wake()})
  on(canvas,'pointerleave',()=>{near=false;tx=ty=0})
  on(document,'visibilitychange',wake)
  const eye=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake()})
  eye.observe($('.cover'))
  choose(0)
  return ()=>{alive=false;eye.disconnect();cancelAnimationFrame(frame)}
}
