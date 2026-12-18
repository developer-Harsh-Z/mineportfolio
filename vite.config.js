import {defineConfig} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
const site='https://mineportfolio-tau.vercel.app'
const title='Harsh Vardhan Singh | Python, AI and Data Science Portfolio'
const description='Explore Python and AI applications by Harsh Vardhan Singh, including CallRecap, Scan Save, FloodCtrlPulse and DSS. Visit his interactive 3D studio.'
const person={'@type':'Person',name:'Harsh Vardhan Singh',url:site+'/',image:site+'/images/harsh_img.webp',sameAs:['https://github.com/developer-Harsh-Z','https://www.linkedin.com/in/harshvardhansingh775/']}
export default defineConfig({
  plugins:[{name:'signal-pages',writeBundle(){
    const shell=readFileSync('dist/index.html','utf8')
    function build(file,path,name,desc,summary){
      const url=site+path
      const head=path?'<link rel="canonical" href="'+url+'"><meta property="og:url" content="'+url+'"><meta property="og:title" content="'+name+'"><meta property="og:description" content="'+desc+'"><meta property="og:image" content="'+person.image+'"><meta name="twitter:card" content="summary"><script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':path==='/'?'ProfilePage':'WebPage',url,name,mainEntity:person})+'</script>':'<meta name="robots" content="noindex">'
      const page=shell.replace(/<title>.*?<\/title>/,'<title>'+name+'</title>').replace(/<meta name="description"[^>]*>/,'<meta name="description" content="'+desc+'">').replace('</head>',head+'</head>').replace('<div id="root"></div>','<div id="root"><main style="max-width:900px;margin:10vh auto;padding:24px;font-family:Arial"><h1>'+name+'</h1><p>'+desc+'</p>'+summary+'<a style="color:#62ffce" href="/">Home</a> · <a style="color:#62ffce" href="/experience">Experience</a></main></div>')
      writeFileSync('dist/'+file,page)
    }
    build('index.html','/',title,description,'<h2>Selected work</h2><p>CallRecap turns calls into CRM notes. Scan Save extracts contacts from business cards. FloodCtrlPulse tracks devices by site. Flowvia is an offline planner.</p>')
    build('experience.html','/experience','Work and Leadership | Harsh Vardhan Singh','Explore Harsh’s work at Cosmos Pumps, his data science studies at Lamrin Tech Skills University and his leadership of VIVIDH.','<h2>Experience</h2><p>IT Intern at Cosmos Pumps, Founder and President of VIVIDH, and Data Science Intern at 1Stop.</p>')
    build('404.html','','404 | Signal lost','This page does not exist.','')
  }}]
})
