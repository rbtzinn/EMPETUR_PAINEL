import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cp } from 'node:fs/promises'
import { resolve } from 'node:path'

// A apresentação é independente do React e também funciona aberta como arquivo.
// Copiá-la preserva seus recursos locais sem acrescentar bibliotecas ao navegador.
function presentationFiles() {
  let outputDirectory
  return {
    name: 'presentation-static-files',
    apply: 'build',
    configResolved(config) {
      outputDirectory = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      await cp(new URL('./apresentacao/', import.meta.url), resolve(outputDirectory, 'apresentacao'), { recursive: true })
    },
  }
}

export default defineConfig({
  plugins: [react(), presentationFiles()],
  build: {
    rollupOptions: {
      output: {
        // Tremor/Recharts e as bibliotecas de PDF ficam fora daqui de propósito:
        // agrupá-las num chunk fixo fazia o Vite pré-carregá-las já na página inicial.
        manualChunks(id) {
          if (!id.includes('node_modules')) return

          if (id.includes('framer-motion')) {
            return 'vendor-motion'
          }
          if (id.includes('react-simple-maps') || id.includes('d3-geo')) {
            return 'vendor-maps'
          }
          if (id.includes('gsap')) {
            return 'vendor-gsap'
          }
        },
      },
    },
  },
})
