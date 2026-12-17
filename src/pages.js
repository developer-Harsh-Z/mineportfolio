import {initFolio,jobs,historyNotes} from './folio.js'
import {finale} from './finale.js'
import {utilities,contact} from './tools.js'

function field(error){
  const lines=Array.from({length:36},(_,i)=>{
    const angle=i*5
    return `<ellipse rx="${error?157:146+i*.9}" ry="${error?54:63}" transform="rotate(${angle}) translate(${error?0:34} 0)" opacity="${.35+.55*Math.sin(i*.15)**2}"/>`
  }).join('')
  return `<svg class="field" viewBox="-225 -225 450 450" aria-hidden="true"><circle r="208" stroke-dasharray="1 8"/><circle r="190" opacity=".18"/><g class="rotor">${lines}<circle cx="190" r="7" fill="currentColor"/><circle cy="-190" r="4" fill="currentColor"/></g></svg>`
}
function archive(){
  return `<section class="recordTop"><div><a class="eyebrow" href="/#experience">Back to portfolio</a><h1>Work &amp;<br>leadership<span>.</span></h1><p>From testing field apps at Cosmos Pumps to organising university festivals, here’s what I’ve worked on.</p></div><div class="rosette">${field(false)}</div></section>
  <section class="records" aria-label="Experience">
  <div class="filters" aria-label="Filter roles">${['All','Work','Leadership','Education'].map((s,i)=>`<button aria-pressed="${i===0}">${s}</button>`).join('')}</div>
  <div class="log"></div></section>
  <div class="recordEnd"><a class="under" href="/#projects">Explore projects ↗</a><a class="pill orange" href="/#reach">Get in touch ↗</a></div>`
}
function archiveEvents(root){
  const groups=['Work','Leadership','Work','Education','Leadership','Leadership','Leadership','Education']
  const more=[
    ['Python','Azure','Salesforce','Mobile testing'],['Event planning','Graphic design','Media'],['Data science'],['Computer science','Machine learning'],['Cultural programmes','Coordination'],['Event logistics','Operations'],['Community outreach'],['Coding workshops','Peer learning']
  ]
  const log=root.querySelector('.log'),buttons=root.querySelectorAll('.filters button')
  function filter(btn){
    buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===btn)))
    const ids=jobs.map((_,i)=>i).filter(i=>btn.textContent==='All'||groups[i]===btn.textContent)
    log.innerHTML=ids.map((i,n)=>{
      const [date,role,org]=jobs[i]
      return `<details ${n===0?'open':''}><summary><small>0${i+1} &nbsp;/&nbsp; ${groups[i]}</small><div><h2>${org}</h2><p>${role}</p></div><time>${date}</time></summary><div class="logBody"><p>${historyNotes[i]}</p><div class="techList">${more[i].map(t=>`<span>${t}</span>`).join('')}</div></div></details>`
    }).join('')
  }
  buttons.forEach(b=>b.onclick=()=>filter(b));filter(buttons[0])
}
function lost(){
  return `<section class="lost"><div class="errorType" aria-hidden="true">4${field(true)}4</div>
  <h1>Signal lost<span>.</span></h1><p>That page doesn’t exist. Pick up where you left off.</p>
  <div class="actions"><a class="pill orange" href="/">Back home ↑</a><a class="under" href="/#projects">View projects ↗</a></div></section>`
}
function subpage(root,missing){
  document.title=(missing?'404 · Signal lost':'Experience')+' — Harsh Vardhan Singh'
  root.classList.add('secondary')
  root.querySelectorAll('header a[href^="#"]').forEach(a=>a.setAttribute('href','/'+a.getAttribute('href')))
  const on=(el,type,fn)=>el.addEventListener(type,fn)
  const $=s=>root.querySelector(s)
  if(!missing){archiveEvents(root);$('a[href="/experience"]').setAttribute('aria-current','page')}
  const setNight=night=>{
    root.classList.toggle('night',night)
    $('.theme').setAttribute('aria-label',night?'Switch to light mode':'Switch to dark mode')
  }
  let night=true
  try{night=localStorage.getItem('kinetic-mode')!=='light'}catch{}
  setNight(night)
  $('.theme').onclick=()=>{night=!night;setNight(night);try{localStorage.setItem('kinetic-mode',night?'dark':'light')}catch{}}
  const motion=stop=>{
    root.classList.toggle('still',stop)
    $('.pause').textContent=stop?'▶':'Ⅱ'
    $('.pause').setAttribute('aria-label',stop?'Play motion':'Pause motion')
  }
  motion(matchMedia('(prefers-reduced-motion: reduce)').matches)
  $('.pause').onclick=()=>motion(!root.classList.contains('still'))
  const menu=open=>{
    $('#links').classList.toggle('open',open)
    $('.hamb').setAttribute('aria-expanded',open);$('.hamb').textContent=open?'×':'☰'
  }
  $('.hamb').onclick=()=>menu(!$('#links').classList.contains('open'))
  on(document,'keydown',e=>{if(e.key==='Escape')menu(false)})
  finale(root,on)
}
export function boot(markup,env){
  const local=!env
  const path=local?(location.hash.startsWith('#/')?location.hash.slice(1):'/'):location.pathname.replace(/\/+$/,'')||'/'
  if(local)history.scrollRestoration='manual'
  const home=path==='/'||path==='/index.html'||path==='/classic'
  const host=document.getElementById('root')
  const missing=path!=='/experience'
  host.innerHTML=home?markup:('<div class="folio night" id="hero">'+markup.slice(markup.indexOf('<header>'),markup.indexOf('</header>')+9)+'<main>'+(missing?lost():archive())+'</main></div>')
  const root=host.firstElementChild
  if(home){
    contact(root,env)
    initFolio(root)
  }else subpage(root,missing)
  utilities(root,env,home)
  if(local){
    document.querySelectorAll('a[href^="/"]').forEach(a=>{
      const href=a.getAttribute('href')
      a.setAttribute('href',href.startsWith('/#')?href.slice(1):href==='/'?'#hero':'#'+href)
    })
    if(!home){
      document.querySelector('#horizon .lastNav a').onclick=e=>{e.preventDefault();root.scrollIntoView()}
      window.scrollTo({top:0,behavior:'instant'})
    }else document.querySelector('#horizon .credits nav').insertAdjacentHTML('beforeend','<a href="#/404">Preview 404 ↗</a>')
    window.addEventListener('hashchange',()=>{
      const next=location.hash.startsWith('#/')?location.hash.slice(1):'/'
      if(next!==path)location.reload()
    })
  }
}
