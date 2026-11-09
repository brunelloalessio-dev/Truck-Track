import { defineConfig } from 'vitest/config'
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
  /*
   * **Il perimetro dei test è `src/`, e non è una rifinitura.** Senza, Vitest scandisce anche
   * `.claude/worktrees/`, che `.gitignore` esclude dal repository: per un blocco intero il piano
   * ha riportato «108 test verdi su 4 file» quando erano **54 su 2**, contati due volte. Il numero
   * era verde, quindi nessuno l'ha rimesso in dubbio — ed è il modo peggiore di sbagliare un
   * conteggio. Il `defineConfig` arriva da `vitest/config` proprio per poter dichiarare questa riga.
   *
   * `scripts/` è dichiarato a parte e per esteso, non con un carattere jolly: i due script che
   * misurano i guardrail e contano le caselle del piano esistono per non far mentire i numeri, e
   * fino a ieri le loro regex erano verificate leggendole. Restano fuori i worktree, che è il
   * motivo per cui questo perimetro esiste.
   */
  test: {
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'scripts/*.test.mjs', 'electron/**/*.test.ts'],
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})
