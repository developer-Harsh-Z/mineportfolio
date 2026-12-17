// Morph closed curves with a common winding, then sweep a ridged tube in 3D.
export function kinetic(root,listen){
  const canvas=root.querySelector('#sculpt'), tau=2*Math.PI
  const {sin,cos,hypot}=Math
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false})
  const ctx=gl?null:canvas.getContext('2d')
  const steps=gl?360:200, sides=gl?64:28
  const verts=new Float32Array((steps+1)*(sides+1)*7)
  let upload
  if(gl){
    const program=gl.createProgram()
    function shader(type,src){
      const s=gl.createShader(type)
      gl.shaderSource(s,src);gl.compileShader(s)
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(program,s);gl.deleteShader(s)
    }
    shader(gl.VERTEX_SHADER,`
    attribute vec3 point, normal;
    attribute float u;
    varying vec3 n, p;
    varying float arc;
    void main(){
      arc=u; n=normal;p=point;
      float w=1.-point.z*.07;
      gl_Position=vec4(point.xy*.327,-point.z*.21,w);
    }`)
    shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec3 n,p;
    varying float arc;
    uniform float t;
    float band(float x, float w){return exp(-x*x/w);}
    void main(){
      vec3 N=normalize(n);
      vec3 V=normalize(vec3(-p.xy*.07,1.-p.z*.07));
      vec3 r=reflect(-V,N);
      float ridge=sin(arc*6.2831853*128.);
      float y=r.y+.24*sin(r.x*4.+r.z*3.+t*.45)+.14*r.x+.015*ridge;
      float hue=sin(r.x*3.+p.x*1.3+t*.38+r.z);
      vec3 violet=vec3(.49,.29,1.);
      vec3 blue=vec3(.21,.52,1.);
      vec3 pearl=mix(vec3(.52,.98,1.),vec3(1.,.59,.94),.5+.5*hue);
      vec3 base=mix(vec3(.035,.018,.105),mix(blue,violet,.5+.5*hue),.22+.62*smoothstep(-.4,.85,y));
      base+=vec3(.23,.17,.34)*band(y-.46,.043);
      base+=pearl*(band(y-.38,.009)+.65*band(y+.69,.02));
      base+=vec3(1.,.98,1.)*(band(y-.33,.0018)+.8*band(y+.59,.0008));
      base+=mix(blue,pearl,.5+.5*hue)*band(r.x-.76+.25*r.y,.013);
      base+=violet*.65*band(y+.26,.016);
      base+=vec3(.95,.86,1.)*pow(1.-abs(dot(N,V)),3.);
      base*=.88+.12*ridge;
      base*=.82+.18*smoothstep(-1.,1.,p.z);
      gl_FragColor=vec4(base,1.);
    }`)
    gl.linkProgram(program);gl.useProgram(program)
    const buf=gl.createBuffer(),idx=gl.createBuffer(),indices=[]
    gl.bindBuffer(gl.ARRAY_BUFFER,buf)
    for(const [attr,size,off] of [['point',3,0],['normal',3,12],['u',1,24]]){
      const loc=gl.getAttribLocation(program,attr);gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc,size,gl.FLOAT,false,28,off)
    }
    for(let a=0;a<steps;a++)for(let b=0;b<sides;b++){
      const i=a*(sides+1)+b,j=i+sides+1
      indices.push(i,j,i+1,i+1,j,j+1)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
    gl.enable(gl.DEPTH_TEST)
    const time=gl.getUniformLocation(program,'t')
    upload=t=>{
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform1f(time,t)
      gl.bufferData(gl.ARRAY_BUFFER,verts,gl.DYNAMIC_DRAW)
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
    }
  }
  const names=['Knot','Bloom','Helix']
  let mode=0,weights=[1,0,0],yaw=0,pitch=0,ry=0,rx=0,lastX,lastY,drag=false,frame,elapsed=0,last=0,visible=true
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let paused=reduced.matches
  function render(time){
    ry+=(yaw-ry)*.095;rx+=(pitch-rx)*.095
    const A=rx+.25*sin(time*.61)+.22,B=ry+time*.29+Math.min(1,scrollY/innerHeight)*1.9,C=.3*sin(time*.47)-.18
    const points=[]
    for(let i=0;i<3;i++)weights[i]+=((mode===i?1:0)-weights[i])*.065
    const [k,b,h]=weights
    for(let i=0;i<steps;i++){
      const u=i*tau/steps, r=1.57+.49*cos(5*u+time*.3)
      const x=k*(sin(u)+2*sin(2*u))*.8+b*r*cos(u)+h*1.95*sin(u)
      const y=k*(cos(u)-2*cos(2*u))*.8+b*r*sin(u)+h*1.35*sin(2*u)
      const z=-k*.95*sin(3*u)+b*.85*sin(5*u+time*.3)+h*1.3*cos(u)
      const xx=x*cos(B)+z*sin(B),zz=z*cos(B)-x*sin(B),yy=y*cos(A)-zz*sin(A)
      points.push([xx*cos(C)-yy*sin(C),yy*cos(C)+xx*sin(C),zz*cos(A)+y*sin(A),.51+.09*h+.075*sin(u*6+time*1.1)])
    }
    if(ctx){
      const s=canvas.width/6.12
      ctx.setTransform(s,0,0,-s,canvas.width/2,canvas.width/2);ctx.clearRect(-4,-4,8,8)
      const sorted=points.map(([x,y,z,r],i)=>({x,y,z,r,i})).sort((a,b)=>a.z-b.z)
      for(const {x,y,r,i} of sorted){
        const [xx,yy]=points[(i+1)%steps],l=hypot(xx-x,yy-y)||1
        const dx=-(yy-y)/l*r,dy=(xx-x)/l*r
        const g=ctx.createLinearGradient(x-dx,y-dy,x+dx,y+dy)
        ;['#c3eaff','#593bfb','#231052','#8343ec','#ffccff','#d9ffff','#5651de','#211345','#74d6ff'].forEach((c,i)=>g.addColorStop(i/8,c))
        ctx.strokeStyle=g;ctx.lineWidth=r*2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke()
      }
      return
    }
    let v=0
    for(let i=0;i<=steps;i++){
      const a=points[(i+steps-1)%steps],b=points[(i+1)%steps],[x,y,z,r]=points[i%steps]
      let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
      const len=hypot(dx,dy,dz)||1;dx/=len;dy/=len;dz/=len
      const d=hypot(dx,dy)||.00001,ux=-dy/d,uy=dx/d
      for(let j=0;j<=sides;j++){
        const c=cos(tau*j/sides),s=sin(tau*j/sides)
        const nx=ux*c-uy*dz*s,ny=uy*c+ux*dz*s,nz=d*s
        verts[v++]=x+r*nx;verts[v++]=y+r*ny;verts[v++]=z+r*nz
        verts[v++]=nx;verts[v++]=ny;verts[v++]=nz;verts[v++]=i/steps
      }
    }
    upload(time)
  }
  function tick(now){
    frame=0
    if(!visible||document.hidden)return
    if(!paused&&!drag)elapsed+=Math.min(.045,(now-last)/1000)
    last=now;render(elapsed)
    if(!paused||Math.abs(ry-yaw)+Math.abs(rx-pitch)>.001||weights[mode]<.999)wake()
  }
  function wake(){if(!frame)frame=requestAnimationFrame(tick)}
  const resize=new ResizeObserver(()=>{
    canvas.height=canvas.width=Math.min(1480,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)))
    wake()
  })
  resize.observe(canvas)
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake()})
  observer.observe(canvas);listen(document,'visibilitychange',wake)
  listen(canvas,'pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)})
  listen(canvas,'pointermove',e=>{
    if(!drag)return
    yaw+=(e.clientX-lastX)*.014;pitch+=(e.clientY-lastY)*.014;lastX=e.clientX;lastY=e.clientY;wake()
  })
  listen(canvas,'lostpointercapture',()=>{drag=false;wake()})
  listen(canvas,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){yaw+=e.key==='ArrowLeft'?-.42:.42;wake()}})
  const pause=root.querySelector('.pause')
  function sync(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Play motion':'Pause motion');root.classList.toggle('still',paused)}
  sync()
  listen(pause,'click',()=>{paused=!paused;sync();wake()})
  root.querySelectorAll('[data-step]').forEach(el=>listen(el,'click',()=>{
    mode=(mode+Number(el.dataset.step)+3)%3
    root.querySelector('.shapeName').textContent='0'+(mode+1)+' / '+names[mode]
    if(reduced.matches)weights=weights.map((_,i)=>Number(i===mode))
    wake()
  }))
  wake()
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();resize.disconnect()}
}
