/**
 * Lo stato di una scadenza: a posto, in arrivo, passata.
 *
 * **Ha cambiato casa e non logica.** Viveva in `src/features/vehicles/`, quando le uniche scadenze
 * erano le due date sul mezzo. Con [D25](../../docs/work-plan/00-decisioni-tecniche.md) le scadenze
 * sono anche delle persone e dell'azienda, e lasciarlo lì avrebbe costretto la zona manutenzione e
 * il cruscotto a importare dalla cartella della flotta per una funzione che con la flotta non
 * c'entra più. Il calcolo dei livelli era giusto e resta parola per parola: gli è cambiato soltanto
 * da dove arrivano le date.
 */

export type ExpiryLevel = 'ok' | 'soon' | 'expired'

/**
 * Ciò che le due specie di scadenza hanno in comune, e l'unica cosa che l'interfaccia guarda.
 *
 * Il **quanto manca** invece non è comune, ed è il motivo per cui questo tipo esiste separato: una
 * scadenza a calendario manca di giorni, una a odometro manca di chilometri, e tenerli nello stesso
 * campo `days` avrebbe messo dei chilometri dentro una proprietà che dice «giorni» — una bugia che
 * i tipi non avrebbero segnalato e che il primo lettore avrebbe creduto.
 */
export interface ExpiryStatus {
  level: ExpiryLevel
  label: string
}

export interface ExpiryInfo extends ExpiryStatus {
  /** Giorni mancanti; negativo se la scadenza è passata. */
  days: number
}

export interface OdometerExpiryInfo extends ExpiryStatus {
  /** Chilometri mancanti; negativo se il mezzo li ha già superati. */
  km: number
}

/**
 * Da quanti giorni prima una scadenza è «in arrivo».
 *
 * Sta in un posto solo, ed è lo stesso numero che il riquadro delle incombenze usa per decidere
 * che cosa mostrare: due soglie scritte in due file divergono, e la pastiglia sul mezzo direbbe
 * «a posto» mentre il cruscotto elenca la stessa scadenza fra le cose da fare.
 */
export const EXPIRY_SOON_DAYS = 30

const MS_PER_DAY = 86_400_000

/** Stato di una scadenza a calendario rispetto a oggi. */
export function expiryInfo(iso?: string): ExpiryInfo | null {
  if (!iso) return null
  const target = new Date(iso)
  if (Number.isNaN(target.getTime())) return null

  const days = Math.round((target.getTime() - Date.now()) / MS_PER_DAY)
  if (days < 0) return { level: 'expired', days, label: `scaduta da ${Math.abs(days)} giorni` }
  if (days <= EXPIRY_SOON_DAYS) return { level: 'soon', days, label: `tra ${days} giorni` }
  return { level: 'ok', days, label: `tra ${days} giorni` }
}

export function worstExpiry(...isoDates: (string | undefined)[]): ExpiryInfo | null {
  const infos = isoDates.map(expiryInfo).filter((info): info is ExpiryInfo => info !== null)
  if (infos.length === 0) return null
  return infos.reduce((worst, info) => (info.days < worst.days ? info : worst))
}

/**
 * Quanti chilometri prima una scadenza a odometro è «in arrivo».
 *
 * La soglia è in chilometri e non in giorni perché qui non c'è un calendario da cui ricavarli:
 * servirebbe il ritmo a cui quel mezzo macina strada, che è un altro calcolo e un altro blocco.
 */
export const ODOMETER_SOON_KM = 2000

/**
 * Stato di una scadenza a chilometri: è la specie che l'odometro decide, non il calendario.
 *
 * **Va letta come una stima**, e chi la mostra deve dirlo: `Vehicle.odometerKm` lo aggiorna una
 * persona quando se ne ricorda, quindi «fra 4.200 km» dice quanto manca *secondo l'ultimo valore
 * inserito*. Presentarla come una data la farebbe sembrare l'altra cosa, che è precisamente ciò che
 * lo Step 17 chiede di evitare.
 *
 * Senza uno dei due numeri non c'è stato da dire: un mezzo di cui non si conosce l'odometro non ha
 * una scadenza «a posto», ha una scadenza che non si sa giudicare.
 */
export function odometerExpiryInfo(dueKm?: number, currentKm?: number): OdometerExpiryInfo | null {
  if (dueKm === undefined || currentKm === undefined) return null
  const km = Math.round(dueKm - currentKm)
  const amount = Math.abs(km).toLocaleString('it-IT')
  if (km < 0) return { level: 'expired', km, label: `superata di ${amount} km` }
  if (km <= ODOMETER_SOON_KM) return { level: 'soon', km, label: `fra ${amount} km` }
  return { level: 'ok', km, label: `fra ${amount} km` }
}

/** Quanto un livello è grave: serve a ordinare, e a scegliere il peggiore fra scadenze diverse. */
export const EXPIRY_SEVERITY: Record<ExpiryLevel, number> = { expired: 2, soon: 1, ok: 0 }
