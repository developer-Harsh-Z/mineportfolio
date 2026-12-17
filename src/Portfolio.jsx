import { useEffect, useRef } from 'react'
import markup from './folio.html?raw'
import { initFolio } from './folio.js'
import './folio.css'

export default function Portfolio() {
  const host = useRef(null)
  useEffect(() => initFolio(host.current.firstElementChild), [])
  return <div ref={host} dangerouslySetInnerHTML={{ __html: markup }} />
}
