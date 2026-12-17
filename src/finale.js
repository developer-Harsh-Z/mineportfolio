// A night landscape drawn at the current viewport size. Cache the terrain
// separately so only the signals and their reflections animate.
export function finale(root,on){
  const foot=document.createElement('footer')
  foot.id='horizon'
  foot.innerHTML=`<div class="lastNav"><span><i></i> India &nbsp; <time></time> IST</span><a href="#hero">Back to top ↑</a></div>
  <div class="valley"><div class="skyMark" aria-label="HVS">hvs<span>.</span></div>
  <canvas aria-hidden="true"></canvas><button type="button">✳ &nbsp; Light up the sky</button></div>
  <div class="credits"><span>© ${new Date().getFullYear()} Harsh Vardhan Singh</span><nav aria-label="Social profiles"><a href="https://github.com/developer-Harsh-Z">GitHub ↗</a><a href="https://www.linkedin.com/in/harshvardhansingh775/">LinkedIn ↗</a></nav></div>`
  const contact=root.closest('.kineticPage')?.querySelector('#contact')
  if(contact)contact.after(foot)
  else root.after(foot)
  const canvas=foot.querySelector('canvas'),ctx=canvas.getContext('2d')
  const land=document.createElement('canvas'),g=land.getContext('2d')
  const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})
  const tick=()=>{foot.querySelector('time').textContent=clock.format(new Date())}
  tick()
  const timer=setInterval(tick,15000)
  let w,h,d,visible=false,frame=0,last=0,t=0,seed=111,stars=[],signals=[],index=0
  const {sin,cos,PI,min,max}=Math
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const still=()=>root.classList.contains('still')
  const line=(c,x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight
    if(!w||!h)return
    d=min(2,devicePixelRatio||1)
    for(const el of [canvas,land]){
      el.width=w*d;el.height=h*d
      el.getContext('2d').scale(d,d)
    }
    seed=111
    stars=Array.from({length:Math.round(w*.42)},()=>[rand()*w,rand()*h*.64,rand(),rand()*6])
    const horizon=h*.69
    for(let k=0;k<4;k++){
      const lift=x=>{
        const a=x/w,b=Math.abs(a-.5)*2
        return horizon-h*(.02+(.35-.065*k)*b**1.35+(.105-k*.026)+(.055+.04*b)*(sin(a*12+k*2)+.52*sin(28*a+k*3)+.25*sin(68*a+k)+.09*sin(179*a)+.045*sin(390*a)))
      }
      for(let i=0;i<=29;i++){
        const z=i/29
        g.beginPath();g.moveTo(-2,horizon)
        for(let x=0;x<=w+3;x+=3)g.lineTo(x,min(horizon,lift(x+(x-w/2)*z*.28)*(1-z)+horizon*z))
        g.lineTo(w,horizon);g.closePath()
        if(i===0){g.fillStyle=['#104f47','#0a372f','#05231f','#031411'][k];g.fill()}
        g.lineWidth=.75;g.strokeStyle='rgba(103,255,210,'+((i===0?.87:.33)*(1-z))+')';g.stroke()
      }
    }
    g.fillStyle='#040f10';g.fillRect(0,horizon,w,h-horizon)
    for(let i=0;i<w*2;i++){
      const x=rand()*w,z=rand()**2
      g.strokeStyle='rgba(90,252,211,'+((1-z)*rand()*.6*(1-Math.abs(x/w-.5)*1.5))+')'
      line(g,x,horizon+z*h*.3,x+rand()*(4+30*z),horizon+z*h*.3)
    }
    draw()
  }
  function burst(x,y){
    signals.push({x,y,start:t,color:['#71ffcd','#ffb266','#d4adff','#8adfff'][index++%4]})
    if(signals.length>8)signals.shift()
    draw()
  }
  function draw(){
    if(!w||!h)return
    ctx.clearRect(0,0,w,h)
    ctx.fillStyle='#cefff3'
    for(const [x,y,s,p] of stars){
      ctx.globalAlpha=.52+.36*sin(t*.9+p)
      ctx.fillRect(x,y,s*1.8,s*1.8)
      if(s>.982){ctx.fillRect(x-3,y,8,1);ctx.fillRect(x,y-3,1,8)}
    }
    ctx.globalAlpha=1
    ctx.drawImage(land,0,0,w,h)
    signals=signals.filter(a=>t-a.start<2.55)
    for(const a of signals){
      const age=still()?.94:t-a.start,x=a.x*w,y=a.y*h,water=.69*h
      ctx.strokeStyle=ctx.fillStyle=a.color
      if(age<.48){
        const z=age/.48
        const pos=u=>[x+(w/2-x)*(1-u)**2,water+(y-water)*u]
        for(let i=0;i<18;i++){
          ctx.globalAlpha=1-i/18
          line(ctx,...pos(max(0,z-i*.018)),...pos(max(0,z-(i+1)*.018)))
        }
      }else{
        const u=(age-.48)/2.07,r=min(w*.26,h*.27)*(1-Math.exp(-5*u))
        ctx.save();ctx.beginPath();ctx.rect(0,0,w,water);ctx.clip()
        for(let j=0;j<122;j++){
          const angle=j*2.39996,l=r*(.6+.4*sin(j*49)**2),dx=cos(angle)*l,dy=sin(angle)*l
          ctx.globalAlpha=(1-u)**1.45*(.8+.2*cos(j+u*24))
          const b=y+dy+u*u*h*.27
          line(ctx,x+dx,b,x+dx*.93,b-dy*.07-u*7)
          ctx.fillRect(x+dx,b,2,2)
        }
        ctx.restore()
        for(let j=0;j<42;j++){
          ctx.globalAlpha=(1-u)*.5
          ctx.fillRect(x+sin(j*88+t)*j*.85,water+2+j*2,3+8*cos(j*27)**2,1)
        }
      }
      ctx.globalAlpha=1
    }
  }
  function loop(now){
    frame=0
    if(!visible||document.hidden)return
    if(!still())t+=min(.05,(now-last)/1000)
    last=now;draw()
    if(!still())frame=requestAnimationFrame(loop)
  }
  function wake(){if(visible&&!frame)frame=requestAnimationFrame(loop)}
  on(canvas,'click',e=>burst(e.offsetX/w,min(.54,e.offsetY/h)))
  on(foot.querySelector('button'),'click',()=>burst([.21,.78,.42,.62][index%4],.18+rand()*.17))
  on(root.querySelector('.pause'),'click',wake)
  on(document,'visibilitychange',wake)
  const view=new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()})
  const ro=new ResizeObserver(resize)
  ro.observe(canvas);view.observe(canvas)
  return ()=>{view.disconnect();ro.disconnect();cancelAnimationFrame(frame);clearInterval(timer);foot.remove()}
}
