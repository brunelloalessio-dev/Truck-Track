import type { ID, IsoDate } from './types'

/**
 * Le entità del registro di manutenzione, in un file proprio.
 *
 * Stanno fuori da `types.ts` perché quel file arrivava a 400 righe e H3 si ferma a 350. La
 * divisione è caduta dove il dominio si divideva già da sé: qui c'è tutto e solo ciò che ha un
 * **intestatario**, cioè le tre entità nate da [D25](../../docs/work-plan/00-decisioni-tecniche.md).
 * Il catalogo dei tipi di voce vive accanto, in `maintenanceTypes.ts`, con lo stesso rapporto che
 * `vehicleTypes.ts` ha con `VehicleTypeId`.
 */

/**
 * Che cosa è una voce del registro.
 *
 * **L'elenco non è arbitrario: lo seleziona il criterio di [D25]** — entra ciò che condiziona la
 * possibilità di usare o far circolare il mezzo. La revisione del camion entra; la patente e la
 * CQC di chi guida entrano per la stessa ragione applicata alla persona; un contratto di
 * fornitura no. È il criterio a decidere i casi futuri, ed è per questo che sta scritto al posto
 * di una lista da allungare a intuito.
 *
 * L'elenco è un valore e non solo un tipo, così il tipo nasce da lui invece che da una seconda
 * copia scritta a mano: lo consumano lo schema Zod, che ne fa un `z.enum`, e un controllo di
 * compilazione che verifica che il catalogo di `maintenanceTypes.ts` li descriva tutti.
 */
export const MAINTENANCE_TYPE_IDS = [
  // Mezzo
  'revision',
  'insurance',
  'road_tax',
  'service',
  'tires',
  'repair',
  'tachograph_check',
  'adr_certificate',
  // Persona
  'driving_licence',
  'cqc',
  'tachograph_card',
  'medical_exam',
  // Azienda
  'community_licence',
  'transport_register',
] as const

export type MaintenanceTypeId = (typeof MAINTENANCE_TYPE_IDS)[number]

/**
 * Chi guida. **Minimo, e il minimo è una scelta** — [D25](../../docs/work-plan/00-decisioni-tecniche.md):
 * turni, ore di guida, buste paga, ferie e assenze stanno fuori, perché non condizionano la
 * circolazione del mezzo. Il criterio che decide che cosa entra nel registro è lo stesso che
 * decide che cosa entra qui, e serve a impedire che la rubrica diventi una gestione del personale.
 */
export interface Driver {
  id: ID
  companyId: ID
  name: string
  phone?: string
  email?: string
  /** Il numero della patente. La sua **scadenza** è una `MaintenanceSchedule`, non un campo qui. */
  licenceNumber?: string
  notes?: string
  /** Vedi `Vehicle.archivedAt`: una persona citata da uno storico si archivia, non si cancella. */
  archivedAt: IsoDate | null
  createdAt: IsoDate
  updatedAt: IsoDate
}

/**
 * Di chi è una scadenza o un movimento del registro.
 *
 * **Tre specie e non un `vehicleId` con due campi vuoti accanto**, che sarebbe la forma che invita
 * a dimenticare le altre due in ogni query e in ogni filtro.
 *
 * Il polimorfismo qui è corretto **anche se [D23] lo ha rifiutato per il proprietario dei mezzi**,
 * e il motivo va conosciuto o sembrerà un'incoerenza: D23 rifiuta perché azienda e garage hanno
 * la stessa identica struttura, e dove una forma sola descrive due casi le specie non descrivono
 * niente. Mezzo, persona e azienda **non** hanno la stessa struttura — targa e odometro da una
 * parte, patente e CQC dall'altra, niente dei due per l'azienda. La regola generale:
 * si unifica quando le specie hanno la stessa forma, si distingue quando non ce l'hanno.
 */
export type MaintenanceSubjectKind = 'vehicle' | 'driver' | 'company'

/**
 * Ogni quanto una scadenza torna. **Assente vuol dire una volta sola**: alla chiusura la riga si
 * esaurisce invece di spostarsi in avanti.
 *
 * La cadenza a chilometri vale **solo se l'intestatario è un mezzo**: una persona non ha un
 * odometro, e l'azienda nemmeno.
 */
export type MaintenanceRecurrence = { months: number } | { km: number }

/**
 * **Quello che è successo.** Un movimento: una volta scritto non cambia.
 *
 * L'importo è **facoltativo**, e non è una svista. Il verbo «saldare» era nato quando ogni
 * scadenza era una spesa del mezzo; con il criterio di [D25] metà delle righe non si saldano —
 * una patente si rinnova, una visita medica si fa — e una CQC rinnovata è una scadenza chiusa
 * anche senza uno scontrino.
 */
export interface MaintenanceRecord {
  id: ID
  /**
   * L'azienda, denormalizzata dall'intestatario. Stessa ragione di `Stop.companyId`, e
   * **l'invariante è la gemella: un mezzo e una persona non cambiano mai azienda.** Dopo [D23]
   * non esiste alcuna operazione che li trasferisca. Quando la specie è `company`, `subjectId` e
   * `companyId` sono lo stesso valore, e va bene: l'indice serve comunque a leggere per azienda
   * senza toccare le altre.
   */
  companyId: ID
  subjectKind: MaintenanceSubjectKind
  subjectId: ID
  typeId: MaintenanceTypeId
  date: IsoDate
  description?: string
  /** Euro. Facoltativo: vedi la nota sull'interfaccia qui sopra. */
  amount?: number
  supplier?: string
  /** I chilometri al momento dell'intervento. **Solo quando l'intestatario è un mezzo.** */
  odometerKm?: number
  /** La scadenza da cui è nato, quando è nato da un «segna come fatta». */
  scheduleId?: ID
  createdAt: IsoDate
}

/**
 * **Quello che deve succedere.** Una riga viva, che si sposta in avanti nel tempo.
 *
 * Tre specie nella stessa tabella, distinte da quali campi hanno:
 * - **a tempo** — `dueDate` con `recurrence` in mesi: assicurazione, bollo, revisione
 * - **a chilometri** — `dueOdometerKm` con `recurrence` in km: il tagliando ogni 30.000
 * - **una volta sola** — nessuna `recurrence`: una pratica, un pagamento rateale
 *
 * La scadenza a chilometri va **mostrata come stima e non come una data certa**: dipende
 * dall'odometro del mezzo, che nessuno aggiorna con regolarità.
 *
 * **Il limite dichiarato sul rimorchio** ([D24]): motrice e rimorchio sono un veicolo solo, quindi
 * la revisione propria di un rimorchio vive sul mezzo combinato. È qui che si vede.
 */
export interface MaintenanceSchedule {
  id: ID
  /** Vedi `MaintenanceRecord.companyId`. */
  companyId: ID
  subjectKind: MaintenanceSubjectKind
  subjectId: ID
  typeId: MaintenanceTypeId
  /** La prossima scadenza a calendario. Assente solo sulle scadenze a chilometri. */
  dueDate?: IsoDate
  /** La prossima scadenza a odometro. **Solo quando l'intestatario è un mezzo.** */
  dueOdometerKm?: number
  recurrence?: MaintenanceRecurrence
  /** Quanto ci si aspetta di spendere. Facoltativo come l'importo del movimento. */
  expectedAmount?: number
  notes?: string
  /**
   * Quando una scadenza **una volta sola** è stata chiusa: da lì in poi la riga è esaurita e non
   * compare più fra le incombenze. Una scadenza ricorrente non la usa — quella si sposta in avanti.
   */
  completedAt?: IsoDate
  createdAt: IsoDate
  updatedAt: IsoDate
}
