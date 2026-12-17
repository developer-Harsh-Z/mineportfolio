import { finale } from "./finale.js"
import { opening } from './opening.js'
import { cosmos } from './cosmos.js'
import { kinetic } from './kinetic.js'
import { board } from './board.js'
const projects = [
  ['Scan Save','AI','Python · Azure Functions · Salesforce','A photo becomes a contact, ready for review.','I built a mobile web app that extracts contact details from business cards. The user reviews each field before saving a contact or creating a Salesforce lead. I checked 420 fields across 30 cards against a manually labelled sheet. The model got 391 right, and the median extraction took 2.7 seconds.','#ff6029','#191511'],
  ['Flowvia','Apps','React Native · Expo · Supabase','An offline-first planner for tasks and habits.','I built a productivity app that keeps routines, tasks and journal entries together. WatermelonDB lets the app work offline. I set up GitHub Actions to publish over-the-air updates through Expo.','#22201e','#c5ec86','flowia'],
  ['FloodCtrlPulse','Apps','FastAPI · PostgreSQL · React','A dashboard that shows each team its own devices.','I built a dashboard to help staff check IoT readings and spot missing data. In a sandbox pilot, I tested the difference between an administrator’s view and a site user’s view. Missing readings are marked as unavailable so they cannot be mistaken for a measured zero.','#c5ccfa','#29215a'],
  ['VIVIDH','Apps','TypeScript · PostgreSQL','A home for our university media club.','I founded VIVIDH at Lamrin Tech Skills University. Our website brings public event galleries, media uploads and member administration into one place. I tested sign-in rules for owners who use email addresses outside the campus domain.','#f3ce54','#35142c','vividh'],
  ['CallRecap','AI','Android · Python · Salesforce','From a field call to a searchable CRM note.','I built an Android app and Python service that transcribe calls and post AI-generated summaries to Salesforce. I helped pilot users set up their phones and used Azure logs to diagnose differences in how devices classified calls.','#143e36','#b3e9cd'],
  ['DSS','Data','Python · SQL · pytest','Testing decisions against simulated sensor readings.','I extended an existing decision support service with PostgreSQL tables and tenant access rules. I ran tests against a real PostgreSQL instance and traced an unexpected result to a jump in simulated readings when a test cycle restarted.','#f3b6cd','#742242'],
  ['Air quality','Data','Python · scikit-learn','Predicting air quality from environmental data.','I explored air quality data, engineered features and compared linear regression with a random forest. I used grid search to tune model parameters.','#b8dbe9','#083954'],
  ['SMS spam detector','AI','Python · Flask · NLP','A web app that classifies incoming messages.','I built a Flask endpoint that cleans text, converts it into TF-IDF features and returns a prediction from one of four classifiers. The project connects a trained model to an interactive web form.','#242425','#ff9062'],
  ['Sales insights','Data','Python · Power BI','Exploring sales patterns in grocery retail.','I used Python for data preparation and Power BI to explore grocery store sales, comparing product performance to inform inventory decisions.','#eadfc7','#ad3f14'],
  ['Hate speech detection','AI','Python · NLP','Classifying social posts across three categories.','I trained a classifier to distinguish hateful, offensive and neutral posts. The model achieved an F1 score of 0.91 on the Twitter dataset used in this project.','#42376e','#ffc1a9']
]
const steps=[
  ['Photograph a card','Review extracted fields','Save the lead'],
  ['Plan a routine','Log tasks offline','Review the journal'],
  ['Read sensors','Check site access','Flag missing data'],
  ['Upload media','Manage access','Publish a gallery'],
  ['Capture a call','Generate a summary','Post a CRM note'],
  ['Simulate readings','Apply decision rules','Check the result'],
  ['Prepare observations','Tune two models','Compare predictions'],
  ['Clean the message','Vectorise with TF-IDF','Classify the text'],
  ['Prepare sales data','Compare products','Review inventory'],
  ['Process posts','Classify language','Measure F1']
]
const tints=['#62ffce','#bba4ff','#71dfff','#ffc47a','#ff98c2','#7af1d2','#a1ceff','#ffa479','#d1ed85','#b99aff']
export const historyNotes=[
  'I build Python and AI tools for field teams, help users set up their phones and trace production errors in Azure logs.',
  'I founded the university media club. I plan events, design campaign artwork and coordinate the students behind our campus coverage.',
  'My internship focused on data science.',
  'I study computer science with a specialisation in data science. My projects span machine learning, web development and analytics.',
  'I help coordinate cultural events across campus and bring student teams together for celebrations.',
  'I coordinated people and resources across festival events for more than 500 attendees.',
  'I volunteer on local outreach projects through the National Service Scheme.',
  'I join coding workshops, competitions and peer problem-solving sessions.'
]
export const jobs = [
  ['Aug 2026 – Present','IT Intern','Cosmos Pumps'],
  ['Jan 2024 – Present','Founder & President','VIVIDH · USET'],
  ['Nov – Dec 2024','Data Science Intern','1Stop'],
  ['2023 – 2027','B.Tech CSE · Data Science','Lamrin Tech Skills University'],
  ['Nov 2023 – Present','Co-President','Cultural Kaleidoscope'],
  ['2024 – 2025','Head of Operations','SRIJANAM'],
  ['Jan 2025 – Present','Volunteer','NSS'],
  ['2023 – Present','Member','Coding Nexus']
]
function poster(i) {
  const type=projects[i][1],bg='#081817',fg=tints[i]
  const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
  const designs=[
    ()=>repeat(10,j=>`<rect x="-104" y="-66" width="208" height="132" rx="12" stroke="${fg}" fill="${j===9?fg:bg}" transform="translate(${j*10-43} ${34-j*8}) rotate(-14)"/>`)+`<g transform="translate(46 -38) rotate(-14)" fill="${bg}"><circle cx="-61" cy="-14" r="15"/><path d="M-81 14q20-25 40 0v6h-40z"/><path stroke="${bg}" stroke-width="5" d="M-20 -12h95M-20 3h72M-20 18h40"/></g>`,
    ()=>repeat(22,j=>`<ellipse rx="117" ry="46" transform="rotate(${j*7}) translate(34 0)" fill="none" stroke="${fg}" stroke-width="2"/>`),
    ()=>repeat(33,j=>`<path d="M-300 ${j*5-40} Q-225 ${j*4-160} -110 ${j*6-40}T95 ${j*5-61}T300 ${j*4-90}" stroke="${fg}" fill="none" stroke-width="2"/>`),
    ()=>repeat(12,j=>`<ellipse rx="30" ry="78" cy="-62" transform="rotate(${30*j})" fill="${fg}"/>`)+`<circle r="39" fill="${bg}"/>`,
    ()=>repeat(61,j=>`<path d="M${j*8-240} 0v${(j%2?1:-1)*Math.sin(j*Math.PI/60)*(48+65*Math.cos(j*.29)**2)}" stroke="${fg}" stroke-width="6" stroke-linecap="round"/>`),
    ()=>repeat(11,j=>`<rect width="156" height="156" x="-78" y="-78" transform="translate(${j*15-75} 0) rotate(${j*9})" stroke="${fg}" stroke-width="2" fill="none"/>`),
    ()=>repeat(16,j=>`<circle cx="${j*12-90}" cy="${Math.sin(j*.44)*40}" r="${45+j*2}" fill="none" stroke="${fg}" stroke-width="3"/>`),
    ()=>repeat(11,j=>`<rect width="182" height="100" x="-91" y="-50" rx="50" transform="rotate(${j*18}) translate(50)" stroke="${fg}" stroke-width="2" fill="${bg}"/>`)
    ,()=>repeat(17,j=>`<rect x="${j*22-184}" y="${95-(j*29%94)-j*6}" width="13" height="${(j*29%94)+j*6}" rx="5" fill="${fg}" opacity="${.45+j/34}"/>`),
    ()=>repeat(32,j=>`<path d="M-208 ${j*6-95} C-60 -165 60 165 208 ${j*6-95}" stroke="${fg}" stroke-width="2" fill="none"/>`)
  ]
  return `<span class="poster" style="--bg:${bg};--fg:${fg}"><svg aria-hidden="true" viewBox="-300 -158 600 316"><g class="artwork">${designs[i]()}</g></svg><span class="category">${String(i+1).padStart(2,"0")} / ${type}</span></span>`
}
export function initFolio(root){
  const $=q=>root.querySelector(q)
  const events=new AbortController()
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal})
  const skills=['Python','FastAPI','PostgreSQL','React','Azure','Machine Learning','Salesforce','Docker']
  $('.band div').innerHTML=skills.concat(skills).map((s,i)=>`<span ${i>=skills.length?'aria-hidden="true"':''}>${s}</span>`).join('')
  $('.timeline').innerHTML=jobs.map(([date,role,org],i)=>`<details ${i===0?"open":""} class="entry"><summary class="job"><small>${date}</small><b>${role}</b><span>${org}</span></summary><p>${historyNotes[i]}</p></details>`).join('')
  const filters=['All','Apps','AI','Data']
  $('.filters').innerHTML=filters.map(v=>`<button>${v}</button>`).join('')
  let cursor=0,carousel=true
  const gallery=$('.gallery')
  function arrange(direction=0){
    const cards=Array.from(gallery.children),n=cards.length
    cursor=(cursor+direction+n)%n
    gallery.classList.toggle('carousel',carousel)
    $('.decktools').hidden=!carousel
    $('.count').textContent=String(cursor+1).padStart(2,'0')+' / '+String(n).padStart(2,'0')
    $('.switchView').textContent=carousel?'Show grid':'3D carousel'
    $('.switchView').setAttribute('aria-pressed',String(!carousel))
    cards.forEach((el,i)=>{
      let d=(i-cursor+n)%n
      if(d>n/2)d-=n
      el.style.setProperty('--order',d)
      el.style.setProperty('--depth',Math.abs(d))
      el.style.zIndex=10-Math.abs(d)
      el.classList.toggle('away',carousel&&Math.abs(d)>1)
      el.tabIndex=carousel&&d!==0?-1:0
      el.setAttribute('aria-hidden',String(carousel&&Math.abs(d)>1))
    })
    gallery.style.setProperty('--halo',tints[+cards[cursor].dataset.case]+'38')
  }
  on($('.switchView'),'click',()=>{carousel=!carousel;arrange()})
  on($('.prevWork'),'click',()=>arrange(-1))
  on($('.nextWork'),'click',()=>arrange(1))
  on($('#projects'),'keydown',e=>{
    if(!carousel||!['ArrowLeft','ArrowRight'].includes(e.key))return
    arrange(e.key==='ArrowRight'?1:-1);gallery.children[cursor].focus({preventScroll:true})
  })
  let start,skip=false
  on(gallery,'pointerdown',e=>{start=e.clientX;skip=false})
  on(gallery,'pointerup',e=>{
    if(carousel&&Math.abs(e.clientX-start)>40){arrange(e.clientX>start?-1:1);skip=true}
  })
  function select(filter){
    $('.filters').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===filter))
    $('.gallery').innerHTML=projects.map(([title,type,,desc],i)=>filter==='All'||filter===type?`<button class="project" data-case="${i}">${poster(i)}<span class="caption">${title}<i>↗</i></span><span class="blurb">${desc}</span></button>`:'').join('')
    cursor=0;arrange()
  }
  select('All')
  on($('.filters'),'click',e=>{if(e.target.matches('button'))select(e.target.textContent)})
  const modal=$('dialog')
  on($('.gallery'),'click',e=>{
    const btn=e.target.closest('[data-case]')
    if(!btn)return
    if(skip&&e.detail){skip=false;return}
    if(carousel&&btn!==gallery.children[cursor]){cursor=Array.from(gallery.children).indexOf(btn);arrange();return}
    showCase(+btn.dataset.case)
  })
  let currentCase
  function showCase(i){
    currentCase=i
    const [title,,tech,desc,body,,,repo]=projects[i]
    const cards=Array.from(gallery.children)
    cursor=cards.findIndex(card=>+card.dataset.case===i)
    arrange()
    const next=+cards[(cursor+1)%cards.length].dataset.case
    $('.case').innerHTML=poster(i)+`<h3 id="case-title">${title}</h3><p class="caseIntro">${desc}</p><div class="techList">${tech.split(' · ').map(te=>`<span>${te}</span>`).join('')}</div><ol class="process">${steps[i].map((step,n)=>`<li><small>0${n+1}</small>${step}</li>`).join('')}</ol><p>${body}</p><div class="caseFoot">${repo?`<a class="pill" href="https://github.com/developer-Harsh-Z/${repo}">View source ↗</a>`:''}<button class="nextCase">Next · ${projects[next][0]} →</button></div>`
    if(!modal.open)modal.showModal()
    $('.close').focus({preventScroll:true})
    modal.scrollTop=0
  }
  on(modal,'click',e=>{
    if(e.target.closest('.nextCase'))showCase(+gallery.children[(cursor+1)%gallery.children.length].dataset.case)
  })
  on(modal,'close',()=>gallery.querySelector('[data-case="'+currentCase+'"]')?.focus({preventScroll:true}))
  on($('.close'),'click',()=>modal.close())
  on(modal,'click',e=>{if(e.target===modal)modal.close()})
  function menu(show){
    $('nav').classList.toggle('open',show)
    $('.hamb').textContent=show?'×':'☰'
    $('.hamb').setAttribute('aria-expanded',show)
  }
  on($('.hamb'),'click',()=>menu(!$('nav').classList.contains('open')))
  on($('nav'),'click',()=>menu(false))
  on(root,'keydown',e=>{if(e.key==='Escape')menu(false)})
  function theme(dark){
    root.classList.toggle('night',dark)
    $('.theme').setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' mode')
  }
  try{theme(localStorage.getItem('kinetic-mode')!=='light')}catch{theme(true)}
  on($('.theme'),'click',()=>{
    theme(!root.classList.contains('night'))
    try{localStorage.setItem('kinetic-mode',root.classList.contains('night')?'dark':'light')}catch{/* private mode */}
  })
  const stopScene=kinetic(root,on)
  const stopFinale=finale(root,on)
  const stopIntro=opening(root,on)
  const stopSky=cosmos(root,on)
  const stopBoard=board(root,on)
  const reveal=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){e.target.classList.add('in');reveal.unobserve(e.target)}
  },{threshold:.03})
  root.querySelectorAll('.block').forEach(el=>{el.classList.add('enter');reveal.observe(el)})
  on($('.gallery'),'pointermove',e=>{
    const card=e.target.closest('.project')
    if(!card||root.classList.contains('still')||e.pointerType==='touch')return
    const r=card.getBoundingClientRect()
    card.style.setProperty('--tx',((e.clientX-r.left)/r.width-.5)*15+'deg')
    card.style.setProperty('--ty',(.5-(e.clientY-r.top)/r.height)*15+'deg')
  })
  let timer
  on($('.copy'),'click',async()=>{
    try{await navigator.clipboard.writeText($('.mail a').textContent);$('.copy').textContent='Copied!'}
    catch{const r=document.createRange();r.selectNodeContents($('.mail a'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('.copy').textContent='Email selected'}
    clearTimeout(timer)
    timer=setTimeout(()=>$('.copy').textContent='Copy email',2400)
  })
  function progress(){
    const total=document.documentElement.scrollHeight-innerHeight
    $('.reading').style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,total)))+')'
    $('.jump').hidden=scrollY<innerHeight*.75||scrollY>total-300
  }
  on(window,'scroll',progress);on(window,'resize',progress);progress()
  const anchor=document.getElementById(location.hash.slice(1))
  if(anchor)anchor.scrollIntoView({behavior:'instant'})
  return ()=>{stopFinale();stopIntro();stopScene();stopBoard();stopSky();reveal.disconnect();events.abort();clearTimeout(timer)}
}
