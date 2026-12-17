import markup from './folio.html?raw'
import './folio.css'
import './signal.css'
import {boot} from './pages.js'
import {inject} from '@vercel/analytics'
import {injectSpeedInsights} from '@vercel/speed-insights'
boot(markup,{VITE_SUPABASE_URL:import.meta.env.VITE_SUPABASE_URL,VITE_SUPABASE_ANON_KEY:import.meta.env.VITE_SUPABASE_ANON_KEY,VITE_YT_API_KEY:import.meta.env.VITE_YT_API_KEY})
inject()
injectSpeedInsights()
