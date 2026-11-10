import { useEffect, useRef, useState } from 'react'
import { useCombobox } from 'downshift'
import { BookMarked, Loader2, MapPin, Search } from 'lucide-react'
import { Input } from '@/components/ui'
import { cn } from '@/lib/cn'
import { geocode, type SearchBias } from '@/services/geocoding'
import { pickFromPlace, type PickedLocation } from '@/lib/pickedLocation'
import type { Place } from '@/entities/types'

/** Il punto scelto: la forma e la copia dei campi stanno in `src/lib/pickedLocation.ts`. */
export type StopPick = PickedLocation

export interface StopSearchBoxProps {
  apiKey?: string
  places: Place[]
  /** Dove si sta lavorando (la sede del viaggio): i risultati vicini salgono in cima, nessuno sparisce. */
  near?: SearchBias
  onPick: (result: StopPick) => void
}

/**
 * Ricerca indirizzo con completamento automatico.
 *
 * L'attesa prima di interrogare il servizio e la soglia dei tre caratteri servono a non bruciare
 * quota mentre l'utente sta ancora digitando.
 *
 * La versione precedente sceglieva la voce con `onMouseDown` e chiudeva l'elenco con `onBlur` più
 * un rinvio: da tastiera **aggiungere una tappa era impossibile**, non scomodo. Invio non attivava
 * niente perché non esisteva un gestore del click, e tabulare dentro l'elenco lo smontava dopo
 * 160 ms. Ora il comportamento è quello previsto dal modello ARIA per una casella combinata:
 * frecce per scorrere, Invio per scegliere, Escape per chiudere, e la voce evidenziata viene
 * annunciata mentre ci si muove.
 */
export function StopSearchBox({ apiKey, places, near, onPick }: StopSearchBoxProps) {
  const [query, setQuery] = useState('')
  const [found, setFound] = useState<StopPick[]>([])
  const [loading, setLoading] = useState(false)
  const requestId = useRef(0)

  const text = query.trim()
  const saved: StopPick[] = text
    ? places
        .filter((place) => place.label.toLowerCase().includes(text.toLowerCase()))
        .slice(0, 4)
        .map(pickFromPlace)
    : []

  const items = [...saved, ...found]

  // Due numeri e non l'oggetto: il chiamante lo ricrea a ogni render, e l'effetto ripartirebbe da solo.
  const nearLng = near?.lng
  const nearLat = near?.lat

  useEffect(() => {
    if (text.length < 3) {
      setFound([])
      return
    }
    const id = ++requestId.current
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        const bias =
          nearLng !== undefined && nearLat !== undefined
            ? { lng: nearLng, lat: nearLat }
            : undefined
        const results = await geocode(text, apiKey, bias)
        if (id === requestId.current) setFound(results)
      } catch {
        if (id === requestId.current) setFound([])
      } finally {
        if (id === requestId.current) setLoading(false)
      }
    }, 550)
    return () => clearTimeout(timer)
  }, [text, apiKey, nearLng, nearLat])

  const combobox = useCombobox<StopPick>({
    items,
    inputValue: query,
    itemToString: (item) => item?.label ?? '',
    onInputValueChange: ({ inputValue }) => setQuery(inputValue ?? ''),
    onSelectedItemChange: ({ selectedItem }) => {
      if (!selectedItem) return
      onPick(selectedItem)
      setQuery('')
      setFound([])
    },
    // La selezione è tenuta a `null` dall'esterno, non azzerata nel riduttore: azzerandola lì, la
    // callback riceverebbe `null` e la tappa non verrebbe mai aggiunta. Così invece la scelta
    // arriva, e subito dopo il campo torna vuoto — quindi scegliere due volte lo stesso luogo
    // continua a funzionare, invece di essere ignorato perché "non è cambiato nulla".
    selectedItem: null,
    stateReducer: (_state, { type, changes }) => {
      const { ItemClick, InputKeyDownEnter } = useCombobox.stateChangeTypes
      if (type === ItemClick || type === InputKeyDownEnter) {
        return { ...changes, inputValue: '', isOpen: false }
      }
      return changes
    },
  })

  const aperto = combobox.isOpen && items.length > 0

  return (
    <div className="relative">
      <Search
        size={15}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none z-10"
      />
      <Input
        {...combobox.getInputProps({ placeholder: 'Cerca un indirizzo o un luogo salvato' })}
        className="pl-9 pr-9"
      />
      {loading && (
        <Loader2
          size={15}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle animate-spin"
          aria-hidden
        />
      )}

      <ul
        {...combobox.getMenuProps()}
        className={cn(
          // `top-12` sotto `touch:` perché lì il campo è alto 44 px e non più 38: l'elenco deve
          // staccarsi da sotto il campo, non appoggiarcisi.
          'absolute z-30 left-0 right-0 top-11 touch:top-12 rounded-xl border border-border bg-surface',
          'shadow-[var(--shadow-lg)] p-1.5 max-h-72 overflow-y-auto',
          aperto ? 'animate-in' : 'hidden',
        )}
      >
        {aperto &&
          items.map((item, index) => (
            <li
              key={`${item.placeId ?? 'geo'}-${item.lng}-${item.lat}-${index}`}
              {...combobox.getItemProps({ item, index })}
              className={cn(
                'px-2 py-1.5 touch:min-h-11 rounded-lg transition-colors flex items-start gap-2 cursor-pointer',
                combobox.highlightedIndex === index && 'bg-surface-3',
              )}
            >
              {item.placeId ? (
                <BookMarked size={13} className="text-primary mt-0.5 shrink-0" />
              ) : (
                <MapPin size={13} className="text-subtle mt-0.5 shrink-0" />
              )}
              <span className="min-w-0">
                <span className="block text-[15px] truncate">{item.label}</span>
                <span className="block text-[13px] text-subtle truncate">{item.address}</span>
              </span>
            </li>
          ))}
      </ul>
    </div>
  )
}
