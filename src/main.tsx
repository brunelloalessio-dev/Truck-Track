import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './app/routes'
import { ensureSeeded } from './db/seed'
import { pruneCache } from './services/cache'
import { settingsRepo } from './db/repositories'
import './index.css'

async function bootstrap() {
  await ensureSeeded()
  await pruneCache()

  // Il tema va applicato prima del primo disegno, per evitare il lampo di tema sbagliato.
  const settings = await settingsRepo.get()
  document.documentElement.classList.toggle('dark', settings.theme === 'dark')

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}

void bootstrap()
