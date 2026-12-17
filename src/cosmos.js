// A tilted accretion disk and a warped photon ring. Texture coordinates move
// at different angular velocities so that the inner edge travels faster.
export function cosmos(root,on){
  const $=q=>root.querySelector(q), art=$('.art'),c=$('#planet'),dust=$('#dust'),sky=$('#sky')
  const gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:false})
  let draw,release=()=>{}
  if(gl){
    const pr=gl.createProgram()
    function add(type,source){
      const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s)
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(pr,s);gl.deleteShader(s)
    }
    add(gl.VERTEX_SHADER,'attribute vec2 pos;varying vec2 uv;void main(){uv=pos;gl_Position=vec4(pos,0.,1.);}')
    add(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec2 uv;
      uniform vec4 params;
      uniform float tilt;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
      }
      float fog(vec2 p){
        return .5*noise(p)+.28*noise(p*2.1)+.15*noise(p*4.2)+.07*noise(p*8.4);
      }
      float spike(float d,float k){return 1./(1.+k*d*d);}
      void main(){
        float t=params.x,roll=params.y;
        vec2 p=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*uv;
        float r=length(p),a=atan(p.y,p.x);
        float R=.351;
        vec2 ray=p/(r+.00001);
        float swirl=atan(sin(a+t*.23),cos(a+t*.23));
        float n=fog(vec2(r*25.+sin(2.*a+t*.25),sin(swirl)*3.+cos(swirl)*2.));
        float y=p.y+tilt*(.46+.55*smoothstep(.22,.84,abs(p.x)))+.028;
        float d=length(vec2(p.x,y/(.08+tilt*.36)));
        float fl=atan(y*5.,p.x);
        float phase=fl+t*.75/(.18+d*d);
        float grain=fog(vec2(62.*d+.68*sin(phase*4.),5.*cos(phase)+.78*sin(phase*13.)));
        float fil=pow(max(.001,grain),2.4)*2.8;
        float cloud=fog(ray*3.1+vec2(r*9.-t*.3,1.4));
        float dr=r-R;
        float arc=exp(-abs(dr)*13.)*(.32+1.65*n*n)+spike(dr-.008,38000.)*.78;
        arc+=pow(n,3.)*exp(-abs(dr)*5.)*1.4;
        float gate=smoothstep(.17,.26,d)*(1.-smoothstep(.76,1.18,d));
        float disk=gate*(.3+fil*1.6)*(.7+.24*sin(d*255.+grain*7.));
        disk+=exp(-abs(y)*28.)*(.22+grain)*smoothstep(.28,.49,abs(p.x));
        float mask=smoothstep(R-.009,R+.005,r);
        float flame=pow(max(0.,1.-abs(y)*9.),4.)*(.28+fil);
        float fade=1.-smoothstep(.74,1.,r);
        float energy=(arc*mask*(1.1+.58*ray.y)+disk+flame)*fade;
        vec3 cold=vec3(.15,.37,1.),hot=vec3(1.,.24,.09);
        vec3 hue=mix(cold,vec3(.65,.21,1.),smoothstep(-.8,.3,p.x));
        hue=mix(hue,hot,smoothstep(.0,.6,p.x+.18*p.y));
        vec3 col=energy*hue*1.48;
        col+=vec3(.92,.9,1.)*pow(max(energy-.4,0.),1.65);
        col+=vec3(.2,.22,.7)*mask*exp(-abs(dr)*4.)*cloud*fade;
        col+=vec3(.45,.51,1.)*spike(dr+.018,260000.);
        col+=vec3(.7,.56,1.)*spike(dr-.02,62000.)*mask*.55;
        float shadow=1.-smoothstep(.33,.36,r);
        col+=vec3(.007,.005,.021)*shadow;
        float alpha=max(shadow,clamp(max(col.r,max(col.g,col.b))*2.,0.,1.));
        gl_FragColor=vec4(col/max(.001,alpha),alpha);
      }`)
    gl.linkProgram(pr);gl.useProgram(pr)
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
    const loc=gl.getAttribLocation(pr,'pos'),u=gl.getUniformLocation(pr,'params'),v=gl.getUniformLocation(pr,'tilt')
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0)
    draw=(t,r,p)=>{gl.viewport(0,0,c.width,c.height);gl.uniform4f(u,t,r,0,0);gl.uniform1f(v,p);gl.drawArrays(gl.TRIANGLES,0,3)}
    release=()=>{gl.deleteBuffer(buffer);gl.deleteProgram(pr)}
  }else{
    const ctx=c.getContext('2d')
    // Prepaint the atmospheric rim once. The moving bands are projected
    // in two passes to occlude the back half of the ring behind the planet.
    const planet=document.createElement('canvas')
    planet.width=planet.height=800
    const body=planet.getContext('2d')
    body.translate(400,400)
    const haze=body.createRadialGradient(0,0,218,0,0,396)
    for(const [u,color] of [[0,'#919fff'],[.09,'#7864e95c'],[.34,'#7548cd23'],[1,'#8a3dff00']])haze.addColorStop(u,color)
    body.fillStyle=haze;body.fillRect(-400,-400,800,800)
    const sphere=body.createRadialGradient(-60,58,30,0,0,225)
    for(const [u,color] of [[0,'#050411'],[.66,'#090b21'],[.91,'#161942'],[.98,'#352e7e'],[1,'#abbfff']])sphere.addColorStop(u,color)
    body.beginPath();body.arc(0,0,224,0,Math.PI*2);body.fillStyle=sphere;body.fill()
    body.clip()
    for(let i=0;i<260;i++){
      const y=i*1.8-228
      body.beginPath();body.moveTo(-250,y);body.quadraticCurveTo(0,y-68,250,y-5)
      body.lineWidth=.8+Math.sin(i*.37)*.65;body.strokeStyle='rgba(122,137,254,'+(.045+.035*Math.sin(i*.22))+')';body.stroke()
    }
    draw=(t,r,p)=>{
      const s=c.width/2
      ctx.setTransform(s,0,0,s,s,s);ctx.clearRect(-1,-1,2,2);ctx.rotate(-r)
      const glow=ctx.createLinearGradient(-.95,0,.95,0)
      ;['#6682fc','#9dcaff','#d8dbff','#967bff','#df9afc','#ffb093','#ff7b55'].forEach((color,i)=>glow.addColorStop(i/6,color))
      ctx.strokeStyle=glow
      for(let pass=0;pass<2;pass++){
        if(pass===1)ctx.drawImage(planet,-.64,-.64,1.28,1.28)
        for(let j=0;j<145;j++){
          const u=j/145,d=.42+.50*u
          const strength=Math.pow(Math.sin(u*Math.PI),.65)
          const wave=Math.sin(j*.7+t*.75)+Math.sin(j*.22-t*.5)+Math.cos(j*.35+t)
          ctx.lineWidth=.004+.002*Math.cos(j*.6)
          ctx.globalAlpha=(.56+.11*wave)*strength
          if(j===64||j===108||j===20){ctx.globalAlpha=.95;ctx.lineWidth=.003}
          ctx.beginPath();ctx.ellipse(0,.09,d,d*p,0,pass?0:Math.PI,pass?Math.PI:2*Math.PI);ctx.stroke()
        }
        ctx.globalAlpha=1
      }
    }
  }
  const skyctx=sky.getContext('2d'),dc=dust.getContext('2d')
  let mode=0,px=0,py=0,rot=0,tilt=.14,target=.35,drag=false,x,y,time=0,frame=0,last=0,show=true,points=[],spin=0
  const names=['Eclipse','Knot','Bloom','Helix','Sketch']
  const still=()=>root.classList.contains('still')
  let seed=31
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
  function stars(){
    const w=sky.width,h=sky.height;seed=42
    skyctx.clearRect(0,0,w,h)
    for(let i=0;i<1450;i++){
      const x=random()*w,y=random()*h,r=random()**5*1.8+.3
      skyctx.fillStyle='rgba(190,205,255,'+(.07+random()*.66)+')'
      skyctx.fillRect(x,y,r,r)
      if(i%89===0){
        const g=skyctx.createRadialGradient(x,y,0,x,y,16)
        g.addColorStop(0,'#fbfdff');g.addColorStop(.15,'#7cb5ff88');g.addColorStop(1,'#687fff00')
        skyctx.fillStyle=g;skyctx.fillRect(x-16,y-16,32,32)
        skyctx.fillStyle='#acdaff99';skyctx.fillRect(x-6,y,12,1);skyctx.fillRect(x,y-6,1,12)
      }
    }
  }
  const grains=Array.from({length:1250},()=>[random()*6.283,.47+random()**1.5*.51,random(),random()])
  function paint(){
    const scale=dust.width/2
    dc.setTransform(scale,0,0,scale,scale,scale);dc.clearRect(-1,-1,2,2)
    if(mode===4){
      const alpha=spin+Math.sin(time*.65)*.6,cos=Math.cos(alpha),sin=Math.sin(alpha)
      for(const [x,y,z,color] of points){
        const f=1/(1+.37*(sin*x+cos*z))
        dc.fillStyle=color;dc.fillRect((cos*x-sin*z)*f,(y+py*z*.4)*f,.009*f,.009*f)
      }
      return
    }
    if(mode!==0)return
    const roll=rot+Math.sin(time*.36)*.055
    draw(time,roll,tilt)
    dc.rotate(-roll)
    for(const [a,r,s,k] of grains){
      const theta=a+time*.25/(r*r),x=r*Math.cos(theta),z=r*Math.sin(theta)
      const y=z*tilt+(s-.5)*(.05+r*.08)+.09
      if(z<0&&Math.hypot(x,y)<.4)continue
      dc.fillStyle=x<0?'#b6ddff':'#ffd5cb';dc.globalAlpha=k*.85
      dc.fillRect(x,y,.001+k*.003,.001+k*.003)
    }
    dc.globalAlpha=1
  }
  function tick(now){
    frame=0
    if(!show||document.hidden||art.hidden||!dust.width)return
    if(!still())time+=Math.min(.045,(now-last)/1000)
    last=now
    rot+=(target+px*.16-rot)*.09;tilt+=((.15+py*.075)-tilt)*.1
    paint()
    if(!still()&&(mode===0||mode===4))wake()
  }
  function wake(){if(!frame)frame=requestAnimationFrame(tick)}
  const size=new ResizeObserver(()=>{
    dust.width=dust.height=Math.min(1500,Math.round(dust.clientWidth*Math.min(2,devicePixelRatio)))
    c.width=c.height=Math.min(1050,dust.width)
    sky.width=sky.clientWidth*1.4;sky.height=sky.clientHeight*1.4;stars();wake()
  })
  size.observe(art);size.observe(sky)
  const eye=new IntersectionObserver(([entry])=>{show=entry.isIntersecting;if(show)wake()})
  eye.observe(art);on(document,'visibilitychange',wake)
  function change(next){
    mode=next
    art.dataset.mode=String(mode)
    root.dispatchEvent(new CustomEvent('mesh',{detail:mode}))
    $('.shapeName').textContent='0'+(mode+1)+' / '+names[mode]
    if(!still())(mode===0?c:mode===4?dust:$('#sculpt')).animate([{opacity:.32,transform:'scale(.88) rotate(-7deg)'},{opacity:1,transform:'scale(1) rotate(0deg)'}],{duration:690,easing:'cubic-bezier(.15,.8,.25,1)'})
    wake()
  }
  root.querySelectorAll('[data-step]').forEach(b=>on(b,'click',()=>{
    const total=points.length?5:4
    change((mode+Number(b.dataset.step)+total)%total)
  }))
  on(root,'artwork',e=>{
    const coords=e.detail
    let minX=1200,maxX=0,minY=720,maxY=0
    for(const [x,y] of coords){minX=Math.min(x,minX);minY=Math.min(y,minY);maxX=Math.max(x,maxX);maxY=Math.max(y,maxY)}
    const scale=1.45/Math.max(maxX-minX,maxY-minY,200)
    points=coords.map(([x,y,z,color])=>[(x-(maxX+minX)/2)*scale,(y-(maxY+minY)/2)*scale,z*.0016,color])
    spin=0;change(4);art.scrollIntoView({block:'center',behavior:still()?'instant':'smooth'})
    $('.backStudio').hidden=false
  })
  on(root,'resetart',()=>{points=[];if(mode===4)change(0);$('.backStudio').hidden=true})
  on(dust,'pointerdown',e=>{x=e.clientX;y=e.clientY;drag=true;dust.setPointerCapture(e.pointerId)})
  on(dust,'lostpointercapture',()=>{drag=false})
  on(window,'pointermove',e=>{
    if(drag){
      target+=(e.clientX-x)*.006;spin+=(e.clientX-x)*.012;py=Math.min(1,Math.max(-1,py+(e.clientY-y)*.01))
      x=e.clientX;y=e.clientY;if(still())rot=target
    }else if(!still()&&e.pointerType!=='touch'){
      px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5
      sky.style.transform='translate('+px*18+'px,'+py*14+'px)'
    }
    wake()
  })
  on(dust,'keydown',e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      const delta=e.key==='ArrowLeft'?-.2:.2;target+=delta;spin+=delta;rot=target;wake()
    }
  })
  on($('.pause'),'click',wake)
  on(window,'scroll',()=>{
    if(still())return
    const s=Math.min(1,scrollY/innerHeight)
    // Keep the sculpture and controls anchored as the sky moves.
    sky.style.translate='0 '+s*110+'px'
  })
  change(0)
  return ()=>{eye.disconnect();size.disconnect();cancelAnimationFrame(frame);release()}
}
