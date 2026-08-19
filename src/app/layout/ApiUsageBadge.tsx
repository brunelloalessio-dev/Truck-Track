import { useEffect, useState } from 'react'
import { Database } from 'lucide-react'
import { Badge } from '@/components/ui'
import { usageTotals } from '@/services/cache'

/** Mostra quante chiamate di rete sono davvero uscite oggi e quante sono state evitate. */
export function ApiUsageBadge() {
  const [usage, setUsage] = useState({ calls: 0, cacheHits: 0 })

  useEffect(() => {
    const refresh = () => {
      void usageTotals().then((total) =>
        setUsage({ calls: total.calls, cacheHits: total.cacheHits }),
      )
    }
    refresh()
    const timer = setInterval(refresh, 4000)
    return () => clearInterval(timer)
  }, [])

  const attempts = usage.calls + usage.cacheHits
  const savedPercent = attempts > 0 ? Math.round((usage.cacheHits / attempts) * 100) : 0

  return (
    // Come il promemoria del backup: a 768 px la barra superiore non ha spazio per tre pastiglie
    // per intero, e fra un contatore ambientale e il nome dell'azienda attiva viene prima il secondo.
    <Badge tone={usage.calls > 0 ? 'info' : 'neutral'} className="hidden desktop:inline-flex">
      <Database size={11} />
      {usage.calls} chiamate oggi
      {savedPercent > 0 && <span className="text-success ml-1">· {savedPercent}% da cache</span>}
    </Badge>
  )
}
