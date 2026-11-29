import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // dist/ kullanılmaz: dist/Hooks klasörü derlemede silinmesin.
    outDir: 'build',
    rolldownOptions: {
      // İki sayfa: panel (/) ve tanıtım sitesi (/tanitim/).
      input: {
        panel: fileURLToPath(new URL('./index.html', import.meta.url)),
        tanitim: fileURLToPath(new URL('./tanitim/index.html', import.meta.url)),
      },
    },
  },
})
