import type { ID, IsoDate } from './types'
import type { CompanyKind } from './company'

/**
 * Il fornitore di trasporto e il suo listino — [Step 19](../../docs/work-plan/19-confronto-vettore.md).
 *
 * Il modello risponde alla domanda che precede il confronto fra i propri mezzi: _conviene fare una
 * consegna con un mezzo nostro, o darla a un vettore?_ La metà «mezzo proprio» esiste già
 * (`computeCost`, `compareVehicles`); qui c'è la metà che il modello dei dati non aveva.
 *
 * **Le unità sono quelle di base del progetto** (S1): euro, chilogrammi, frazioni. Il listino di
 * un vettore si legge in **€ al quintale**, ma la conversione avviene solo in visualizzazione: qui
 * 0,29 €/kg è 0,29, e non 29.
 */

/**
 * Un vettore. **Più di uno è ammesso** (decisione 2 dello Step 19): una tabella e non una riga,
 * perché il rimedio dopo, con un vettore solo cablato, sarebbe una migrazione.
 */
export interface Carrier {
  id: ID
  companyId: ID
  name: string
  notes?: string
  /**
   * Vedi `Vehicle.archivedAt` — [D26](../../docs/work-plan/00-decisioni-tecniche.md). Oggi nessuno
   * cita un vettore, quindi si può anche cancellare; il giorno in cui un confronto si registra
   * (quarta casella fuori sequenza dello Step 19) l'archiviazione diventa l'unica strada.
   */
  archivedAt: IsoDate | null
  createdAt: IsoDate
  updatedAt: IsoDate
}

/**
 * Una zona tariffaria: **un insieme di regioni**, con la regione come identità predefinita
 * (decisione 1). Un vettore che un giorno raggruppa per «Nord-Est» mette più regioni nella stessa
 * zona, e il modello non cambia.
 *
 * **`null` vuol dire «tariffa mancante», non zero.** La zona senza forfait esiste davvero nel
 * foglio da cui lo step nasce, e uno zero farebbe vincere il vettore in silenzio. `carrierCost` lo
 * restituisce come stato.
 */
export interface CarrierZone {
  /** Stabile solo dentro il proprio listino: un listino nuovo può rinumerare le zone. */
  id: string
  name: string
  /** Nomi canonici di `carrierRegions.ts`. Una regione sta in al più una zona del listino. */
  regions: string[]
  /** Il forfait, in euro, per un peso fino a `flatRateMaxKg` compreso. */
  flatRate: number | null
  /** € al kg sulla seconda fascia, applicato a **tutto** il peso e non a scaglioni. */
  secondBandPerKg: number | null
  /** € al kg oltre `secondBandMaxKg`, applicato anch'esso a tutto il peso. */
  overPerKg: number | null
}

/**
 * Un listino **datato**: riga che si **aggiunge**, come `FuelPrice` (decisione 3,
 * [D33](../../docs/work-plan/00-decisioni-tecniche.md)), e non si sovrascrive. Correggerlo lo
 * stesso giorno sostituisce la voce; un'offerta nuova è una riga nuova.
 *
 * Soglie e voci accessorie sono **parametri del listino e non costanti del codice**: il foglio
 * documenta che alcune stanno in fattura e non nell'offerta, quindi cambiano da vettore a vettore.
 *
 * **Le voci accessorie ammettono `null`, e `null` non è zero.** Zero vuol dire «il vettore non la
 * applica»; `null` vuol dire «non si sa» — la voce sta in fattura e l'offerta non la dice. Il conto
 * esce comunque, ma `carrierCost` la elenca fra le voci non note invece di tacerla, perché una voce
 * ignota contata zero farebbe sembrare il vettore più economico di quel che è.
 *
 * Le zone sono **annidate** e non una tabella propria: la tariffa di una zona è datata con il
 * listino, e una tabella a parte ripeterebbe `validFrom` su ogni riga.
 */
export interface CarrierRateCard {
  id: ID
  carrierId: ID
  /** Il giorno da cui l'offerta vale (`YYYY-MM-DD`). */
  validFrom: IsoDate
  /** L'ultimo giorno di validità dichiarato dall'offerta. Assente = nessuna scadenza dichiarata. */
  validUntil?: IsoDate
  createdAt: IsoDate
  /** Il peso, in kg, fino al quale vale il forfait (compreso). */
  flatRateMaxKg: number
  /** Il peso, in kg, fino al quale vale la seconda fascia (compreso). */
  secondBandMaxKg: number
  /** Adeguamento carburante, **frazione** del solo trasporto: 0,12 = 12 %. */
  fuelSurchargeRate: number | null
  /** Diritto fisso per documento di trasporto, in euro. */
  ddtFee: number | null
  /** Assicurazione, € al kg. */
  insurancePerKg: number | null
  /** Contrassegno, in euro, applicato solo alle spedizioni che lo chiedono. */
  cashOnDeliveryFee: number | null
  /** Aliquota IVA, **frazione**: 0,22 = 22 %. Obbligatoria: senza, non c'è un totale da mostrare. */
  vatRate: number
  zones: CarrierZone[]
}

/**
 * **Solo i titolari aziendali hanno vettori** (decisione 5): un garage personale non ha merci da
 * spedire. È l'unico posto in cui la regola si deduce dalla specie, come `activeCostItems` fa per le
 * voci di costo: il repository la applica alla creazione, e la schermata la leggerà da qui per non
 * mostrare la voce — non con un controllo scritto a parte.
 */
export function canHaveCarriers(kind: CompanyKind): boolean {
  return kind === 'business'
}
