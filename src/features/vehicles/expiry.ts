export type ExpiryLevel = 'ok' | 'soon' | 'expired'

export interface ExpiryInfo {
  level: ExpiryLevel
  days: number
  label: string
}

/** Stato di una scadenza (revisione, assicurazione) rispetto a oggi. */
export function expiryInfo(iso?: string): ExpiryInfo | null {
  if (!iso) return null
  const target = new Date(iso)
  if (Number.isNaN(target.getTime())) return null

  const days = Math.round((target.getTime() - Date.now()) / 86_400_000)
  if (days < 0) return { level: 'expired', days, label: `scaduta da ${Math.abs(days)} giorni` }
  if (days <= 30) return { level: 'soon', days, label: `tra ${days} giorni` }
  return { level: 'ok', days, label: `tra ${days} giorni` }
}

export function worstExpiry(...isoDates: (string | undefined)[]): ExpiryInfo | null {
  const infos = isoDates.map(expiryInfo).filter((info): info is ExpiryInfo => info !== null)
  if (infos.length === 0) return null
  return infos.reduce((worst, info) => (info.days < worst.days ? info : worst))
}
