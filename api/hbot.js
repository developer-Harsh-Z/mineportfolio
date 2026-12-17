const system = `You are H-Bot, Harsh Vardhan Singh’s portfolio guide. Use only the facts below. Reply in plain text for a small mobile chat window. Use one to three short sentences and at most 65 words. No Markdown, tables, headings, asterisks or pipes. For broad project questions, give three examples and invite a follow-up.
Harsh studies B.Tech CSE (Data Science) at Lamrin Tech Skills University, graduating 2027.
He is an IT intern at Cosmos Pumps since August 2026 and founded the VIVIDH media club.
He works with Python, SQL, FastAPI, React, Azure and Salesforce, including AI-assisted development.
Scan Save extracts business card details for review and Salesforce. CallRecap turns field calls into CRM notes using Android and Python. FloodCtrlPulse displays device readings by site and highlights missing data. DSS tests decision support with simulated readings and PostgreSQL.
Flowvia is an offline planner for tasks and habits. VIVIDH is his university media club. His other data projects include air quality forecasting, spam detection, sales analysis and hate speech detection.
Reply in the language of the question. Visitors can find projects under Work, a filterable timeline under Experience, and a message form and optional voice note under Contact.
Visitors can draw in Studio, rotate a 3D drawing and save it as PNG. Sketches stay on their own device.
For other questions point to the contact form. Never claim to have sent anything.`
const limits=new Map()
export default async function handler(req,res) {
  if(req.method!=='POST')return res.status(405).end()
  const key=process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY
  if(!key)return res.status(503).json({reason:'offline'})
  if(req.headers['sec-fetch-site']==='cross-site')return res.status(403).end()
  const {history,question}=req.body||{}
  if(typeof question!=='string'||!question.trim()||question.length>600||!Array.isArray(history))return res.status(400).end()
  const ip=req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'visitor'
  const minute=Math.floor(Date.now()/60000)
  if(limits.size>4000)limits.clear()
  const rate=limits.get(ip)
  const used=rate?.minute===minute?rate.used+1:1
  limits.set(ip,{minute,used})
  if(used>10)return res.status(429).json({reason:'busy'})
  const messages=history.slice(-4).filter(m=>typeof m?.content==='string').map(m=>({role:m.role==='bot'?'assistant':'user',content:m.content.slice(0,600)}))
  const model=process.env.GROQ_MODEL?.trim()||'openai/gpt-oss-20b'
  const options=model.startsWith('openai/gpt-oss-')?{reasoning_effort:'low',include_reasoning:false}:{}
  try {
    const reply=await fetch('https://api.groq.com/openai/v1/chat/completions',{
      method:'POST',signal:AbortSignal.timeout(10000),
      headers:{Authorization:'Bearer '+key.trim(),'Content-Type':'application/json'},
      body:JSON.stringify({model,...options,max_completion_tokens:512,messages:[{role:'system',content:system},...messages,{role:'user',content:question}]})
    })
    if(!reply.ok){
      const problem=await reply.json().catch(()=>null)
      console.warn('HBot provider status',reply.status, String(problem?.error?.code||'unknown').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,45))
      return res.status(502).json({reason:reply.status===429?'busy':'unavailable'})
    }
    const result=await reply.json()
    const answer=result.choices?.[0]?.message?.content?.trim()
    if(!answer)return res.status(502).json({reason:'unavailable'})
    return res.status(200).json({answer})
  } catch (err){return res.status(502).json({reason:err.name==='TimeoutError'?'timeout':'unavailable'})}
}
