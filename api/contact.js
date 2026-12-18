const limits=new Map()
const clean=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
function detect(b){
  if(b.readUInt32BE(0)===0x1a45dfa3)return 'webm'
  if(b.toString('ascii',4,8)==='ftyp')return 'mp4'
  if(b.toString('ascii',0,4)==='OggS')return 'ogg'
  return ''
}
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store')
  const fail=(status,error)=>res.status(status).json({error})
  const env=s=>s?.trim().replace(/^["']|["']$/g,'').trim()
  const key=env(process.env.VITE_SUPABASE_ANON_KEY)
  const ref=env(process.env.VITE_SUPABASE_URL)?.match(/^(?:https?:\/\/)?([a-z0-9]{20})(?:\.supabase\.co)?(?:\/.*)?$/i)?.[1]
  const url=ref && 'https://'+ref+'.supabase.co'
  if(req.method==='GET'){
    let ready=false
    try{
      if(url && key){
        const check=await fetch(url+'/functions/v1/send-email',{method:'OPTIONS',signal:AbortSignal.timeout(7000)})
        ready=check.ok
        if(!ready)console.warn('Contact preflight status',check.status)
      }else console.warn('Contact configuration incomplete',!!url,!!key)
    }catch(e){ console.warn('Contact preflight failed',e.cause?.code||e.name) }
    return res.status(ready?200:503).json({reachable:ready})
  }
  if(req.method!=='POST')return fail(405,'POST required')
  if(req.headers['sec-fetch-site']==='cross-site'||!req.headers['content-type']?.startsWith('application/json'))return fail(403,'Invalid request')
  const ip=req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown'
  const now=Date.now()
  for(const [k,v] of limits)if(v.end<now)limits.delete(k)
  const rate=limits.get(ip)||{n:0,end:now+60000}
  limits.set(ip,rate)
  if(++rate.n>6)return fail(429,'Please wait a minute and retry.')
  const {action,name,email,intent,message,base64Audio,seconds}=req.body||{}
  let audio,ext
  if(base64Audio!==undefined){
    if(typeof base64Audio!=='string'||base64Audio.length>4000000||base64Audio.length<60||!/^[A-Za-z0-9+/]+={0,2}$/.test(base64Audio))return fail(400,'Invalid audio')
    audio=Buffer.from(base64Audio,'base64')
    ext=detect(audio)
    if(!ext)return fail(400,'Unsupported recording format')
  }
  try{
    if(action==='transcribe'){
      if(!audio)return fail(400,'Missing recording')
      const key=process.env.GROQ_API_KEY||process.env.VITE_GROQ_API_KEY
      if(!key)return fail(503,'Speech service not configured')
      const body=new FormData()
      body.set('file',new Blob([audio],{type:'audio/'+ext}),'voice.'+ext)
      body.set('model','whisper-large-v3-turbo')
      body.set('response_format','json')
      const response=await fetch('https://api.groq.com/openai/v1/audio/transcriptions',{method:'POST',body,headers:{Authorization:'Bearer '+key.trim()},signal:AbortSignal.timeout(22000)})
      const data=await response.json().catch(()=>null)
      if(!response.ok||!data?.text?.trim()){
        console.warn('Transcription failed',response.status)
        return fail(502,'No transcript available. You can still add a note.')
      }
      return res.json({text:data.text.trim().slice(0,2000)})
    }
    if(action!=='send'||![name,email,message,intent].every(s=>typeof s==='string'&&s.trim())||
       name.length>90||email.length>180||message.length>2000||intent.length>40||/[\r\n]/.test(name+email+intent)||
       !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!!audio!==(intent==='Voicemail'))return fail(400,'Invalid contact details')
    if(!key||!url)return fail(503,'Delivery unavailable')
    const payload={name:clean(name),email:clean(email),intent:clean(intent),message:clean(message).replaceAll('\n','<br>')}
    if(audio){
      payload.base64Audio=base64Audio
      payload.time=Number.isFinite(seconds)?Math.round(seconds)+' seconds':'Voice note'
      payload.audioFormat=ext
    }
    const reply=await fetch(url+'/functions/v1/send-email',{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+key},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)})
    const data=await reply.json().catch(()=>null)
    if(!reply.ok||data?.error||!data?.id){
      console.warn('Delivery unavailable',reply.status,!!data?.error)
      return fail(502,'Delivery unconfirmed')
    }
    return res.json({accepted:true})
  }catch(e){console.warn('Contact service unavailable',e.cause?.code||e.name);return fail(502,'Service unavailable')}
}
