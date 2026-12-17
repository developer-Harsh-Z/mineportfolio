import { useEffect, useRef } from 'react'
import markup from './folio.html?raw'
import { initFolio } from './folio.js'
import Contact from './components/Contact/Contact'
import HBot from './components/HBot/HBot'
import MusicPlayer from './components/MusicPlayer/MusicPlayer'
import './folio.css'

export default function Portfolio() {
  const host = useRef(null)
  useEffect(() => initFolio(host.current.firstElementChild), [])
  return (
    <div className="kineticPage">
      <div ref={host} dangerouslySetInnerHTML={{ __html: markup }} />
      <Contact />
      <HBot />
      <MusicPlayer />
    </div>
  )
}
