import type { CompanyKind } from '@/entities/company'

/**
 * Dove vive il percorso guidato.
 *
 * È una rotta **sorella** di `AppLayout` e non una sua figlia: il percorso esiste esattamente per
 * non mostrare le dieci voci di menu e un selettore che dice «Nessun titolare». Il costo dichiarato
 * è che lì dentro non c'è `ConfirmProvider` — quindi nessun passo può chiamare `useConfirm` — e
 * l'effetto del tema va chiesto a `useThemeClass`.
 */
export const SETUP_PATH = '/inizia'

/**
 * Il parametro con cui si chiede un titolare **nuovo** invece di riprendere quello attivo.
 *
 * Senza parametro il percorso riprende: chi ha abbandonato al secondo passo torna al secondo passo,
 * e non si ritrova con due aziende uguali. Con il parametro si riparte dal primo passo, con la
 * specie già scelta — sono i due ingressi «Nuova azienda» e «Nuovo garage».
 */
const NEW_PARAM = 'nuovo'

const KIND_PARAM: Record<CompanyKind, string> = {
  business: 'azienda',
  personal: 'garage',
}

/** Il collegamento che apre il percorso per creare un titolare nuovo della specie indicata. */
export function newOwnerLink(kind: CompanyKind): string {
  return `${SETUP_PATH}?${NEW_PARAM}=${KIND_PARAM[kind]}`
}

/**
 * La specie chiesta dall'indirizzo, se il percorso è stato aperto per crearne uno nuovo.
 *
 * Un valore che non riconosciamo vale come «riprendi»: un indirizzo scritto a mano non deve
 * decidere per conto dell'utente che sta creando un garage.
 */
export function requestedKind(params: URLSearchParams): CompanyKind | undefined {
  const raw = params.get(NEW_PARAM)
  if (raw === KIND_PARAM.business) return 'business'
  if (raw === KIND_PARAM.personal) return 'personal'
  return undefined
}
