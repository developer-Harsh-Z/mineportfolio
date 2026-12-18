import {guideReply} from './guide.js'

export function utilities(root,env,home){
  const tray=document.createElement('div')
  tray.className='signalTray'
  tray.innerHTML=`<div class="dock"><button aria-expanded="false" aria-controls="guide"><i>◉ ◉</i> H-Bot</button><button aria-expanded="false" aria-controls="radio">♫ &nbsp;Sound</button></div>
  <aside id="guide" hidden aria-label="Portfolio guide"><div class="trayHead"><b>H-Bot</b><button aria-label="Close guide">×</button></div>
  <div role="log" aria-live="polite" class="messages"><p>Hi, I’m Harsh’s guide. Ask about his work or explore the portfolio with me.</p></div>
  <div class="quick"><button>Projects</button><button>Skills</button>${home?'<button class="tour">Take a tour</button>':'<a href="/">Home ↗</a>'}</div>
  <form><input required maxlength="600" autocomplete="off" aria-label="Question for H-Bot" placeholder="Ask about Harsh…"><button aria-label="Ask">↑</button></form></aside>
  <aside id="radio" hidden aria-label="Music player"><div class="trayHead"><b>Signal radio</b><button aria-label="Close sound controls">×</button></div>
  <div class="meter" aria-hidden="true">${Array.from({length:38},(_,i)=>`<i style="height:${12+36*Math.sin(i*.29)**2+16*Math.sin(i*2)**2}px;animation-delay:-${i*.14}s"></i>`).join('')}</div>
  <p class="track" aria-live="polite">01 / Night tide</p>
  <div class="quick"><button class="play">Play</button><button class="shuffle">Shuffle ↻</button><input type="range" aria-label="Volume" min="0" max="100" value="32"></div>
  ${env?.VITE_YT_API_KEY?'<button class="stream">Find a lo-fi track ↗</button><div class="video"></div>':''}</aside>`
  root.append(tray)
  const $=s=>tray.querySelector(s)
  const buttons=tray.querySelectorAll('.dock button')
  function open(target){
    buttons.forEach(b=>{
      const panel=$('#'+b.getAttribute('aria-controls'))
      panel.hidden=target!==b;b.setAttribute('aria-expanded',String(!panel.hidden))
    })
  }
  buttons.forEach(b=>b.onclick=()=>open(b.getAttribute('aria-expanded')==='true'?null:b))
  tray.querySelectorAll('.trayHead button').forEach((b,i)=>b.onclick=()=>{open(null);buttons[i].focus()})
  document.addEventListener('keydown',e=>{if(e.key==='Escape')open(null)})
  const history=[],input=$('form input')
  function line(text,mine=false){
    const row=document.createElement('p')
    row.textContent=text;if(mine)row.className='mine'
    $('.messages').append(row);$('.messages').scrollTop=$('.messages').scrollHeight
    return row
  }
  async function ask(text){
    if(!text||input.disabled)return
    line(text,true);input.value='';input.disabled=true
    const row=line('Thinking…')
    let answer=guideReply(text),source='Local guide'
    if(env){
      try{
        const response=await fetch('/api/hbot',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:text,history:history.slice(-4)}),signal:AbortSignal.timeout(12000)})
        if(!response.ok){
          const reason=(await response.json().catch(()=>null))?.reason
          source='Local guide · '+({offline:'AI offline',busy:'AI busy',unavailable:'AI service unavailable',timeout:'AI timed out'}[reason]||'AI request failed')
        }else{
          const result=await response.json()
          if(typeof result.answer==='string'&&result.answer.trim()){
            answer=result.answer.trim()
            source='Live AI'
          }
        }
      }catch{source='Local guide · Connection issue'}
    }
    history.push({role:'user',content:text},{role:'bot',content:answer})
    input.disabled=false
    const label=document.createElement('small')
    label.textContent=source
    label.style.cssText='display:block;color:var(--accent);font:11px monospace;letter-spacing:.08em;text-transform:uppercase;margin-bottom:5px'
    row.replaceChildren(label,document.createTextNode(answer))
    $('.messages').scrollTop=$('.messages').scrollHeight
  }
  $('form').onsubmit=e=>{e.preventDefault();ask(input.value.trim())}
  tray.querySelectorAll('#guide .quick button:not(.tour)').forEach(b=>b.onclick=()=>ask(b.textContent))
  if(home){
    let step=0
    const tour=[['projects','Browse 10 projects. Open a card to see its workflow.'],['studio','Draw with Mirror or type your name and launch it into orbit.'],['about','Here’s Harsh’s background and toolkit.'],['experience','Expand any role, or visit the full experience page.'],['reach','Write a message or record a voice note here.']]
    $('.tour').onclick=()=>{
      const [id,copy]=tour[step++]
      document.getElementById(id).scrollIntoView({behavior:root.classList.contains('still')?'instant':'smooth'})
      line(copy)
      if(step===tour.length)step=0
      $('.tour').textContent=step?'Next stop →':'Take a tour'
    }
  }
  let audio,level,index=0
  const tracks=[['Night tide',110,164.81,220,277.18,329.63],['First light',130.81,196,261.63,329.63,392],['Deep space',98,146.83,220,293.66,349.23]]
  const volume=$('#radio input')
  volume.oninput=()=>{if(level)level.gain.setTargetAtTime(volume.value/100, audio.currentTime,.04)}
  function stop(){
    if(audio)audio.close()
    audio=level=null;$('.play').textContent='Play';$('.meter').classList.remove('playing')
    buttons[1].textContent='♫  Sound'
  }
  function play(){
    stop()
    if($('.video'))$('.video').replaceChildren()
    audio=new AudioContext();level=audio.createGain();level.connect(audio.destination);level.gain.value=volume.value/100
    tracks[index].slice(1).forEach((hz,i)=>{
      const tone=audio.createOscillator(),gain=audio.createGain(),swell=audio.createOscillator(),range=audio.createGain()
      tone.frequency.value=hz;swell.frequency.value=.035+i*.016;range.gain.value=.042;gain.gain.value=.045
      swell.connect(range).connect(gain.gain);tone.connect(gain).connect(level);tone.start();swell.start()
    })
    $('.play').textContent='Stop';$('.meter').classList.add('playing');buttons[1].textContent='♫  Playing'
  }
  $('.play').onclick=()=>audio?stop():play()
  $('.shuffle').onclick=()=>{index=(index+1+Math.floor(Math.random()*2))%tracks.length;$('.track').textContent='0'+(index+1)+' / '+tracks[index][0];play()}
  if($('.stream'))$('.stream').onclick=async()=>{
    const slot=$('.video')
    slot.textContent='Looking for music…'
    try{
      const url=new URL('https://www.googleapis.com/youtube/v3/search')
      url.search=new URLSearchParams({part:'snippet',type:'video',videoEmbeddable:'true',maxResults:12,q:'lofi instrumental music',key:env.VITE_YT_API_KEY})
      const list=(await (await fetch(url)).json()).items,id=list[Math.floor(Math.random()*list.length)].id.videoId
      if(!/^[\w-]{11}$/.test(id))throw Error()
      stop()
      const frame=document.createElement('iframe');frame.title='YouTube music';frame.src='https://www.youtube.com/embed/'+id
      slot.replaceChildren(frame)
    }catch{slot.textContent='Streaming unavailable. Try a built-in soundscape.'}
  }
  addEventListener('pagehide',stop)
}

export function contact(root,env){
  const panel=document.createElement('section')
  panel.id='contact'
  const online=!!env?.contactEnabled
  panel.innerHTML=`<div class="filters"><button aria-pressed="true">Write a message</button><button aria-pressed="false">Voice note</button></div>
  <form class="compose"><div class="fields">
  <label>Your name<input name="sender" autocomplete="name" required maxlength="90"></label>
  <label>Email<input name="email" autocomplete="email" type="email" required maxlength="180"></label>
  <label>Topic<select name="intent"><option>Collaboration</option><option>Job offer</option><option>Freelance</option><option>Just saying hi</option></select></label>
  <label>Message<textarea name="message" maxlength="2000" rows="5" required placeholder="What are you working on?"></textarea></label>
  <div class="recording" hidden><button type="button" class="record">● Start recording</button><span role="status">Up to 60 seconds</span>
  <label>Or upload a WebM recording (up to 3 MB)<input class="upload" type="file" accept=".webm,audio/webm"></label>
  <audio controls hidden></audio><button hidden class="transcribe record" type="button">Transcribe with AI</button><small>Transcribe sends your recording to Groq for speech recognition. Review the text before sending your message.</small><a hidden>Save recording ↓</a>
  <label>Transcript or note<textarea name="transcript" rows="3" maxlength="2000" placeholder="Add a note or edit the transcript"></textarea></label></div>
  <button class="pill orange submit"></button><p class="feedback" role="status"></p></div>
  <aside><div class="eyebrow">Live preview</div><h3>Message pulse<span>.</span></h3><div class="bars" aria-hidden="true"></div><p class="counter"></p><p class="keywords"></p><p class="delivery"></p></aside></form>`
  root.querySelector('.mail').after(panel)
  const $=s=>panel.querySelector(s),form=$('form'),f=form.elements,voiceBox=$('.recording'),player=$('audio'),save=$('.recording a'),status=$('.recording span'),record=$('.record'),send=$('.submit')
  const modes=panel.querySelectorAll('.filters button')
  let voice=false,stream,recorder,timer,ticker,clip,busy=false
  const transcribe=$('.transcribe'),upload=$('.upload')
  function encode(blob){
    return new Promise((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result.split(',')[1])
      reader.onerror=reject
      reader.readAsDataURL(blob)
    })
  }
  function review(blob){
    if(!blob?.size||blob.size>3000000){status.textContent='Choose a recording under 3 MB.';return}
    if(player.src)URL.revokeObjectURL(player.src)
    clip=blob
    player.src=save.href=URL.createObjectURL(clip)
    save.download='voice-note.'+(clip.type.includes('mp4')?'m4a':clip.type.includes('ogg')?'ogg':'webm')
    player.hidden=save.hidden=transcribe.hidden=false
    record.textContent='Record again'
    f.transcript.value='';pulse()
    status.textContent='Ready to review'
  }
  upload.onchange=()=>{
    const file=upload.files[0]
    if(file&&/\.webm$/i.test(file.name))review(file)
    else status.textContent='Please choose a WebM audio file.'
    upload.value=''
  }
  transcribe.onclick=async()=>{
    if(!clip||busy)return
    busy=record.disabled=transcribe.disabled=upload.disabled=send.disabled=f.transcript.readOnly=true
    status.textContent='Transcribing…'
    try{
      const reply=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'transcribe',base64Audio:await encode(clip)}),signal:AbortSignal.timeout(30000)})
      const result=await reply.json()
      if(!reply.ok||!result.text)throw Error()
      f.transcript.value=(f.transcript.value.trim()+' '+result.text).trim().slice(0,2000)
      status.textContent='Transcript ready. Review it below.'
      pulse()
    }catch{status.textContent='No transcript available. Retry or type a note.'}
    finally{busy=record.disabled=transcribe.disabled=upload.disabled=send.disabled=f.transcript.readOnly=false}
  }
  function pulse(){
    const value=(voice?f.transcript:f.message).value.trim()
    const words=value.match(/\S+/g)||[]
    $('.counter').textContent=words.length+' words · '+value.length+' characters'
    $('.keywords').textContent=[...new Set(words.filter(w=>w.length>=5))].slice(0,4).join('  /  ')
    $('.bars').innerHTML=Array.from({length:34},(_,i)=>'<i style="height:'+Math.min(100,4+(words[i%words.length]?.length||0)*(3+5*Math.cos(i*.6)**2))+'%"></i>').join('')
  }
  form.oninput=pulse
  function finish(){
    clearTimeout(timer);clearInterval(ticker)
    if(recorder?.state==='recording')recorder.stop()
    stream?.getTracks().forEach(t=>t.stop())

  }
  function switchMode(next){
    if(busy)return
    if(!next){finish();player.pause()}
    voice=next
    modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===voice)))
    for(const field of [f.intent,f.message]){field.disabled=voice;field.parentElement.hidden=voice}
    voiceBox.hidden=!voice
    send.textContent=online?(voice?'Send voice note ↗':'Send message ↗'):'Open email draft ↗'
    $('.delivery').textContent=online?'Review your message before sending.':voice?'Save the recording and attach it to your email.':'Your email app will open with a draft.'
    $('.feedback').textContent='';pulse()
  }
  modes.forEach((b,i)=>b.onclick=()=>switchMode(i===1));switchMode(false)
  record.onclick=async()=>{
    if(recorder?.state==='recording'){finish();return}
    record.disabled=upload.disabled=send.disabled=true
    transcribe.hidden=true
    try{
      if(!window.MediaRecorder||!navigator.mediaDevices)throw Error()
      stream=await navigator.mediaDevices.getUserMedia({audio:true})
      if(!voice){finish();upload.disabled=send.disabled=false;return}
      const chunks=[]
      const mimeType=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t))
      const current=new MediaRecorder(stream,{...(mimeType?{mimeType}:{}),audioBitsPerSecond:64000})
      recorder=current
      current.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
      const start=Date.now()
      current.onstop=()=>{
        finish()
        review(new Blob(chunks,{type:current.mimeType}))
        upload.disabled=send.disabled=false
      }
      current.start()
      clip=null;player.pause();player.hidden=save.hidden=true
      record.textContent='■ Stop recording';status.textContent='Recording · 0s'
      ticker=setInterval(()=>status.textContent='Recording · '+Math.floor((Date.now()-start)/1000)+'s',1000)
      timer=setTimeout(finish,60000)
    }catch{finish();upload.disabled=send.disabled=false;transcribe.hidden=!clip;status.textContent='Microphone unavailable. Upload a recording or use text.'}
    finally{record.disabled=false}
  }
  addEventListener('pagehide',finish)
  form.onsubmit=async e=>{
    e.preventDefault()
    if(busy)return
    const feedback=$('.feedback')
    if(!f.sender.value.trim()||(!voice&&!f.message.value.trim())){feedback.textContent='Enter your name and message.';return}
    if(voice&&!clip){feedback.textContent='Record a voice note first.';return}
    const data={name:f.sender.value.trim(),email:f.email.value,intent:voice?'Voicemail':f.intent.value,message:(voice?f.transcript:f.message).value.trim()||'(Voice note)'}
    const href='mailto:harshvardhansingh.ds@gmail.com?subject='+encodeURIComponent(data.intent)+'&body='+encodeURIComponent([data.message,data.name,data.email].join('\n'))
    if(!online){location.href=href;return}
    busy=record.disabled=send.disabled=upload.disabled=transcribe.disabled=true;feedback.textContent='Sending…'
    try{
      if(voice){
        data.base64Audio=await encode(clip)
        data.seconds=Number.isFinite(player.duration)?player.duration:null
      }
      const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,action:'send'}),signal:AbortSignal.timeout(30000)})
      if(!r.ok||!(await r.json()).accepted)throw Error()
      feedback.textContent='Accepted for delivery. Thank you!'
      form.reset();pulse()
      if(voice){clip=null;player.pause();URL.revokeObjectURL(player.src);player.removeAttribute('src');player.hidden=save.hidden=transcribe.hidden=true;record.textContent='● Start recording';status.textContent='Up to 60 seconds'}
    }catch{
      feedback.textContent=voice?'Delivery unconfirmed. Save and attach your recording. ':'Delivery unconfirmed. '
      const link=document.createElement('a');link.href=href;link.textContent='Open email draft ↗';feedback.append(link)
    }finally{busy=record.disabled=send.disabled=upload.disabled=transcribe.disabled=false}
  }
}
