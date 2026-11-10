import { useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { MapView, type MapMarker } from './MapView'
import { StopSearchBox } from '@/features/trips/StopSearchBox'
import { reverseGeocode } from '@/services/geocoding'
import { reportFailure } from '@/app/errors'
import { cn } from '@/lib/cn'
import type { Place } from '@/entities/types'

export interface LocationPickerValue {
  lng: number
  lat: number
  address?: string
  /**
   * La regione canonica **del punto scelto**, se il geocoder l'ha saputa dire. Quando il punto si
   * sposta e la regione non è nota arriva `undefined`: quella di prima non vale più, e chi salva
   * deve poterla chiedere a mano (Step 19).
   */
  region?: string
}

export interface LocationPickerProps {
  lng: number
  lat: number
  address?: string
  onChange: (next: LocationPickerValue) => void
  /**
   * Come in `StopSearchBox`: già ripulita da `apiKeyForRequests`, `undefined` quando assente. Chi
   * usa questo componente la legge da `useOrsApiKey()` prima di passarla qui — il selettore non sa
   * dov'è l'impostazione, riceve solo il valore pronto all'uso.
   */
  apiKey?: string
  /** Rubrica da cui `StopSearchBox` propone i luoghi già salvati. Vuota se non pertinente. */
  places?: Place[]
  theme: 'dark' | 'light'
  className?: string
  /**
   * Passata a `MapView`: cambiala quando il punto mostrato cambia per un motivo **esterno** al
   * trascinamento — ad esempio riaprendo il selettore su una sede diversa — o la mappa non si
   * sposterà a inquadrarlo. Un valore costante va bene per un solo punto che non cambia mai sede.
   */
  fitKey?: string
}

/** Id fisso: questo componente mostra sempre un solo punto, quindi un solo marker. */
const MARKER_ID = 'location-picker-target'

/**
 * Selettore di posizione riusabile: ricerca indirizzo, clic sulla mappa e trascinamento del
 * segnaposto convergono sullo stesso `onChange`. Non tiene lo stato del punto — lo riceve e lo
 * restituisce — perché sarà montato sia dal form delle sedi sia, più avanti, dalla rubrica luoghi,
 * e i due hanno forme di salvataggio diverse che qui non devono trapelare.
 *
 * **Il clic e il trascinamento non conoscono l'indirizzo**, solo il punto: lo ricavano con
 * `reverseGeocode`, la stessa funzione già usata dal pianificatore per le tappe aggiunte dalla
 * mappa. Una scelta dalla ricerca invece l'indirizzo ce l'ha già, e non rifà la chiamata.
 */
export function LocationPicker({
  lng,
  lat,
  address,
  onChange,
  apiKey,
  places = [],
  theme,
  className,
  fitKey,
}: LocationPickerProps) {
  const requestId = useRef(0)
  const [resolving, setResolving] = useState(false)

  /**
   * Applica un punto scelto da clic o trascinamento, e risolve l'indirizzo dopo.
   *
   * **Due scritture, non una.** La prima porta subito il punto — la mappa e il modulo devono
   * riflettere dove l'utente ha appena cliccato o trascinato, senza aspettare la rete — e tiene
   * l'indirizzo precedente invece di svuotarlo: cancellarlo qui farebbe lampeggiare per un istante
   * l'errore «indica una posizione» su un punto che invece è già stato scelto. La seconda arriva
   * quando `reverseGeocode` risponde, e sostituisce l'indirizzo con quello vero.
   *
   * Il contatore scarta le risposte fuori ordine: un secondo clic prima che il primo abbia
   * risposto non deve lasciare in archivio l'indirizzo del punto abbandonato — regola 1 della
   * sezione Asincronia di `docs/regole-codice.md`.
   */
  const applyPoint = (nextLng: number, nextLat: number) => {
    const id = ++requestId.current
    setResolving(true)
    onChange({ lng: nextLng, lat: nextLat, address })

    void reverseGeocode(nextLng, nextLat, apiKey)
      .then((found) => {
        if (id !== requestId.current) return
        onChange({
          lng: nextLng,
          lat: nextLat,
          address: found?.address || `${nextLat.toFixed(5)}, ${nextLng.toFixed(5)}`,
          region: found?.region,
        })
      })
      .catch((error: unknown) => {
        if (id !== requestId.current) return
        reportFailure("Non è stato possibile risalire all'indirizzo del punto scelto.")(error)
        onChange({
          lng: nextLng,
          lat: nextLat,
          address: `${nextLat.toFixed(5)}, ${nextLng.toFixed(5)}`,
        })
      })
      .finally(() => {
        if (id === requestId.current) setResolving(false)
      })
  }

  const marker: MapMarker = {
    id: MARKER_ID,
    lng,
    lat,
    badge: '•',
    label: address || 'Posizione scelta',
    kind: 'depot',
  }

  return (
    <div className={cn('space-y-2', className)}>
      <StopSearchBox
        apiKey={apiKey}
        places={places}
        onPick={(picked) =>
          onChange({
            lng: picked.lng,
            lat: picked.lat,
            address: picked.address,
            region: picked.region,
          })
        }
      />

      <p className="text-[13px] text-subtle flex items-center gap-1.5 min-h-[18px]">
        {resolving ? (
          <>
            <Loader2 size={12} className="animate-spin" aria-hidden /> Ricerca indirizzo…
          </>
        ) : (
          address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`
        )}
      </p>

      <div className="h-64 tablet:h-72 rounded-xl overflow-hidden border border-border min-w-0">
        <MapView
          className="h-full w-full"
          theme={theme}
          markers={[marker]}
          routes={[]}
          draggableMarkerId={MARKER_ID}
          onMarkerDragEnd={(_id, nextLng, nextLat) => applyPoint(nextLng, nextLat)}
          onMapClick={(nextLng, nextLat) => applyPoint(nextLng, nextLat)}
          fitKey={fitKey}
        />
      </div>
    </div>
  )
}
