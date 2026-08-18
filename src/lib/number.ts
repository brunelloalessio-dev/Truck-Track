/**
 * Legge un numero decimale accettando anche la virgola, come si scrive in italiano.
 *
 * Restituisce `null` quando il testo non contiene ancora un numero completo, invece di ripiegare
 * su zero: `Number('')` vale zero, e uno zero silenzioso nel prezzo del carburante azzererebbe
 * ogni costo calcolato a valle senza che nulla lo segnali.
 */
export function parseDecimal(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.')
  if (normalized === '') return null
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : null
}
