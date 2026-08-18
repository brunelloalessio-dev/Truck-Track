import { useEffect, useRef, useState } from 'react'
import { BookMarked, Loader2, MapPin, Search } from 'lucide-react'
import { Input } from '@/components/ui'
import { geocode, type GeoResult } from '@/services/geocoding'
import type { Place } from '@/entities/types'

export interface StopSearchBoxProps {
  apiKey?: string
  places: Place[]
  onPick: (result: { label: string; address: string; lng: number; lat: number; placeId?: string }) => void
}

/**
 * Ricerca indirizzo con completamento automatico.
 * L'attesa prima di interrogare il servizio e la soglia dei tre caratteri servono a non
 * bruciare quota mentre l'utente sta ancora digitando.
 */
export function StopSearchBox({ apiKey, places, onPick }: StopSearchBoxProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeoResult[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const requestId = useRef(0)

  const savedMatches = query.trim().length > 0
    ? places.filter((place) => place.label.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 4)
    : []

  useEffect(() => {
    const text = query.trim()
    if (text.length < 3) {
      setResults([])
      return
    }
    const id = ++requestId.current
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        const found = await geocode(text, apiKey)
        if (id === requestId.current) setResults(found)
      } catch {
        if (id === requestId.current) setResults([])
      } finally {
        if (id === requestId.current) setLoading(false)
      }
    }, 550)
    return () => clearTimeout(timer)
  }, [query, apiKey])

  const pick = (item: { label: string; address: string; lng: number; lat: number; placeId?: string }) => {
    onPick(item)
    setQuery('')
    setResults([])
    setOpen(false)
  }

  return (
    <div className="relative">
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
      <Input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 160)}
        placeholder="Cerca un indirizzo o un luogo salvato"
        className="pl-9 pr-9"
      />
      {loading && (
        <Loader2 size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle animate-spin" />
      )}

      {open && (savedMatches.length > 0 || results.length > 0) && (
        <div className="absolute z-30 left-0 right-0 top-11 rounded-xl border border-border bg-surface shadow-[var(--shadow-lg)] p-1.5 max-h-72 overflow-y-auto animate-in">
          {savedMatches.map((place) => (
            <button
              key={place.id}
              type="button"
              onMouseDown={() =>
                pick({ label: place.label, address: place.address, lng: place.lng, lat: place.lat, placeId: place.id })
              }
              className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-surface-3 transition-colors flex items-start gap-2"
            >
              <BookMarked size={13} className="text-primary mt-0.5 shrink-0" />
              <span className="min-w-0">
                <span className="block text-[15px] truncate">{place.label}</span>
                <span className="block text-[13px] text-subtle truncate">{place.address}</span>
              </span>
            </button>
          ))}
          {results.map((result, index) => (
            <button
              key={`${result.lng}-${result.lat}-${index}`}
              type="button"
              onMouseDown={() => pick(result)}
              className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-surface-3 transition-colors flex items-start gap-2"
            >
              <MapPin size={13} className="text-subtle mt-0.5 shrink-0" />
              <span className="min-w-0">
                <span className="block text-[15px] truncate">{result.label}</span>
                <span className="block text-[13px] text-subtle truncate">{result.address}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
