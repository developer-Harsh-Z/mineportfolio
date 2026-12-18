const limits=new Map()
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
    const resend=env(process.env.RESEND_API_KEY)
    if(!resend)return fail(503,'Delivery unavailable')
    const duration=audio&&Number.isFinite(seconds)?Math.round(seconds)+' seconds':''
    const reply=await fetch('https://api.resend.com/emails',{
      method:'POST',signal:AbortSignal.timeout(20000),redirect:'error',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+resend},
      body:JSON.stringify({
        from:env(process.env.PORTFOLIO_FROM)||'Portfolio Assistant <onboarding@resend.dev>',
        to:['harshvardhansingh.ds@gmail.com'],
        reply_to:email,
        subject:'[PORTFOLIO] '+intent+' from '+name,
        text:[name,email,intent,duration,message].filter(Boolean).join('\n\n'),
        attachments:audio?[{filename:'voice-note.'+ext,content:base64Audio}]:undefined
      })
    })
    const data=await reply.json().catch(()=>null)
    if(!reply.ok||data?.error||!data?.id){
      console.warn('Delivery unavailable',reply.status,!!data?.error)
      return fail(502,'Delivery unconfirmed')
    }
    return res.json({accepted:true})
  }catch(e){console.warn('Contact service unavailable',e.cause?.code||e.name);return fail(502,'Service unavailable')}
}
