import { Spinner } from '@/components/ui'

/** Segnaposto mostrato mentre una pagina caricata su richiesta arriva. */
export function RouteFallback() {
  return (
    <div className="h-full grid place-items-center text-subtle">
      <Spinner size={22} />
    </div>
  )
}
