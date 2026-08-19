import type { MaintenanceSubjectKind, MaintenanceTypeId } from './maintenance'

/**
 * Il catalogo delle voci del registro: che cosa sono, di chi possono essere, ogni quanto tornano.
 *
 * Sta a `MaintenanceTypeId` come `vehicleTypes.ts` sta a `VehicleTypeId`, e serve alla stessa cosa:
 * togliere dall'interfaccia le decisioni che appartengono al dominio. Quali specie di intestatario
 * un tipo ammette non è una regola di form — è la ragione per cui il tipo esiste — e scritta qui
 * vale per il form, per i filtri, per la validazione e per i dati dimostrativi insieme.
 *
 * **Il criterio che ha selezionato questo elenco è quello di
 * [D25](../../docs/work-plan/00-decisioni-tecniche.md):** entra ciò che condiziona la possibilità
 * di usare o far circolare il mezzo. Chi ne aggiunge uno lo applica invece di andare a sentimento,
 * e se il candidato non lo supera la risposta è che appartiene a un altro strumento.
 */
export interface MaintenanceTypeDef {
  id: MaintenanceTypeId
  label: string
  /** Le specie di intestatario a cui questo tipo si può attribuire. Mai vuoto. */
  subjects: readonly MaintenanceSubjectKind[]
  /**
   * Cadenza proposta in mesi quando si crea la scadenza. È un **suggerimento**, non una verità:
   * l'utente la cambia, e per le persone la data nuova si chiede invece di calcolarla.
   */
  suggestedMonths?: number
  /**
   * Cadenza proposta in chilometri, per i tipi che si contano così. Presente solo su tipi che
   * ammettono la specie `vehicle`, perché una persona non ha un odometro.
   */
  suggestedKm?: number
}

const CATALOG = [
  // ------------------------------------------------------------------ Mezzo
  { id: 'revision', label: 'Revisione', subjects: ['vehicle'], suggestedMonths: 12 },
  { id: 'insurance', label: 'Assicurazione', subjects: ['vehicle'], suggestedMonths: 12 },
  { id: 'road_tax', label: 'Bollo', subjects: ['vehicle'], suggestedMonths: 12 },
  { id: 'service', label: 'Tagliando', subjects: ['vehicle'], suggestedKm: 30000 },
  { id: 'tires', label: 'Gomme', subjects: ['vehicle'], suggestedKm: 60000 },
  // La riparazione non ha cadenza: un guasto non torna a scadenza fissa. Resta un tipo perché è
  // una voce del registro che si registra, non una scadenza che si programma.
  { id: 'repair', label: 'Riparazione', subjects: ['vehicle'] },
  {
    id: 'tachograph_check',
    label: 'Taratura cronotachigrafo',
    subjects: ['vehicle'],
    suggestedMonths: 24,
  },
  { id: 'adr_certificate', label: 'Certificato ADR', subjects: ['vehicle'], suggestedMonths: 12 },

  // ---------------------------------------------------------------- Persona
  { id: 'driving_licence', label: 'Patente', subjects: ['driver'], suggestedMonths: 60 },
  { id: 'cqc', label: 'CQC', subjects: ['driver'], suggestedMonths: 60 },
  { id: 'tachograph_card', label: 'Carta tachigrafica', subjects: ['driver'], suggestedMonths: 60 },
  { id: 'medical_exam', label: 'Visita medica', subjects: ['driver'], suggestedMonths: 24 },

  // ---------------------------------------------------------------- Azienda
  // «Dell'azienda niente, salvo documentazioni sempre legate alla circolazione»: sono le parole
  // del committente in D25, ed è il motivo per cui qui ce ne sono due e non una categoria di
  // comodo dove far finire ciò che non si sa dove mettere.
  {
    id: 'community_licence',
    label: 'Licenza comunitaria',
    subjects: ['company'],
    suggestedMonths: 120,
  },
  {
    id: 'transport_register',
    label: 'Albo autotrasporto',
    subjects: ['company'],
    suggestedMonths: 12,
  },
] as const satisfies readonly MaintenanceTypeDef[]

export const MAINTENANCE_TYPES: readonly MaintenanceTypeDef[] = CATALOG

const BY_ID: ReadonlyMap<MaintenanceTypeId, MaintenanceTypeDef> = new Map(
  CATALOG.map((type) => [type.id, type]),
)

/**
 * **Il controllo di copertura, e non costa un byte a runtime.**
 *
 * Se un identificativo di `MAINTENANCE_TYPE_IDS` non ha una voce nel catalogo, `Exclude` non
 * restituisce `never`, `Never<…>` non si soddisfa e la compilazione **si ferma qui** — invece che
 * davanti a un menu con dentro una stringa grezza, che è dove ci si accorgerebbe altrimenti.
 *
 * Un controllo a runtime non andava bene: `Object.fromEntries` restituisce un indice per stringa,
 * quindi la verifica si sarebbe retta su un cast — cioè avrebbe **asserito** proprio la cosa che
 * doveva dimostrare.
 */
type Never<T extends never> = T
export type CatalogCoversEveryType = Never<
  Exclude<MaintenanceTypeId, (typeof CATALOG)[number]['id']>
>

/**
 * Il tipo, dato il suo identificativo. Il controllo di copertura qui sopra garantisce che ci sia,
 * quindi il ripiego non descrive un caso possibile: descrive che cosa succede se un giorno
 * qualcuno aggira il controllo.
 */
export function maintenanceType(id: MaintenanceTypeId): MaintenanceTypeDef {
  const type = BY_ID.get(id)
  if (!type) throw new Error(`Tipo di voce sconosciuto: ${id}`)
  return type
}

/** L'etichetta da mostrare. */
export function maintenanceTypeLabel(id: MaintenanceTypeId): string {
  return BY_ID.get(id)?.label ?? id
}

/** I tipi che una specie di intestatario può avere. È ciò che riempie il menu del form. */
export function maintenanceTypesFor(kind: MaintenanceSubjectKind): MaintenanceTypeDef[] {
  return MAINTENANCE_TYPES.filter((type) => type.subjects.includes(kind))
}

/**
 * Se un tipo si può attribuire a questa specie.
 *
 * Lo usano il form **e** la validazione, e devono usare lo stesso: un menu che non offre una
 * scelta impossibile non impedisce a un file di backup di contenerla.
 */
export function allowsSubject(id: MaintenanceTypeId, kind: MaintenanceSubjectKind): boolean {
  return BY_ID.get(id)?.subjects.includes(kind) ?? false
}

export const MAINTENANCE_SUBJECT_LABELS: Record<MaintenanceSubjectKind, string> = {
  vehicle: 'Mezzo',
  driver: 'Persona',
  company: 'Azienda',
}
