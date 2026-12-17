import {defineConfig} from 'vite'
import {copyFileSync} from 'node:fs'
export default defineConfig({
  plugins:[{name:'signal-not-found',writeBundle(){copyFileSync('dist/index.html','dist/404.html')}}]
})
