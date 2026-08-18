import { Toaster } from 'sonner'
import { useSettings } from '@/app/data'

/**
 * Notifiche di esito, agganciate ai token dell'applicazione invece che al tema di Sonner: così
 * seguono il bianco e nero come tutto il resto, e non reintroducono colore dove non serve.
 */
export function AppToaster() {
  const settings = useSettings()

  return (
    <Toaster
      theme={settings.theme}
      position="bottom-right"
      closeButton
      toastOptions={{
        style: {
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          color: 'var(--fg)',
          borderRadius: '14px',
          boxShadow: 'var(--shadow-lg)',
          fontSize: '15px',
        },
      }}
    />
  )
}
