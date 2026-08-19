/**
 * Formattazione localizzata. Nel database le unità sono sempre di base
 * (metri, secondi, kg, euro): la conversione avviene solo qui.
 */

const IT = 'it-IT'

const currencyFmt = new Intl.NumberFormat(IT, {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2,
})
const currencyCompactFmt = new Intl.NumberFormat(IT, {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

export function euro(value: number, compact = false): string {
  if (!Number.isFinite(value)) return '—'
  return compact ? currencyCompactFmt.format(value) : currencyFmt.format(value)
}

export function num(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '—'
  return new Intl.NumberFormat(IT, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

/** Metri → chilometri leggibili. */
export function km(meters: number, decimals = 1): string {
  if (!Number.isFinite(meters)) return '—'
  return `${num(meters / 1000, decimals)} km`
}

/** Secondi → "2h 35min" oppure "45min". */
export function duration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0 min'
  const total = Math.round(seconds / 60)
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} h`
  return `${h} h ${m} min`
}

export function liters(value: number): string {
  return `${num(value, 1)} L`
}

/** Kilowattora presi dalla rete: la gemella di `liters` per ciò che si ricarica invece di bruciare. */
export function kwh(value: number): string {
  return `${num(value, 1)} kWh`
}

export function weight(kg: number): string {
  return kg >= 1000 ? `${num(kg / 1000, 1)} t` : `${num(kg)} kg`
}

export function dateShort(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString(IT, { day: '2-digit', month: 'short', year: 'numeric' })
}

export function dateLong(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString(IT, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function monthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number)
  if (!y || !m) return ym
  return new Date(y, m - 1, 1).toLocaleDateString(IT, { month: 'short', year: '2-digit' })
}

/** Orario "08:30" a partire da minuti dalla mezzanotte. */
export function clock(minutesFromMidnight: number): string {
  const total = Math.round(minutesFromMidnight)
  const h = Math.floor(total / 60) % 24
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

const CLOCK_PATTERN = /^(\d{1,2}):(\d{2})$/

/**
 * L'inverso di `clock`: da "08:30" ai minuti dalla mezzanotte, `null` se non è un orario.
 *
 * Serve perché `<input type="time">` parla in "HH:MM" mentre il modello tiene i minuti, e la
 * conversione fra i due non può stare in un componente: è la regola delle unità, e questo è il
 * modulo che la fa rispettare.
 *
 * Restituisce `null` invece di ripiegare su zero, per la ragione già scritta in `parseDecimal`:
 * uno zero silenzioso qui sarebbe la mezzanotte, cioè un orario perfettamente plausibile e
 * completamente inventato. Un campo svuotato — la stringa vuota — è un'assenza e passa anch'esso
 * da `null`: chi chiama distingue i due casi guardando il testo, non il risultato.
 *
 * Il "24:00" non si accetta, benché `MINUTES_PER_DAY` lo ammetta come limite: nessun browser lo
 * produce da un campo orario, e riconoscerlo qui vorrebbe dire supportare una scrittura che
 * l'interfaccia non sa nemmeno mostrare.
 */
export function parseClock(raw: string): number | null {
  const match = CLOCK_PATTERN.exec(raw.trim())
  if (match === null) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

/** La finestra oraria come si legge: "08:00 – 12:00". */
export function timeRange(fromMinutes: number, toMinutes: number): string {
  return `${clock(fromMinutes)} – ${clock(toMinutes)}`
}

export function percent(value: number, decimals = 0): string {
  return `${num(value * 100, decimals)}%`
}

/**
 * Byte → «12,4 MB». Multipli di 1000, non di 1024: sono quelli con cui si legge la capacità di
 * un disco, ed è a un disco che l'utente confronta il numero.
 *
 * Il valore che ci arriva da `storage.estimate()` è comunque **un ordine di grandezza e non una
 * misura** — i browser lo arrotondano apposta ([D27](../../docs/work-plan/00-decisioni-tecniche.md)) —
 * quindi qui non si va oltre la prima cifra decimale: darne di più significherebbe promettere
 * una precisione che il dato non ha.
 */
const BYTE_UNITS = ['byte', 'kB', 'MB', 'GB', 'TB'] as const

export function bytes(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '—'
  let scaled = value
  let unit = 0
  while (scaled >= 1000 && unit < BYTE_UNITS.length - 1) {
    scaled /= 1000
    unit++
  }
  return `${num(scaled, unit === 0 || scaled >= 10 ? 0 : 1)} ${BYTE_UNITS[unit]}`
}

/** Giorni interi trascorsi → «oggi», «ieri», «12 giorni fa». */
export function daysAgo(days: number): string {
  if (!Number.isFinite(days) || days <= 0) return 'oggi'
  if (days === 1) return 'ieri'
  return `${num(days)} giorni fa`
}
