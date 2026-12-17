export function board(root,on){
  const panel=root.querySelector('#studio'),canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d')
  const $=q=>panel.querySelector(q)
  const w=1200,h=720,layer=document.createElement('canvas')
  canvas.width=layer.width=w;canvas.height=layer.height=h
  const ink=layer.getContext('2d'),key='hvs-sketch-v1'
  let strokes=[],redo=[],color='#211c34',tool='pen',path,rot=0,lastX,frame,cloud=null
  try{const data=JSON.parse(localStorage.getItem(key));if(Array.isArray(data))strokes=data}catch{/* optional storage */}
  const say=msg=>$('.note').textContent=msg
  let mirror=false
  on($('.mirror'),'click',()=>{
    mirror=!mirror
    $('.mirror').setAttribute('aria-pressed',mirror)
    choose('pen')
    say(mirror?'Draw on either side to mirror your strokes.':'Normal drawing enabled.')
  })
  function stroke(s){
    paint(s)
    if(s.mirror&&s.type!=='text'){
      ink.save();ink.translate(w,0);ink.scale(-1,1);paint(s);ink.restore()
    }
  }
  function paint(s){
    ink.lineWidth=s.size;ink.lineCap='round';ink.lineJoin='round'
    ink.globalCompositeOperation=s.type==='erase'?'destination-out':'source-over'
    ink.strokeStyle=ink.fillStyle=s.color
    if(s.type==='text'){
      ink.font='bold '+(36+s.size)+'px Arial'
      ink.fillText(s.text,s.points[0][0],s.points[0][1],w-s.points[0][0]-4)
    }else{
      ink.beginPath()
      const [x,y]=s.points[0];ink.moveTo(x,y);ink.lineTo(x+.01,y)
      for(const p of s.points)ink.lineTo(...p)
      ink.stroke()
    }
  }
  function paper(){
    ctx.fillStyle='#eff9f5';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#afcec8'
    for(let y=18;y<h;y+=36)for(let x=18;x<w;x+=36)ctx.fillRect(x,y,3,3)
    ctx.drawImage(layer,0,0)
  }
  function repaint(save=true){
    if(!strokes.length)root.dispatchEvent(new Event("resetart"))
    ink.clearRect(0,0,w,h);strokes.forEach(stroke);paper()
    $('.hint').hidden=strokes.length>0
    $('.undo').disabled=!strokes.length;$('.redo').disabled=!redo.length
    if(save)try{localStorage.setItem(key,JSON.stringify(strokes));say('Saved on this device only.')}catch{say('Storage full. Download your sketch to keep it.')}
  }
  function stop(){
    cancelAnimationFrame(frame);cloud=null;$('.depth').textContent='View in 3D';$('.depth').setAttribute('aria-pressed',false)
    paper();say('Your sketch stays in this browser.')
  }
  function show(){
    ctx.fillStyle='#061615';ctx.fillRect(0,0,w,h)
    const c=Math.cos(rot),s=Math.sin(rot)
    for(const [x,y,z,col] of cloud){
      const scale=840/(1200+s*x-c*z)
      ctx.fillStyle=col;ctx.fillRect(600+(c*x+s*z)*scale,360+y*scale,5*scale,5*scale)
    }
    if(lastX==null&&!root.classList.contains('still'))rot+=.008
    if(!root.classList.contains('still'))frame=requestAnimationFrame(show)
  }
  on($('.depth'),'click',()=>{
    if(cloud)return stop()
    const pixels=ink.getImageData(0,0,w,h).data,arr=[]
    for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=3){
      const i=(y*w+x)*4
      if(pixels[i+3]>60)arr.push([x-600,y-360,100*Math.sin(x/146)*Math.cos(y/122),pixels[i]<55&&pixels[i+1]<55?'#62ffcc':`rgb(${pixels[i]},${pixels[i+1]},${pixels[i+2]})`])
    }
    if(!arr.length)return say('Draw something first, then try 3D.')
    cloud=arr.filter((_,i)=>i%Math.ceil(arr.length/18000)===0)
    rot=.15;$('.depth').textContent='Back to drawing';$('.depth').setAttribute('aria-pressed',true)
    say('Drag to rotate your sketch.');show()
  })
  on($('.launch'),'click',()=>{
    if(!cloud)$('.depth').click()
    if(!cloud)return
    root.dispatchEvent(new CustomEvent('artwork',{detail:cloud}))
    stop()
  })
  on($('.typein'),'keydown',e=>{
    if(e.key!=='Enter'||!e.target.value.trim())return
    const text=e.target.value.trim()
    const size=Number($('.size').value)
    ink.font='bold '+(36+size)+'px Arial'
    strokes.push({type:'text',color,size,text,points:[[Math.max(22,(w-ink.measureText(text).width)/2),h/2]]})
    redo=[];repaint();e.target.value=''
  })
  function choose(v){
    if(cloud)stop()
    tool=v;panel.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool))
    $('.typein').hidden=tool!=='text'
    if(tool==='text'){$('.typein').focus();say('Enter places text in the centre. Tap the board to choose a position.')}
  }
  panel.querySelectorAll('[data-tool]').forEach(b=>on(b,'click',()=>choose(b.dataset.tool)))
  panel.querySelectorAll('[data-ink]').forEach(b=>on(b,'click',()=>{
    color=b.dataset.ink
    panel.querySelectorAll('[data-ink]').forEach(el=>el.setAttribute('aria-pressed',el===b))
    if(tool==='erase')choose('pen')
  }))
  function pt(e){const r=canvas.getBoundingClientRect();return [Math.round((e.clientX-r.left)*w/r.width),Math.round((e.clientY-r.top)*h/r.height)]}
  on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    if(cloud){lastX=e.clientX;return}
    const text=$('.typein').value.trim()
    if(tool==='text'&&!text){say('Type a message first, then tap the board.');$('.typein').focus();return}
    const p=pt(e),size=Number($('.size').value)
    if(tool==='text'){p[0]=Math.min(w-120,p[0]);p[1]=Math.max(70,p[1])}
    path={mirror,type:tool,color,size:tool==='erase'?size*4:size,points:[p],text:tool==='text'?text:''}
    strokes.push(path);redo=[];repaint(false)
  })
  on(canvas,'pointermove',e=>{
    if(!e.isPrimary)return
    if(cloud&&lastX!=null){rot+=(e.clientX-lastX)*.012;lastX=e.clientX;if(root.classList.contains('still'))show();return}
    if(!path||path.type==='text')return
    path.points.push(pt(e));stroke({...path,points:path.points.slice(-2)});paper()
  })
  on(canvas,'lostpointercapture',()=>{lastX=null;if(path){path=null;repaint()}})
  for(const [sel,a] of [['.undo',()=>{if(strokes.length)redo.push(strokes.pop())}],['.redo',()=>{if(redo.length)strokes.push(redo.pop())}],['.clear',()=>{redo=strokes.slice().reverse();strokes=[]}]]){
    on($(sel),'click',()=>{if(cloud)stop();a();repaint()})
  }
  on($('.download'),'click',()=>{
    const dialog=document.createElement('dialog')
    dialog.setAttribute('aria-label','Save your sketch')
    dialog.innerHTML='<button class="close" aria-label="Close image">×</button><img alt="Your exported sketch" style="display:block;width:100%;border-radius:12px;margin-bottom:16px"><a download="harsh-studio.png" class="pill" style="width:fit-content">Download PNG ↓</a><p style="margin-top:16px">You can also long-press or right-click the image to save it.</p>'
    const image=dialog.querySelector('img'),link=dialog.querySelector('a')
    image.src=canvas.toDataURL('image/png')
    link.href=image.src
    let file
    canvas.toBlob(blob=>{
      if(blob&&dialog.open){file=URL.createObjectURL(blob);link.href=file}
    },'image/png')
    root.append(dialog)
    dialog.querySelector('button').onclick=()=>dialog.close()
    dialog.onclose=()=>{if(file)URL.revokeObjectURL(file);dialog.remove()}
    dialog.showModal()
  })
  const obs=new IntersectionObserver(([e])=>{if(!e.isIntersecting&&cloud)stop()});obs.observe(panel)
  repaint(false)
  return ()=>{obs.disconnect();cancelAnimationFrame(frame)}
}
