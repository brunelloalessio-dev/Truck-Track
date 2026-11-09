import { defineConfig } from 'electron-vite'
import base from './vite.config'

/**
 * Il processo principale lo costruisce electron-vite; il **renderer di produzione no**, ed è una
 * scelta con un motivo: electron-vite forza `base: './'` nella build di produzione del renderer,
 * ignorando quello dichiarato, e con un router a percorsi lo script non si carica su `/fleet/abc`.
 * Il renderer di produzione è quindi la build Vite di sempre (`npm run build` → `dist/`, base `/`),
 * servita da `electron/protocol.ts`.
 *
 * Il renderer compare qui **solo in sviluppo**, dove `electron-vite dev` lo serve con il
 * ricaricamento a caldo riusando plugin e alias di `vite.config.ts` invece di ridichiararli. In
 * produzione la sua assenza produce l'avviso «renderer config is missing», che è atteso.
 */
export default defineConfig(({ command }) => ({
  main: {
    build: {
      // Il punto d'ingresso sta in `electron/`, non nella cartella `src/main` che electron-vite
      // cercherebbe da sé; il nome di uscita (`out/main/main.js`) è quello che `package.json` dichiara in `main`.
      lib: { entry: 'electron/main.ts', formats: ['es'] },
    },
  },
  preload: {
    build: {
      // CommonJS e non ES: un preload in una finestra isolata (`sandbox: true`) non può essere un modulo.
      lib: { entry: 'electron/preload.ts', formats: ['cjs'] },
      rollupOptions: { output: { entryFileNames: '[name].cjs' } },
    },
  },
  renderer:
    command === 'serve'
      ? {
          root: '.',
          plugins: base.plugins,
          resolve: base.resolve,
          // electron-vite pretende un punto d'ingresso dichiarato anche per il solo server di sviluppo.
          build: { rollupOptions: { input: 'index.html' } },
        }
      : undefined,
}))
