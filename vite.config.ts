import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // La porta si può imporre dall'ambiente, e il 5173 resta il valore di sempre. Serve quando due
  // sessioni di lavoro girano insieme sulla stessa cartella: la seconda non ha una porta libera e
  // non può verificare niente nel browser.
  server: { port: Number(process.env.PORT) || 5173 },
})
