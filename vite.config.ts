import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))

// version.json naast de app: daarmee ziet de app of er online een nieuwere versie staat (oranje bolletje).
const versieBestand = {
  name: 'visapp-versie',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version }) + '\n' })
  },
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), versieBestand],
  base: '/visapp/',
  build: {
    outDir: 'docs',
    assetsDir: 'assets',
    sourcemap: true
  },
  server: {
    port: 3001,
    open: true
  }
})
